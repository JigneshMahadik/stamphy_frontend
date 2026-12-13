import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  apiRequest,
  clearStoredAuthToken,
  setStoredAuthToken,
} from '../lib/api';
import {
  CustomerReward,
  NotificationPrefs,
  PrivacyPrefs,
  RewardProgram,
  RewardType,
  Shop,
  ShopCategory,
  StampRequest,
  StamphyState,
  ToastItem,
  UserAccount,
  UserRole,
} from '../types/stamphy';
import { getTodayISODate, isRewardExpired } from '../utils/rewards';

interface RegisterPayload {
  role: UserRole;
  name: string;
  mobile: string;
  otp: string;
  email?: string;
  shopName?: string;
  shopCategory?: ShopCategory;
  shopAddress?: string;
  shopArea?: string;
}

interface NewRewardProgramInput {
  name: string;
  type: RewardType;
  offerHeadline: string;
  description: string;
  requiredStamps: number;
  validityDays: number;
  terms: string;
}

interface StamphyContextValue {
  state: StamphyState;
  isBootstrapping: boolean;
  currentUser: UserAccount | null;
  currentShop: Shop | null;
  toasts: ToastItem[];
  showToast: (type: ToastItem['type'], title: string, message?: string) => void;
  dismissToast: (id: string) => void;

  // Auth & Demo Switching
  requestOtp: (mobile: string, mode: 'login' | 'register') => Promise<{ ok: boolean; error?: string }>;
  loginWithOtp: (mobile: string, otp: string) => Promise<{ ok: boolean; user?: UserAccount; error?: string }>;
  registerAccount: (payload: RegisterPayload) => Promise<{ ok: boolean; user?: UserAccount; error?: string }>;
  logout: () => Promise<void>;
  switchDemoRole: (role: UserRole) => Promise<UserAccount | null>;
  resetDemoData: (keepRole?: UserRole | null) => Promise<void>;

  // Customer & QR Stamp Flow
  getShopBySlug: (slug: string) => Shop | undefined;
  getActiveProgramForShop: (shopId: string) => RewardProgram | undefined;
  submitStampRequest: (shopId: string) => Promise<{ ok: boolean; request?: StampRequest; error?: string }>;

  // Merchant Request Actions
  approveStampRequest: (requestId: string) => Promise<{ ok: boolean; unlockedReward?: CustomerReward; error?: string }>;
  rejectStampRequest: (requestId: string, reason?: string) => Promise<{ ok: boolean; error?: string }>;

  // Rewards & Redemption
  validateRewardCode: (code: string, shopId: string) => Promise<{
    ok: boolean;
    reward?: CustomerReward;
    error?: string;
  }>;
  redeemReward: (rewardId: string, shopId: string) => Promise<{ ok: boolean; error?: string }>;
  ensureCompletedCardReward: (cardId: string) => Promise<CustomerReward | null>;
  createRewardProgram: (shopId: string, input: NewRewardProgramInput) => Promise<RewardProgram | null>;
  updateRewardProgram: (programId: string, input: Partial<NewRewardProgramInput>) => Promise<void>;
  toggleRewardProgramStatus: (programId: string) => Promise<void>;

  // QR Management
  replaceShopQr: (shopId: string) => Promise<void>;
  revokeShopQr: (shopId: string) => Promise<void>;
  reactivateShopQr: (shopId: string) => Promise<void>;

  // Profiles & Preferences
  updateCustomerProfile: (updates: { name: string; email?: string }) => Promise<void>;
  updateMerchantShop: (shopId: string, updates: Partial<Shop>) => Promise<void>;
  updateUserPreferences: (updates: {
    notificationPrefs?: Partial<NotificationPrefs>;
    privacyPrefs?: Partial<PrivacyPrefs>;
  }) => Promise<void>;
  markNotificationsRead: (role: UserRole) => Promise<void>;
}

