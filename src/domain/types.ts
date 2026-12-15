export type SkillCategory =
  | 'Programming'
  | 'Languages'
  | 'Music'
  | 'Design'
  | 'Academics';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerEntryType = 'Booking' | 'Refund' | 'Earning';

export type AppView = 'marketplace' | 'wallet' | 'sessions' | 'mentor';

export interface Member {
  id: string;
  name: string;
  headline: string;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: number; // epoch ms
  bookedBookingId: string | null;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  mentorName: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  cost: number; // 1..5 credits
  ratingSum: number;
  ratingsCount: number;
  createdAt: number;
}

export interface Booking {
  id: string; // e.g. SSW-482910
  offerId: string;
  slotId: string;
  skillTitle: string;
  category: SkillCategory;
  mentorId: string;
  mentorName: string;
  learnerId: string;
  learnerName: string;
  startTime: number;
  duration: SessionDuration;
  cost: number;
  status: BookingStatus;
  createdAt: number;
  completedAt: number | null;
  cancelledAt: number | null;
  refundAmount: number | null;
  rating: number | null;
  ratedAt: number | null;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  timestamp: number;
  type: LedgerEntryType;
  amount: number; // negative for Booking, positive for Refund/Earning
  bookingId: string;
  offerId: string;
  skillTitle: string;
  note: string;
}

export interface StoreState {
  version: number;
  selectedMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  slots: TimeSlot[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  blockedDates: Record<string, string[]>; // memberId -> ['YYYY-MM-DD']
}

export interface WalletReconciliation {
  startingCredits: number;
  ledgerNet: number;
  balance: number;
  entryCount: number;
  reconciled: boolean;
}

export interface OfferFieldErrors {
  title?: string;
  category?: string;
  level?: string;
  duration?: string;
  cost?: string;
  slots?: string;
}

export interface CreateOfferInput {
  title: string;
  description?: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  cost: number;
  slotTimes: number[];
}

export type EngineResult<T = undefined> =
  | { ok: true; message: string; data: T }
  | { ok: false; error: string; fieldErrors?: OfferFieldErrors };
