export type UserRole = 'customer' | 'merchant';

export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'expired';

export type RewardStatus = 'available' | 'redeemed' | 'expired';

export type RewardType = 'free_item' | 'fixed_discount' | 'percentage_discount' | 'custom';

export type ShopCategory = 'Cafe' | 'Tea Stall' | 'Juice Shop' | 'Bakery' | 'Restaurant' | 'Retail';

export interface NotificationPrefs {
  stampUpdates: boolean;
  rewardAlerts: boolean;
  promotionalOffers: boolean;
}

export interface PrivacyPrefs {
  shareVisitStats: boolean;
  hideFullPhoneFromStaff: boolean;
}

export interface UserAccount {
  id: string;
  role: UserRole;
  name: string;
  mobile: string;
  email?: string;
  avatarInitials: string;
  joinedAt: string;
  shopId?: string;
  notificationPrefs: NotificationPrefs;
  privacyPrefs: PrivacyPrefs;
}

export interface Shop {
  id: string;
  slug: string;
  name: string;
  category: ShopCategory;
  address: string;
  area: string;
  hours: string;
  ownerName: string;
  phone: string;
  email: string;
  logoCode: string;
  description: string;
  qrStatus: 'active' | 'revoked';
  qrVersion: number;
  qrLastUpdated: string;
}

export interface RewardProgram {
  id: string;
  shopId: string;
  name: string;
  type: RewardType;
  offerHeadline: string;
  description: string;
  requiredStamps: number;
  validityDays: number;
  terms: string;
  status: 'active' | 'paused';
  createdAt: string;
}

export interface LoyaltyCard {
  id: string;
  customerId: string;
  customerName: string;
  customerMobileMasked: string;
  customerInitials: string;
  customerJoinedAt: string;
  shopId: string;
  programId: string;
  stampsEarned: number;
  totalLifetimeStamps: number;
  requiredStamps: number;
  status: 'active' | 'completed';
  customerStatus: 'active' | 'inactive';
  lastStampAt?: string;
  updatedAt: string;
}

export interface StampRequest {
  id: string;
  code: string;
  customerId: string;
  customerName: string;
  customerInitials: string;
  customerMobileMasked: string;
  shopId: string;
  shopName: string;
  shopLogoCode: string;
  cardId: string;
  status: RequestStatus;
  createdAt: string;
  dateLabel: string;
  timeLabel: string;
  decidedAt?: string;
  rejectionReason?: string;
}

export interface CustomerReward {
  id: string;
  code: string;
  customerId: string;
  customerName: string;
  customerMobileMasked: string;
  shopId: string;
  shopName: string;
  programId: string;
  title: string;
  description: string;
  terms: string;
  status: RewardStatus;
  unlockedAt: string;
  expiresAt: string;
  redeemedAt?: string;
}

export interface VisitActivity {
  id: string;
  customerId: string;
  shopId: string;
  shopName: string;
  shopLogoCode: string;
  type: 'stamp_approved' | 'reward_unlocked' | 'reward_redeemed';
  title: string;
  summary: string;
  timestamp: string;
  dateISO: string;
}

export interface AppNotification {
  id: string;
  targetRole: UserRole;
  targetUserId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  linkTo?: string;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

export interface StamphyState {
  users: UserAccount[];
  currentUserId: string | null;
  shops: Shop[];
  rewardPrograms: RewardProgram[];
  loyaltyCards: LoyaltyCard[];
  stampRequests: StampRequest[];
  rewards: CustomerReward[];
  visitHistory: VisitActivity[];
  notifications: AppNotification[];
}