const EMPTY_STATE: StamphyState = {
  users: [],
  currentUserId: null,
  shops: [],
  rewardPrograms: [],
  loyaltyCards: [],
  stampRequests: [],
  rewards: [],
  visitHistory: [],
  notifications: [],
};

const StamphyContext = createContext<StamphyContextValue | null>(null);

function normalizeState(raw: StamphyState): StamphyState {
  const todayISO = getTodayISODate();
  return {
    ...raw,
    rewards: Array.isArray(raw.rewards)
      ? raw.rewards.map((r) =>
          isRewardExpired(r, todayISO) && r.status !== 'expired'
            ? { ...r, status: 'expired' as const }
            : r
        )
      : [],
  };
}

export const StamphyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StamphyState>(EMPTY_STATE);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastItem['type'], title: string, message?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const applyServerState = useCallback((nextState?: StamphyState) => {
    if (nextState) {
      setState(normalizeState(nextState));
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await apiRequest<{ ok: boolean; state?: StamphyState }>('/api/bootstrap');
      if (!active) return;
      if (res.ok && res.state) {
        if (!res.state.currentUserId) {
          clearStoredAuthToken();
        }
        applyServerState(res.state);
      } else if (res.error) {
        showToast('error', 'Backend Connection Issue', res.error);
      }
      setIsBootstrapping(false);
    })();
    return () => {
      active = false;
    };
  }, [applyServerState, showToast]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const currentShop = useMemo(() => {
    if (!currentUser || currentUser.role !== 'merchant' || !currentUser.shopId) return null;
    return state.shops.find((s) => s.id === currentUser.shopId) ?? null;
  }, [currentUser, state.shops]);

  const requestOtp = useCallback(async (mobile: string, mode: 'login' | 'register') => {
    const res = await apiRequest<{ ok: boolean; error?: string }>('/api/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify({ mobile, mode }),
    });
    return { ok: res.ok, error: res.error };
  }, []);

  const loginWithOtp = useCallback(
    async (mobile: string, otp: string) => {
      const res = await apiRequest<{
        ok: boolean;
        token?: string;
        user?: UserAccount;
        state?: StamphyState;
        error?: string;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ mobile, otp }),
      });
      if (res.ok) {
        if (res.token) setStoredAuthToken(res.token);
        applyServerState(res.state);
      }
      return { ok: res.ok, user: res.user, error: res.error };
    },
    [applyServerState]
  );

  const registerAccount = useCallback(
    async (payload: RegisterPayload) => {
      const res = await apiRequest<{
        ok: boolean;
        token?: string;
        user?: UserAccount;
        state?: StamphyState;
        error?: string;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        if (res.token) setStoredAuthToken(res.token);
        applyServerState(res.state);
      }
      return { ok: res.ok, user: res.user, error: res.error };
    },
    [applyServerState]
  );

  const logout = useCallback(async () => {
    clearStoredAuthToken();
    const res = await apiRequest<{ ok: boolean; state?: StamphyState }>('/api/auth/logout', {
      method: 'POST',
    });
    if (res.ok) {
      applyServerState(res.state);
    }
  }, [applyServerState]);

  const switchDemoRole = useCallback(
    async (role: UserRole): Promise<UserAccount | null> => {
      const res = await apiRequest<{
        ok: boolean;
        token?: string;
        user?: UserAccount;
        state?: StamphyState;
        error?: string;
      }>('/api/auth/demo-switch', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      if (!res.ok) {
        showToast('error', 'Demo Switch Failed', res.error);
        return null;
      }
      if (res.token) setStoredAuthToken(res.token);
      applyServerState(res.state);
      return res.user ?? null;
    },
    [applyServerState, showToast]
  );

  const resetDemoData = useCallback(
    async (keepRole?: UserRole | null) => {
      const res = await apiRequest<{
        ok: boolean;
        token?: string;
        state?: StamphyState;
        error?: string;
      }>(
        '/api/auth/demo-reset',
        {
          method: 'POST',
          body: JSON.stringify({ keepRole: keepRole ?? null }),
        }
      );
      if (res.ok) {
        if (res.token) {
          setStoredAuthToken(res.token);
        } else if (!keepRole) {
          clearStoredAuthToken();
        }
        applyServerState(res.state);
        showToast(
          'info',
          'Demo data restored',
          'All cards, stamp requests, and rewards were reset in D1.'
        );
      } else {
        showToast('error', 'Reset Failed', res.error);
      }
    },
    [applyServerState, showToast]
  );

  const getShopBySlug = useCallback(
    (slug: string) => state.shops.find((s) => s.slug.toLowerCase() === slug.toLowerCase()),
    [state.shops]
  );

  const getActiveProgramForShop = useCallback(
    (shopId: string) =>
      state.rewardPrograms.find((p) => p.shopId === shopId && p.status === 'active') ??
      state.rewardPrograms.find((p) => p.shopId === shopId),
    [state.rewardPrograms]
  );

  const submitStampRequest = useCallback(
    async (shopId: string) => {
      const res = await apiRequest<{
        ok: boolean;
        request?: StampRequest;
        state?: StamphyState;
        error?: string;
      }>('/api/stamp-requests', {
        method: 'POST',
        body: JSON.stringify({ shopId }),
      });
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      applyServerState(res.state);
      if (res.request) {
        showToast(
          'success',
          'Stamp Request Submitted',
          `Code #${res.request.code} sent to ${res.request.shopName} for approval.`
        );
      }
      return { ok: true, request: res.request };
    },
    [applyServerState, showToast]
  );

  const approveStampRequest = useCallback(
    async (requestId: string) => {
      const res = await apiRequest<{
        ok: boolean;
        unlockedReward?: CustomerReward;
        state?: StamphyState;
        error?: string;
      }>(`/api/stamp-requests/${encodeURIComponent(requestId)}/approve`, {
        method: 'POST',
      });
      if (!res.ok) {
        showToast('error', 'Approval Failed', res.error);
        return { ok: false, error: res.error };
      }
      applyServerState(res.state);
      showToast(
        'success',
        res.unlockedReward ? 'Stamp Approved & Reward Unlocked!' : 'Stamp Approved',
        res.unlockedReward
          ? `Reward ${res.unlockedReward.code} unlocked automatically.`
          : '1 stamp added to the customer loyalty card.'
      );
      return { ok: true, unlockedReward: res.unlockedReward };
    },
    [applyServerState, showToast]
  );

  const rejectStampRequest = useCallback(
    async (requestId: string, reason?: string) => {
      const res = await apiRequest<{ ok: boolean; state?: StamphyState; error?: string }>(
        `/api/stamp-requests/${encodeURIComponent(requestId)}/reject`,
        {
          method: 'POST',
          body: JSON.stringify({ reason }),
        }
      );
      if (!res.ok) {
        showToast('error', 'Rejection Failed', res.error);
        return { ok: false, error: res.error };
      }
      applyServerState(res.state);
      showToast('info', 'Request Rejected', 'Customer was notified of the decision.');
      return { ok: true };
    },
    [applyServerState, showToast]
  );

  const validateRewardCode = useCallback(
    async (code: string, _shopId: string) => {
      const res = await apiRequest<{
        ok: boolean;
        reward?: CustomerReward;
        error?: string;
      }>('/api/rewards/validate', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      return { ok: res.ok, reward: res.reward, error: res.error };
    },
    []
  );

  const redeemReward = useCallback(
    async (rewardId: string, _shopId: string) => {
      const res = await apiRequest<{ ok: boolean; state?: StamphyState; error?: string }>(
        `/api/rewards/${encodeURIComponent(rewardId)}/redeem`,
        { method: 'POST' }
      );
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      applyServerState(res.state);
      showToast('success', 'Reward Redeemed', 'Voucher has been marked as redeemed.');
      return { ok: true };
    },
    [applyServerState, showToast]
  );

  const ensureCompletedCardReward = useCallback(
    async (cardId: string): Promise<CustomerReward | null> => {
      const res = await apiRequest<{
        ok: boolean;
        reward?: CustomerReward;
        state?: StamphyState;
      }>(`/api/cards/${encodeURIComponent(cardId)}/ensure-reward`, {
        method: 'POST',
      });
      if (res.ok && res.reward) {
        applyServerState(res.state);
        return res.reward;
      }
      return null;
    },
    [applyServerState]
  );

  const createRewardProgram = useCallback(
    async (_shopId: string, input: NewRewardProgramInput): Promise<RewardProgram | null> => {
      const res = await apiRequest<{
        ok: boolean;
        program?: RewardProgram;
        state?: StamphyState;
        error?: string;
      }>('/api/reward-programs', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        showToast('error', 'Failed to Create Program', res.error);
        return null;
      }
      applyServerState(res.state);
      if (res.program) {
        showToast('success', 'Reward Program Created', `${res.program.name} is now active.`);
      }
      return res.program ?? null;
    },
    [applyServerState, showToast]
  );

  const updateRewardProgram = useCallback(
    async (programId: string, input: Partial<NewRewardProgramInput>) => {
      const res = await apiRequest<{ ok: boolean; state?: StamphyState; error?: string }>(
        `/api/reward-programs/${encodeURIComponent(programId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(input),
        }
      );
      if (!res.ok) {
        showToast('error', 'Update Failed', res.error);
        return;
      }
      applyServerState(res.state);
      showToast('success', 'Reward Updated', 'Changes saved to your reward program.');
    },
    [applyServerState, showToast]
  );

  const toggleRewardProgramStatus = useCallback(
    async (programId: string) => {
      const res = await apiRequest<{
        ok: boolean;
        status?: 'active' | 'paused';
        state?: StamphyState;
        error?: string;
      }>(`/api/reward-programs/${encodeURIComponent(programId)}/toggle`, {
        method: 'POST',
      });
      if (!res.ok) {
        showToast('error', 'Status Update Failed', res.error);
        return;
      }
      applyServerState(res.state);
      showToast('info', `Reward ${res.status === 'active' ? 'Activated' : 'Paused'}`);
    },
    [applyServerState, showToast]
  );

  const replaceShopQr = useCallback(
    async (shopId: string) => {
      const res = await apiRequest<{ ok: boolean; state?: StamphyState; error?: string }>(
        `/api/shops/${encodeURIComponent(shopId)}/qr/replace`,
        { method: 'POST' }
      );
      if (res.ok) {
        applyServerState(res.state);
        showToast(
          'success',
          'QR Sticker Replaced',
          'New QR sticker version generated. Previous customer cards remain intact.'
        );
      } else {
        showToast('error', 'QR Replace Failed', res.error);
      }
    },
    [applyServerState, showToast]
  );

  const revokeShopQr = useCallback(
    async (shopId: string) => {
      const res = await apiRequest<{ ok: boolean; state?: StamphyState; error?: string }>(
        `/api/shops/${encodeURIComponent(shopId)}/qr/revoke`,
        { method: 'POST' }
      );
      if (res.ok) {
        applyServerState(res.state);
        showToast(
          'info',
          'QR Code Revoked',
          'New scans are paused. Existing loyalty cards and history remain preserved.'
        );
      } else {
        showToast('error', 'QR Revoke Failed', res.error);
      }
    },
    [applyServerState, showToast]
  );

  const reactivateShopQr = useCallback(
    async (shopId: string) => {
      const res = await apiRequest<{ ok: boolean; state?: StamphyState; error?: string }>(
        `/api/shops/${encodeURIComponent(shopId)}/qr/reactivate`,
        { method: 'POST' }
      );
      if (res.ok) {
        applyServerState(res.state);
        showToast('success', 'QR Code Reactivated', 'Customers can scan your shop QR again.');
      } else {
        showToast('error', 'QR Reactivate Failed', res.error);
      }
    },
    [applyServerState, showToast]
  );

  const updateCustomerProfile = useCallback(
    async (updates: { name: string; email?: string }) => {
      const res = await apiRequest<{ ok: boolean; state?: StamphyState; error?: string }>(
        '/api/users/me',
        {
          method: 'PATCH',
          body: JSON.stringify(updates),
        }
      );
      if (res.ok) {
        applyServerState(res.state);
        showToast('success', 'Profile Updated', 'Your customer profile details have been saved.');
      } else {
        showToast('error', 'Update Failed', res.error);
      }
    },
    [applyServerState, showToast]
  );

  const updateMerchantShop = useCallback(
    async (shopId: string, updates: Partial<Shop>) => {
      const res = await apiRequest<{ ok: boolean; state?: StamphyState; error?: string }>(
        `/api/shops/${encodeURIComponent(shopId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(updates),
        }
      );
      if (res.ok) {
        applyServerState(res.state);
        showToast('success', 'Shop Details Updated', 'Your business settings have been saved.');
      } else {
        showToast('error', 'Update Failed', res.error);
      }
    },
    [applyServerState, showToast]
  );

  const updateUserPreferences = useCallback(
    async (updates: {
      notificationPrefs?: Partial<NotificationPrefs>;
      privacyPrefs?: Partial<PrivacyPrefs>;
    }) => {
      const res = await apiRequest<{ ok: boolean; state?: StamphyState; error?: string }>(
        '/api/users/me/preferences',
        {
          method: 'PATCH',
          body: JSON.stringify(updates),
        }
      );
      if (res.ok) {
        applyServerState(res.state);
      }
    },
    [applyServerState]
  );

  const markNotificationsRead = useCallback(
    async (_role: UserRole) => {
      const res = await apiRequest<{ ok: boolean; state?: StamphyState }>(
        '/api/notifications/mark-read',
        { method: 'POST' }
      );
      if (res.ok) {
        applyServerState(res.state);
      }
    },
    [applyServerState]
  );

  const value = useMemo<StamphyContextValue>(
    () => ({
      state,
      isBootstrapping,
      currentUser,
      currentShop,
      toasts,
      showToast,
      dismissToast,
      requestOtp,
      loginWithOtp,
      registerAccount,
      logout,
      switchDemoRole,
      resetDemoData,
      getShopBySlug,
      getActiveProgramForShop,
      submitStampRequest,
      approveStampRequest,
      rejectStampRequest,
      validateRewardCode,
      redeemReward,
      ensureCompletedCardReward,
      createRewardProgram,
      updateRewardProgram,
      toggleRewardProgramStatus,
      replaceShopQr,
      revokeShopQr,
      reactivateShopQr,
      updateCustomerProfile,
      updateMerchantShop,
      updateUserPreferences,
      markNotificationsRead,
    }),
    [
      state,
      isBootstrapping,
      currentUser,
      currentShop,
      toasts,
      showToast,
      dismissToast,
      requestOtp,
      loginWithOtp,
      registerAccount,
      logout,
      switchDemoRole,
      resetDemoData,
      getShopBySlug,
      getActiveProgramForShop,
      submitStampRequest,
      approveStampRequest,
      rejectStampRequest,
      validateRewardCode,
      redeemReward,
      ensureCompletedCardReward,
      createRewardProgram,
      updateRewardProgram,
      toggleRewardProgramStatus,
      replaceShopQr,
      revokeShopQr,
      reactivateShopQr,
      updateCustomerProfile,
      updateMerchantShop,
      updateUserPreferences,
      markNotificationsRead,
    ]
  );

  return <StamphyContext.Provider value={value}>{children}</StamphyContext.Provider>;
};

export function useStamphy(): StamphyContextValue {
  const ctx = useContext(StamphyContext);
  if (!ctx) throw new Error('useStamphy must be used within a StamphyProvider');
  return ctx;
}
