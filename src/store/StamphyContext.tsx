import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createInitialSeedState,
  DEMO_CUSTOMER_ID,
  DEMO_MERCHANT_ID,
  maskMobile,
} from '../data/mockSeed';
import {
  AppNotification,
  CustomerReward,
  LoyaltyCard,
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
  VisitActivity,
} from '../types/stamphy';

const STORAGE_KEY = 'stamphy_state_v1';

interface RegisterPayload {
  role: UserRole;
  name: string;
  mobile: string;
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
  currentUser: UserAccount | null;
  currentShop: Shop | null;
  toasts: ToastItem[];
  showToast: (type: ToastItem['type'], title: string, message?: string) => void;
  dismissToast: (id: string) => void;

  // Auth & Demo Switching
  findUserByMobile: (mobile: string) => UserAccount | undefined;
  loginUser: (userId: string) => UserAccount | null;
  registerAccount: (payload: RegisterPayload) => UserAccount;
  logout: () => void;
  switchDemoRole: (role: UserRole) => UserAccount;
  resetDemoData: (keepRole?: UserRole | null) => void;

  // Customer & QR Stamp Flow
  getShopBySlug: (slug: string) => Shop | undefined;
  getActiveProgramForShop: (shopId: string) => RewardProgram | undefined;
  submitStampRequest: (shopId: string) => { ok: boolean; request?: StampRequest; error?: string };

  // Merchant Request Actions
  approveStampRequest: (requestId: string) => { ok: boolean; unlockedReward?: CustomerReward; error?: string };
  rejectStampRequest: (requestId: string, reason?: string) => { ok: boolean; error?: string };

  // Rewards & Redemption
  validateRewardCode: (code: string, shopId: string) => {
    ok: boolean;
    reward?: CustomerReward;
    error?: string;
  };
  redeemReward: (rewardId: string, shopId: string) => { ok: boolean; error?: string };
  createRewardProgram: (shopId: string, input: NewRewardProgramInput) => RewardProgram;
  updateRewardProgram: (programId: string, input: Partial<NewRewardProgramInput>) => void;
  toggleRewardProgramStatus: (programId: string) => void;

  // QR Management
  replaceShopQr: (shopId: string) => void;
  revokeShopQr: (shopId: string) => void;
  reactivateShopQr: (shopId: string) => void;

  // Profiles & Preferences
  updateCustomerProfile: (updates: { name: string; email?: string }) => void;
  updateMerchantShop: (shopId: string, updates: Partial<Shop>) => void;
  updateUserPreferences: (updates: {
    notificationPrefs?: Partial<NotificationPrefs>;
    privacyPrefs?: Partial<PrivacyPrefs>;
  }) => void;
  markNotificationsRead: (role: UserRole) => void;
}

const StamphyContext = createContext<StamphyContextValue | null>(null);

function loadPersistedState(): StamphyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSeedState();
    const parsed = JSON.parse(raw) as StamphyState;
    if (!parsed || !Array.isArray(parsed.shops) || !Array.isArray(parsed.users)) {
      return createInitialSeedState();
    }
    return parsed;
  } catch {
    return createInitialSeedState();
  }
}

function formatNowLabels() {
  const now = new Date();
  const dateLabel = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeLabel = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const iso = now.toISOString();
  const dateISO = iso.slice(0, 10);
  return { dateLabel, timeLabel, iso, dateISO, timestamp: `${dateLabel}, ${timeLabel}` };
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || `shop-${Date.now()}`;
}

export const StamphyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StamphyState>(() => loadPersistedState());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [state]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue) as StamphyState);
        } catch {
          // Ignore malformed payload
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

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

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const currentShop = useMemo(() => {
    if (!currentUser || currentUser.role !== 'merchant' || !currentUser.shopId) return null;
    return state.shops.find((s) => s.id === currentUser.shopId) ?? null;
  }, [currentUser, state.shops]);

  const findUserByMobile = useCallback(
    (mobile: string) => {
      const targetDigits = mobile.replace(/\D/g, '').slice(-10);
      if (!targetDigits) return undefined;
      return state.users.find((u) => u.mobile.replace(/\D/g, '').slice(-10) === targetDigits);
    },
    [state.users]
  );

  const loginUser = useCallback(
    (userId: string) => {
      const found = state.users.find((u) => u.id === userId) ?? null;
      if (!found) return null;
      setState((prev) => ({ ...prev, currentUserId: found.id }));
      return found;
    },
    [state.users]
  );

  const registerAccount = useCallback((payload: RegisterPayload): UserAccount => {
    const now = formatNowLabels();
    const userId = `user-${Date.now()}`;
    const initials = getInitials(payload.name);

    let createdShop: Shop | null = null;
    let createdProgram: RewardProgram | null = null;

    if (payload.role === 'merchant') {
      const shopId = `shop-${Date.now()}`;
      const shopTitle = payload.shopName?.trim() || `${payload.name}'s Shop`;
      const shopSlug = slugify(shopTitle);
      createdShop = {
        id: shopId,
        slug: shopSlug,
        name: shopTitle,
        category: payload.shopCategory || 'Cafe',
        address: payload.shopAddress?.trim() || '12 Main Street, Bengaluru',
        area: payload.shopArea?.trim() || 'Indiranagar',
        hours: '09:00 AM – 09:30 PM',
        ownerName: payload.name.trim(),
        phone: payload.mobile.trim(),
        email: payload.email?.trim() || `hello@${shopSlug}.in`,
        logoCode: getInitials(shopTitle),
        description: 'Digital loyalty rewards powered by Stamphy.',
        qrStatus: 'active',
        qrVersion: 1,
        qrLastUpdated: now.dateISO,
      };
      createdProgram = {
        id: `prog-${Date.now()}`,
        shopId,
        name: 'Free Regular Item',
        type: 'free_item',
        offerHeadline: 'Buy 5, Get 1 Free',
        description: 'Collect 5 approved stamps and unlock your 6th purchase free.',
        requiredStamps: 5,
        validityDays: 30,
        terms: 'One stamp per billing visit. Show one-time voucher code to redeem.',
        status: 'active',
        createdAt: now.dateISO,
      };
    }

    const newUser: UserAccount = {
      id: userId,
      role: payload.role,
      name: payload.name.trim(),
      mobile: payload.mobile.trim(),
      email: payload.email?.trim(),
      avatarInitials: initials,
      joinedAt: now.dateISO,
      shopId: createdShop?.id,
      notificationPrefs: {
        stampUpdates: true,
        rewardAlerts: true,
        promotionalOffers: false,
      },
      privacyPrefs: {
        shareVisitStats: true,
        hideFullPhoneFromStaff: true,
      },
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      shops: createdShop ? [...prev.shops, createdShop] : prev.shops,
      rewardPrograms: createdProgram ? [...prev.rewardPrograms, createdProgram] : prev.rewardPrograms,
      currentUserId: newUser.id,
    }));

    return newUser;
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  const switchDemoRole = useCallback(
    (role: UserRole): UserAccount => {
      const targetId = role === 'customer' ? DEMO_CUSTOMER_ID : DEMO_MERCHANT_ID;
      let targetUser = state.users.find((u) => u.id === targetId);
      if (!targetUser) {
        const seed = createInitialSeedState();
        targetUser = seed.users.find((u) => u.id === targetId)!;
        setState({ ...seed, currentUserId: targetUser.id });
        return targetUser;
      }
      setState((prev) => ({ ...prev, currentUserId: targetUser!.id }));
      return targetUser;
    },
    [state.users]
  );

  const resetDemoData = useCallback(
    (keepRole?: UserRole | null) => {
      const fresh = createInitialSeedState();
      const targetId =
        keepRole === 'customer'
          ? DEMO_CUSTOMER_ID
          : keepRole === 'merchant'
          ? DEMO_MERCHANT_ID
          : null;
      setState({ ...fresh, currentUserId: targetId });
      showToast('info', 'Demo data restored', 'All cards, stamp requests, and rewards were reset.');
    },
    [showToast]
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
    (shopId: string) => {
      if (!currentUser || currentUser.role !== 'customer') {
        return { ok: false, error: 'Please sign in as a customer to request a stamp.' };
      }

      const shop = state.shops.find((s) => s.id === shopId);
      if (!shop) {
        return { ok: false, error: 'Shop not found.' };
      }
      if (shop.qrStatus === 'revoked') {
        return { ok: false, error: 'This shop QR code is currently revoked and cannot accept new requests.' };
      }

      const existingPending = state.stampRequests.find(
        (r) => r.customerId === currentUser.id && r.shopId === shopId && r.status === 'pending'
      );
      if (existingPending) {
        return {
          ok: false,
          error: `You already have pending request #${existingPending.code} at ${shop.name}.`,
        };
      }

      const program = getActiveProgramForShop(shopId);
      if (!program) {
        return { ok: false, error: 'No loyalty program configured for this shop yet.' };
      }

      const now = formatNowLabels();
      const code = String(Math.floor(1000 + Math.random() * 9000));

      let targetCard = state.loyaltyCards.find(
        (c) => c.customerId === currentUser.id && c.shopId === shopId
      );
      let newCard: LoyaltyCard | null = null;
      if (!targetCard) {
        newCard = {
          id: `card-${Date.now()}`,
          customerId: currentUser.id,
          customerName: currentUser.name,
          customerMobileMasked: maskMobile(currentUser.mobile),
          customerInitials: currentUser.avatarInitials,
          customerJoinedAt: now.dateISO,
          shopId,
          programId: program.id,
          stampsEarned: 0,
          totalLifetimeStamps: 0,
          requiredStamps: program.requiredStamps,
          status: 'active',
          customerStatus: 'active',
          updatedAt: now.iso,
        };
        targetCard = newCard;
      }

      const newReq: StampRequest = {
        id: `req-${Date.now()}`,
        code,
        customerId: currentUser.id,
        customerName: currentUser.name,
        customerInitials: currentUser.avatarInitials,
        customerMobileMasked: maskMobile(currentUser.mobile),
        shopId,
        shopName: shop.name,
        shopLogoCode: shop.logoCode,
        cardId: targetCard.id,
        status: 'pending',
        createdAt: now.iso,
        dateLabel: now.dateLabel,
        timeLabel: now.timeLabel,
      };

      const merchantUser = state.users.find((u) => u.role === 'merchant' && u.shopId === shopId);
      const newNotifs: AppNotification[] = [
        {
          id: `notif-c-${Date.now()}`,
          targetRole: 'customer',
          targetUserId: currentUser.id,
          title: `Request #${code} Sent`,
          message: `Your stamp request at ${shop.name} is waiting for merchant approval.`,
          read: false,
          createdAt: 'Just now',
          linkTo: '/customer/stamp-requests',
        },
      ];
      if (merchantUser) {
        newNotifs.push({
          id: `notif-m-${Date.now() + 1}`,
          targetRole: 'merchant',
          targetUserId: merchantUser.id,
          title: `New Stamp Request #${code}`,
          message: `${currentUser.name} requested a stamp at ${shop.name}.`,
          read: false,
          createdAt: 'Just now',
          linkTo: '/merchant/requests',
        });
      }

      setState((prev) => ({
        ...prev,
        loyaltyCards: newCard ? [newCard, ...prev.loyaltyCards] : prev.loyaltyCards,
        stampRequests: [newReq, ...prev.stampRequests],
        notifications: [...newNotifs, ...prev.notifications],
      }));

      showToast('success', 'Stamp Request Submitted', `Code #${code} sent to ${shop.name} for approval.`);
      return { ok: true, request: newReq };
    },
    [currentUser, state.shops, state.stampRequests, state.loyaltyCards, state.users, getActiveProgramForShop, showToast]
  );

  const approveStampRequest = useCallback(
    (requestId: string) => {
      const req = state.stampRequests.find((r) => r.id === requestId);
      if (!req) return { ok: false, error: 'Request not found.' };
      if (req.status !== 'pending') {
        return { ok: false, error: 'This request has already been processed.' };
      }

      const card = state.loyaltyCards.find((c) => c.id === req.cardId);
      const program =
        state.rewardPrograms.find((p) => p.id === card?.programId) ?? getActiveProgramForShop(req.shopId);
      const now = formatNowLabels();

      let unlockedReward: CustomerReward | undefined;

      const updatedCards = state.loyaltyCards.map((c) => {
        if (c.id !== req.cardId) return c;
        // If card was already completed from an earlier cycle, start the next stamp cycle cleanly at 1
        const baseStamps = c.status === 'completed' || c.stampsEarned >= c.requiredStamps ? 0 : c.stampsEarned;
        const nextStamps = Math.min(c.requiredStamps, baseStamps + 1);
        const completed = nextStamps >= c.requiredStamps;

        if (completed && program) {
          const expires = new Date(Date.now() + program.validityDays * 86400000).toISOString().slice(0, 10);
          const prefix = req.shopLogoCode || 'ST';
          const code = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
          unlockedReward = {
            id: `rew-${Date.now()}`,
            code,
            customerId: c.customerId,
            customerName: c.customerName,
            customerMobileMasked: c.customerMobileMasked,
            shopId: req.shopId,
            shopName: req.shopName,
            programId: program.id,
            title: program.name,
            description: program.description,
            terms: program.terms,
            status: 'available',
            unlockedAt: now.dateISO,
            expiresAt: expires,
          };
        }

        return {
          ...c,
          stampsEarned: nextStamps,
          totalLifetimeStamps: c.totalLifetimeStamps + 1,
          status: (completed ? 'completed' : 'active') as 'completed' | 'active',
          customerStatus: 'active' as const,
          lastStampAt: now.dateISO,
          updatedAt: now.iso,
        };
      });

      const updatedCard = updatedCards.find((c) => c.id === req.cardId);
      const newActivities: VisitActivity[] = [
        {
          id: `vis-s-${Date.now()}`,
          customerId: req.customerId,
          shopId: req.shopId,
          shopName: req.shopName,
          shopLogoCode: req.shopLogoCode,
          type: 'stamp_approved',
          title: `Stamp Approved (#${req.code})`,
          summary: `Earned 1 stamp — card progress updated to ${updatedCard?.stampsEarned ?? 1}/${updatedCard?.requiredStamps ?? 5}.`,
          timestamp: now.timestamp,
          dateISO: now.dateISO,
        },
      ];

      if (unlockedReward) {
        newActivities.unshift({
          id: `vis-r-${Date.now() + 1}`,
          customerId: req.customerId,
          shopId: req.shopId,
          shopName: req.shopName,
          shopLogoCode: req.shopLogoCode,
          type: 'reward_unlocked',
          title: `Reward Unlocked — ${unlockedReward.title}`,
          summary: `Completed ${updatedCard?.requiredStamps ?? 5}/${updatedCard?.requiredStamps ?? 5} stamps. Voucher ${unlockedReward.code} added to My Rewards.`,
          timestamp: now.timestamp,
          dateISO: now.dateISO,
        });
      }

      const newNotifs: AppNotification[] = [
        {
          id: `notif-app-${Date.now()}`,
          targetRole: 'customer',
          targetUserId: req.customerId,
          title: unlockedReward ? 'Reward Unlocked!' : 'Stamp Approved',
          message: unlockedReward
            ? `You completed your ${req.shopName} card and unlocked ${unlockedReward.title} (${unlockedReward.code}).`
            : `${req.shopName} approved your stamp request #${req.code}.`,
          read: false,
          createdAt: 'Just now',
          linkTo: unlockedReward ? '/customer/rewards' : '/customer/loyalty-cards',
        },
      ];

      setState((prev) => ({
        ...prev,
        stampRequests: prev.stampRequests.map((r) =>
          r.id === requestId ? { ...r, status: 'approved', decidedAt: now.iso } : r
        ),
        loyaltyCards: updatedCards,
        rewards: unlockedReward ? [unlockedReward, ...prev.rewards] : prev.rewards,
        visitHistory: [...newActivities, ...prev.visitHistory],
        notifications: [...newNotifs, ...prev.notifications],
      }));

      showToast(
        'success',
        unlockedReward ? 'Stamp Approved & Reward Unlocked!' : 'Stamp Approved',
        unlockedReward
          ? `${req.customerName} completed their card and unlocked ${unlockedReward.code}.`
          : `1 stamp added to ${req.customerName}'s loyalty card.`
      );

      return { ok: true, unlockedReward };
    },
    [state.stampRequests, state.loyaltyCards, state.rewardPrograms, getActiveProgramForShop, showToast]
  );

  const rejectStampRequest = useCallback(
    (requestId: string, reason?: string) => {
      const req = state.stampRequests.find((r) => r.id === requestId);
      if (!req) return { ok: false, error: 'Request not found.' };
      if (req.status !== 'pending') {
        return { ok: false, error: 'This request has already been processed.' };
      }

      const now = formatNowLabels();
      const trimmedReason = reason?.trim() || 'Request declined by merchant.';

      setState((prev) => ({
        ...prev,
        stampRequests: prev.stampRequests.map((r) =>
          r.id === requestId
            ? { ...r, status: 'rejected', decidedAt: now.iso, rejectionReason: trimmedReason }
            : r
        ),
        notifications: [
          {
            id: `notif-rej-${Date.now()}`,
            targetRole: 'customer',
            targetUserId: req.customerId,
            title: `Stamp Request #${req.code} Rejected`,
            message: `${req.shopName}: ${trimmedReason}`,
            read: false,
            createdAt: 'Just now',
            linkTo: '/customer/stamp-requests',
          },
          ...prev.notifications,
        ],
      }));

      showToast('info', 'Request Rejected', `Request #${req.code} from ${req.customerName} was rejected.`);
      return { ok: true };
    },
    [state.stampRequests, showToast]
  );

  const validateRewardCode = useCallback(
    (code: string, shopId: string) => {
      const cleaned = code.trim().toUpperCase();
      if (!cleaned) {
        return { ok: false, error: 'Enter a reward code to validate.' };
      }
      const reward = state.rewards.find(
        (r) => r.code.toUpperCase() === cleaned && r.shopId === shopId
      );
      if (!reward) {
        return { ok: false, error: 'No reward found for this shop matching that code.' };
      }
      if (reward.status === 'redeemed') {
        return {
          ok: false,
          reward,
          error: `Code ${reward.code} was already redeemed on ${reward.redeemedAt ?? 'a previous visit'}.`,
        };
      }
      if (reward.status === 'expired') {
        return {
          ok: false,
          reward,
          error: `Code ${reward.code} expired on ${reward.expiresAt}.`,
        };
      }
      return { ok: true, reward };
    },
    [state.rewards]
  );

  const redeemReward = useCallback(
    (rewardId: string, shopId: string) => {
      const reward = state.rewards.find((r) => r.id === rewardId && r.shopId === shopId);
      if (!reward) return { ok: false, error: 'Reward not found.' };
      if (reward.status !== 'available') {
        return { ok: false, error: 'This reward code can no longer be redeemed.' };
      }

      const now = formatNowLabels();
      const shop = state.shops.find((s) => s.id === shopId);

      setState((prev) => ({
        ...prev,
        rewards: prev.rewards.map((r) =>
          r.id === rewardId ? { ...r, status: 'redeemed', redeemedAt: now.dateISO } : r
        ),
        visitHistory: [
          {
            id: `vis-red-${Date.now()}`,
            customerId: reward.customerId,
            shopId,
            shopName: reward.shopName,
            shopLogoCode: shop?.logoCode || 'ST',
            type: 'reward_redeemed',
            title: `Reward Redeemed — ${reward.title}`,
            summary: `Voucher ${reward.code} redeemed at ${reward.shopName}.`,
            timestamp: now.timestamp,
            dateISO: now.dateISO,
          },
          ...prev.visitHistory,
        ],
        notifications: [
          {
            id: `notif-red-${Date.now()}`,
            targetRole: 'customer',
            targetUserId: reward.customerId,
            title: 'Reward Redeemed',
            message: `Your voucher ${reward.code} at ${reward.shopName} has been marked as redeemed.`,
            read: false,
            createdAt: 'Just now',
            linkTo: '/customer/rewards',
          },
          ...prev.notifications,
        ],
      }));

      showToast('success', 'Reward Redeemed', `Voucher ${reward.code} for ${reward.customerName} is now redeemed.`);
      return { ok: true };
    },
    [state.rewards, state.shops, showToast]
  );

  const createRewardProgram = useCallback(
    (shopId: string, input: NewRewardProgramInput): RewardProgram => {
      const now = formatNowLabels();
      const newProg: RewardProgram = {
        id: `prog-${Date.now()}`,
        shopId,
        name: input.name.trim(),
        type: input.type,
        offerHeadline: input.offerHeadline.trim(),
        description: input.description.trim(),
        requiredStamps: Math.max(1, Math.min(20, input.requiredStamps)),
        validityDays: Math.max(1, input.validityDays),
        terms: input.terms.trim(),
        status: 'active',
        createdAt: now.dateISO,
      };
      setState((prev) => ({
        ...prev,
        rewardPrograms: [newProg, ...prev.rewardPrograms],
      }));
      showToast('success', 'Reward Program Created', `${newProg.name} is now active.`);
      return newProg;
    },
    [showToast]
  );

  const updateRewardProgram = useCallback(
    (programId: string, input: Partial<NewRewardProgramInput>) => {
      setState((prev) => ({
        ...prev,
        rewardPrograms: prev.rewardPrograms.map((p) =>
          p.id === programId ? { ...p, ...input } : p
        ),
      }));
      showToast('success', 'Reward Updated', 'Changes saved to your reward program.');
    },
    [showToast]
  );

  const toggleRewardProgramStatus = useCallback(
    (programId: string) => {
      let nextStatus: 'active' | 'paused' = 'active';
      setState((prev) => ({
        ...prev,
        rewardPrograms: prev.rewardPrograms.map((p) => {
          if (p.id !== programId) return p;
          nextStatus = p.status === 'active' ? 'paused' : 'active';
          return { ...p, status: nextStatus };
        }),
      }));
      showToast('info', `Reward ${nextStatus === 'active' ? 'Activated' : 'Paused'}`);
    },
    [showToast]
  );

  const replaceShopQr = useCallback(
    (shopId: string) => {
      const now = formatNowLabels();
      setState((prev) => ({
        ...prev,
        shops: prev.shops.map((s) =>
          s.id === shopId
            ? { ...s, qrStatus: 'active', qrVersion: s.qrVersion + 1, qrLastUpdated: now.dateISO }
            : s
        ),
      }));
      showToast('success', 'QR Sticker Replaced', 'New QR sticker version generated. Previous customer cards remain intact.');
    },
    [showToast]
  );

  const revokeShopQr = useCallback(
    (shopId: string) => {
      const now = formatNowLabels();
      setState((prev) => ({
        ...prev,
        shops: prev.shops.map((s) =>
          s.id === shopId ? { ...s, qrStatus: 'revoked', qrLastUpdated: now.dateISO } : s
        ),
      }));
      showToast('info', 'QR Code Revoked', 'New scans are paused. Existing loyalty cards and history remain preserved.');
    },
    [showToast]
  );

  const reactivateShopQr = useCallback(
    (shopId: string) => {
      const now = formatNowLabels();
      setState((prev) => ({
        ...prev,
        shops: prev.shops.map((s) =>
          s.id === shopId ? { ...s, qrStatus: 'active', qrLastUpdated: now.dateISO } : s
        ),
      }));
      showToast('success', 'QR Code Reactivated', 'Customers can scan your shop QR again.');
    },
    [showToast]
  );

  const updateCustomerProfile = useCallback(
    (updates: { name: string; email?: string }) => {
      if (!currentUser) return;
      const initials = getInitials(updates.name);
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? { ...u, name: updates.name.trim(), email: updates.email?.trim(), avatarInitials: initials }
            : u
        ),
        loyaltyCards: prev.loyaltyCards.map((c) =>
          c.customerId === currentUser.id
            ? { ...c, customerName: updates.name.trim(), customerInitials: initials }
            : c
        ),
      }));
      showToast('success', 'Profile Updated', 'Your customer profile details have been saved.');
    },
    [currentUser, showToast]
  );

  const updateMerchantShop = useCallback(
    (shopId: string, updates: Partial<Shop>) => {
      setState((prev) => ({
        ...prev,
        shops: prev.shops.map((s) => (s.id === shopId ? { ...s, ...updates } : s)),
        users: prev.users.map((u) =>
          u.id === currentUser?.id && updates.ownerName
            ? { ...u, name: updates.ownerName, avatarInitials: getInitials(updates.ownerName) }
            : u
        ),
      }));
      showToast('success', 'Shop Details Updated', 'Your business settings have been saved.');
    },
    [currentUser?.id, showToast]
  );

  const updateUserPreferences = useCallback(
    (updates: { notificationPrefs?: Partial<NotificationPrefs>; privacyPrefs?: Partial<PrivacyPrefs> }) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                notificationPrefs: updates.notificationPrefs
                  ? { ...u.notificationPrefs, ...updates.notificationPrefs }
                  : u.notificationPrefs,
                privacyPrefs: updates.privacyPrefs
                  ? { ...u.privacyPrefs, ...updates.privacyPrefs }
                  : u.privacyPrefs,
              }
            : u
        ),
      }));
    },
    [currentUser]
  );

  const markNotificationsRead = useCallback(
    (role: UserRole) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.targetRole === role && n.targetUserId === currentUser.id ? { ...n, read: true } : n
        ),
      }));
    },
    [currentUser]
  );

  const value = useMemo<StamphyContextValue>(
    () => ({
      state,
      currentUser,
      currentShop,
      toasts,
      showToast,
      dismissToast,
      findUserByMobile,
      loginUser,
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
      currentUser,
      currentShop,
      toasts,
      showToast,
      dismissToast,
      findUserByMobile,
      loginUser,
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
