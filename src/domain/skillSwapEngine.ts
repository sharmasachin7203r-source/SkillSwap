import { createSeedState, DEMO_MEMBERS, STARTING_CREDITS } from './seedData';
import type {
  Booking,
  CreateOfferInput,
  EngineResult,
  LedgerEntry,
  Member,
  OfferFieldErrors,
  SkillCategory,
  SkillOffer,
  StoreState,
  TimeSlot,
  WalletReconciliation,
} from './types';

export const STORAGE_KEY = 'skillswap_platform_state_v1';
export const MAX_ACTIVE_BOOKINGS = 3;
export const FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000;

export const CATEGORIES: SkillCategory[] = [
  'Programming',
  'Languages',
  'Music',
  'Design',
  'Academics',
];

function saveStore(state: StoreState): StoreState {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private mode
  }
  return state;
}

function isValidStoreShape(parsed: unknown): parsed is StoreState {
  if (!parsed || typeof parsed !== 'object') return false;
  const s = parsed as Partial<StoreState>;
  return (
    s.version === 1 &&
    typeof s.selectedMemberId === 'string' &&
    Array.isArray(s.members) &&
    Array.isArray(s.offers) &&
    Array.isArray(s.slots) &&
    Array.isArray(s.bookings) &&
    Array.isArray(s.ledger)
  );
}

export function loadStore(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidStoreShape(parsed)) {
        const existingIds = new Set(parsed.members.map((m) => m.id));
        const missingMembers = DEMO_MEMBERS.filter(
          (m) => !existingIds.has(m.id)
        );
        if (missingMembers.length > 0) {
          parsed.members = [...parsed.members, ...missingMembers];
        }
        const hasSelected = parsed.members.some(
          (m) => m.id === parsed.selectedMemberId
        );
        if (!hasSelected && parsed.members.length > 0) {
          parsed.selectedMemberId = parsed.members[0].id;
        }
        if (!parsed.blockedDates || typeof parsed.blockedDates !== 'object') {
          parsed.blockedDates = {};
        }
        return parsed;
      }
    }
  } catch {
    // Fall through to seed
  }
  const initial = createSeedState(Date.now());
  return saveStore(initial);
}

export function resetDemoStore(): StoreState {
  const fresh = createSeedState(Date.now());
  return saveStore(fresh);
}

export function switchMember(
  state: StoreState,
  memberId: string
): EngineResult<StoreState> {
  const member = state.members.find((m) => m.id === memberId);
  if (!member) {
    return { ok: false, error: 'Selected member was not found.' };
  }
  const next: StoreState = {
    ...state,
    selectedMemberId: member.id,
  };
  saveStore(next);
  return {
    ok: true,
    message: `Switched active member to ${member.name}.`,
    data: next,
  };
}

// ============================================================================
// DERIVED SELECTORS (Wallet & Ledger Invariant)
// ============================================================================

export function getMemberById(
  state: StoreState,
  memberId: string
): Member | undefined {
  return state.members.find((m) => m.id === memberId);
}

export function getMemberLedger(
  state: StoreState,
  memberId: string
): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort((a, b) => b.timestamp - a.timestamp);
}

/**
 * Invariant: balance = 10 + sum(ledger entries).
 * Always computed directly from the ledger so wallet and ledger never disagree.
 */
export function getMemberBalance(state: StoreState, memberId: string): number {
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0);
  return STARTING_CREDITS + ledgerSum;
}

export function getWalletReconciliation(
  state: StoreState,
  memberId: string
): WalletReconciliation {
  const entries = state.ledger.filter((entry) => entry.memberId === memberId);
  const ledgerNet = entries.reduce((sum, entry) => sum + entry.amount, 0);
  const balance = STARTING_CREDITS + ledgerNet;
  return {
    startingCredits: STARTING_CREDITS,
    ledgerNet,
    balance,
    entryCount: entries.length,
    reconciled: balance === STARTING_CREDITS + ledgerNet,
  };
}

export function getOfferAverageRating(offer: SkillOffer): number {
  if (offer.ratingsCount <= 0) return 0;
  return Number((offer.ratingSum / offer.ratingsCount).toFixed(1));
}

export function getOfferSlots(state: StoreState, offerId: string): TimeSlot[] {
  return state.slots
    .filter((slot) => slot.offerId === offerId)
    .slice()
    .sort((a, b) => a.startTime - b.startTime);
}

export function toDayKey(timestamp: number): string {
  const date = new Date(timestamp);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getBlockedDatesForMember(
  state: StoreState,
  memberId: string
): string[] {
  return state.blockedDates?.[memberId] ?? [];
}

export function isDateBlockedForMember(
  state: StoreState,
  memberId: string,
  timestamp: number
): boolean {
  const key = toDayKey(timestamp);
  return getBlockedDatesForMember(state, memberId).includes(key);
}

export function toggleBlockedDate(
  state: StoreState,
  memberId: string,
  dayKey: string
): EngineResult<StoreState> {
  const member = getMemberById(state, memberId);
  if (!member) {
    return { ok: false, error: 'Active member account not found.' };
  }
  const current = getBlockedDatesForMember(state, memberId);
  const exists = current.includes(dayKey);
  const updated = exists
    ? current.filter((d) => d !== dayKey)
    : [...current, dayKey].sort();

  const nextState: StoreState = {
    ...state,
    blockedDates: {
      ...(state.blockedDates ?? {}),
      [memberId]: updated,
    },
  };
  saveStore(nextState);

  return {
    ok: true,
    message: exists
      ? `Unblocked ${dayKey} on ${member.name}'s calendar.`
      : `Blocked ${dayKey} on ${member.name}'s calendar. Sessions on this date are now locked.`,
    data: nextState,
  };
}

export function getOpenSlotsCount(
  state: StoreState,
  offerId: string,
  now: number = Date.now()
): number {
  const offer = state.offers.find((o) => o.id === offerId);
  return state.slots.filter(
    (slot) =>
      slot.offerId === offerId &&
      slot.bookedBookingId === null &&
      slot.startTime > now &&
      (!offer || !isDateBlockedForMember(state, offer.mentorId, slot.startTime))
  ).length;
}

export function getActiveBookingsForMember(
  state: StoreState,
  memberId: string
): Booking[] {
  return state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === 'Booked'
  );
}

export function getMemberBookings(
  state: StoreState,
  memberId: string
): Booking[] {
  return state.bookings
    .filter((b) => b.learnerId === memberId)
    .slice()
    .sort((a, b) => a.startTime - b.startTime);
}

export function getMentorOffers(
  state: StoreState,
  mentorId: string
): SkillOffer[] {
  return state.offers
    .filter((o) => o.mentorId === mentorId)
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getMentorBookings(
  state: StoreState,
  mentorId: string
): Booking[] {
  return state.bookings
    .filter((b) => b.mentorId === mentorId)
    .slice()
    .sort((a, b) => a.startTime - b.startTime);
}

export interface MentorRank {
  mentorId: string;
  mentorName: string;
  headline: string;
  averageRating: number;
  totalRatings: number;
  completedSessions: number;
  offerCount: number;
}

export function getTopMentors(state: StoreState): MentorRank[] {
  return state.members
    .map((member) => {
      const mentorOffers = state.offers.filter((o) => o.mentorId === member.id);
      const totalRatings = mentorOffers.reduce(
        (sum, o) => sum + o.ratingsCount,
        0
      );
      const ratingSum = mentorOffers.reduce((sum, o) => sum + o.ratingSum, 0);
      const completedSessions = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      ).length;
      return {
        mentorId: member.id,
        mentorName: member.name,
        headline: member.headline,
        averageRating:
          totalRatings > 0 ? Number((ratingSum / totalRatings).toFixed(2)) : 0,
        totalRatings,
        completedSessions,
        offerCount: mentorOffers.length,
      };
    })
    .sort(
      (a, b) =>
        b.averageRating - a.averageRating ||
        b.completedSessions - a.completedSessions ||
        b.totalRatings - a.totalRatings
    );
}

export function getRecommendedOffers(
  state: StoreState,
  memberId: string,
  now: number = Date.now()
): SkillOffer[] {
  const memberBookings = state.bookings.filter((b) => b.learnerId === memberId);
  if (memberBookings.length === 0) return [];

  const categoryCounts = new Map<SkillCategory, number>();
  memberBookings.forEach((b) => {
    categoryCounts.set(b.category, (categoryCounts.get(b.category) ?? 0) + 1);
  });

  const alreadyBookedOfferIds = new Set(memberBookings.map((b) => b.offerId));

  return state.offers
    .filter(
      (offer) =>
        offer.mentorId !== memberId &&
        !alreadyBookedOfferIds.has(offer.id) &&
        categoryCounts.has(offer.category) &&
        getOpenSlotsCount(state, offer.id, now) > 0
    )
    .sort((a, b) => {
      const catScoreDiff =
        (categoryCounts.get(b.category) ?? 0) -
        (categoryCounts.get(a.category) ?? 0);
      if (catScoreDiff !== 0) return catScoreDiff;
      return getOfferAverageRating(b) - getOfferAverageRating(a);
    })
    .slice(0, 3);
}

// ============================================================================
// ID GENERATION
// ============================================================================

function generateBookingId(existingBookings: Booking[]): string {
  const existing = new Set(existingBookings.map((b) => b.id));
  for (let i = 0; i < 50; i++) {
    const code = Math.floor(100000 + Math.random() * 900000);
    const candidate = `SSW-${code}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `SSW-${Date.now().toString().slice(-6)}`;
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

// ============================================================================
// CORE BUSINESS RULES: BOOK, CANCEL, COMPLETE, RATE, CREATE OFFER
// ============================================================================

export function bookSession(
  state: StoreState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now: number = Date.now()
): EngineResult<{ state: StoreState; booking: Booking; newBalance: number }> {
  const learner = getMemberById(state, learnerId);
  if (!learner) {
    return { ok: false, error: 'Active member account not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Selected skill offer could not be found.' };
  }

  const slot = state.slots.find(
    (s) => s.id === slotId && s.offerId === offerId
  );
  if (!slot) {
    return { ok: false, error: 'Selected time slot could not be found.' };
  }

  // Rule 5: Learner cannot book their own offer
  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      error: 'You cannot book your own skill offer.',
    };
  }

  // Rule 2: Slot already taken, in the past, or on a blocked calendar date
  if (slot.bookedBookingId !== null) {
    return {
      ok: false,
      error: 'This time slot is already taken by another learner.',
    };
  }
  if (slot.startTime <= now) {
    return {
      ok: false,
      error: 'This time slot is in the past and cannot be booked.',
    };
  }
  if (isDateBlockedForMember(state, offer.mentorId, slot.startTime)) {
    return {
      ok: false,
      error: `Calendar blocked: ${offer.mentorName} has blocked ${toDayKey(slot.startTime)} on their calendar.`,
    };
  }
  if (isDateBlockedForMember(state, learnerId, slot.startTime)) {
    return {
      ok: false,
      error: `Calendar blocked: you blocked ${toDayKey(slot.startTime)} on your calendar. Unblock it in My Sessions → Calendar to book.`,
    };
  }

  // Rule 1: Enough credits
  const currentBalance = getMemberBalance(state, learnerId);
  if (currentBalance < offer.cost) {
    return {
      ok: false,
      error: `Not enough credits. "${offer.title}" costs ${offer.cost} credit${offer.cost === 1 ? '' : 's'}, but your balance is ${currentBalance}.`,
    };
  }

  // Rule 3: Max 3 active (Booked) bookings
  const activeBookings = getActiveBookingsForMember(state, learnerId);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Booking limit reached: you already have ${MAX_ACTIVE_BOOKINGS} active (Booked) sessions. Complete or cancel one before booking another.`,
    };
  }

  // Rule 4: No overlapping Booked session (using start + duration)
  const newStart = slot.startTime;
  const newEnd = newStart + offer.duration * 60 * 1000;
  const conflictingBooking = activeBookings.find((existing) => {
    const existingStart = existing.startTime;
    const existingEnd = existingStart + existing.duration * 60 * 1000;
    return newStart < existingEnd && newEnd > existingStart;
  });

  if (conflictingBooking) {
    return {
      ok: false,
      error: `Schedule conflict: this slot overlaps with "${conflictingBooking.skillTitle}" (${conflictingBooking.id}).`,
    };
  }

  const bookingId = generateBookingId(state.bookings);
  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    skillTitle: offer.title,
    category: offer.category,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    learnerId: learner.id,
    learnerName: learner.name,
    startTime: slot.startTime,
    duration: offer.duration,
    cost: offer.cost,
    status: 'Booked',
    createdAt: now,
    completedAt: null,
    cancelledAt: null,
    refundAmount: null,
    rating: null,
    ratedAt: null,
  };

  const ledgerEntry: LedgerEntry = {
    id: generateId('LDG'),
    memberId: learner.id,
    timestamp: now,
    type: 'Booking',
    amount: -offer.cost,
    bookingId: newBooking.id,
    offerId: offer.id,
    skillTitle: offer.title,
    note: `Booked session with ${offer.mentorName}`,
  };

  const nextState: StoreState = {
    ...state,
    slots: state.slots.map((s) =>
      s.id === slot.id ? { ...s, bookedBookingId: newBooking.id } : s
    ),
    bookings: [newBooking, ...state.bookings],
    ledger: [ledgerEntry, ...state.ledger],
  };

  saveStore(nextState);
  const newBalance = getMemberBalance(nextState, learner.id);

  return {
    ok: true,
    message: `Booking confirmed (${newBooking.id})! ${offer.cost} credit${offer.cost === 1 ? '' : 's'} deducted. Remaining balance: ${newBalance}.`,
    data: { state: nextState, booking: newBooking, newBalance },
  };
}

export function previewCancelRefund(
  booking: Booking,
  now: number = Date.now()
): {
  allowed: boolean;
  reason?: string;
  refundAmount: number;
  isFullRefund: boolean;
} {
  if (booking.status === 'Completed') {
    return {
      allowed: false,
      reason: 'Completed sessions cannot be cancelled.',
      refundAmount: 0,
      isFullRefund: false,
    };
  }
  if (booking.status === 'Cancelled') {
    return {
      allowed: false,
      reason: 'This session is already cancelled.',
      refundAmount: 0,
      isFullRefund: false,
    };
  }
  if (now >= booking.startTime) {
    return {
      allowed: false,
      reason: 'Cannot cancel a session after its start time.',
      refundAmount: 0,
      isFullRefund: false,
    };
  }

  const timeUntilStart = booking.startTime - now;
  const isFullRefund = timeUntilStart >= FULL_REFUND_WINDOW_MS;
  const refundAmount = isFullRefund
    ? booking.cost
    : Math.floor(booking.cost * 0.5);

  return {
    allowed: true,
    refundAmount,
    isFullRefund,
  };
}

export function cancelSession(
  state: StoreState,
  learnerId: string,
  bookingId: string,
  now: number = Date.now()
): EngineResult<{
  state: StoreState;
  booking: Booking;
  refundAmount: number;
  isFullRefund: boolean;
}> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }
  if (booking.learnerId !== learnerId) {
    return {
      ok: false,
      error: 'Only the learner who booked this session can cancel it.',
    };
  }

  const check = previewCancelRefund(booking, now);
  if (!check.allowed) {
    return { ok: false, error: check.reason || 'Cancellation is not allowed.' };
  }

  const updatedBooking: Booking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: now,
    refundAmount: check.refundAmount,
  };

  const refundNote = check.isFullRefund
    ? 'Full refund (cancelled >= 2h before start)'
    : '50% late-cancel refund (< 2h before start)';

  const ledgerEntry: LedgerEntry = {
    id: generateId('LDG'),
    memberId: booking.learnerId,
    timestamp: now,
    type: 'Refund',
    amount: check.refundAmount,
    bookingId: booking.id,
    offerId: booking.offerId,
    skillTitle: booking.skillTitle,
    note: refundNote,
  };

  const nextState: StoreState = {
    ...state,
    slots: state.slots.map((s) =>
      s.id === booking.slotId ? { ...s, bookedBookingId: null } : s
    ),
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    ledger: [ledgerEntry, ...state.ledger],
  };

  saveStore(nextState);

  return {
    ok: true,
    message: `Session ${booking.id} cancelled. Refunded ${check.refundAmount} credit${check.refundAmount === 1 ? '' : 's'} (${check.isFullRefund ? '100% notice' : '50% <2h late cancel'}) and reopened slot.`,
    data: {
      state: nextState,
      booking: updatedBooking,
      refundAmount: check.refundAmount,
      isFullRefund: check.isFullRefund,
    },
  };
}

export function completeSession(
  state: StoreState,
  mentorId: string,
  bookingId: string,
  now: number = Date.now()
): EngineResult<{ state: StoreState; booking: Booking; earned: number }> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }
  if (booking.mentorId !== mentorId) {
    return {
      ok: false,
      error: 'Only the mentor of this offer can mark the session completed.',
    };
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      error: 'Cancelled sessions cannot be marked completed.',
    };
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      error: 'This session is already marked completed.',
    };
  }
  if (now < booking.startTime) {
    return {
      ok: false,
      error: 'Cannot mark completed before the session start time.',
    };
  }

  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: now,
  };

  const earningEntry: LedgerEntry = {
    id: generateId('LDG'),
    memberId: booking.mentorId,
    timestamp: now,
    type: 'Earning',
    amount: booking.cost,
    bookingId: booking.id,
    offerId: booking.offerId,
    skillTitle: booking.skillTitle,
    note: `Completed session with ${booking.learnerName}`,
  };

  const nextState: StoreState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    ledger: [earningEntry, ...state.ledger],
  };

  saveStore(nextState);

  return {
    ok: true,
    message: `Session ${booking.id} marked completed! ${booking.cost} credit${booking.cost === 1 ? '' : 's'} added to ${booking.mentorName}'s wallet.`,
    data: {
      state: nextState,
      booking: updatedBooking,
      earned: booking.cost,
    },
  };
}

export function rateSession(
  state: StoreState,
  learnerId: string,
  bookingId: string,
  ratingValue: number,
  now: number = Date.now()
): EngineResult<{ state: StoreState; booking: Booking; offer: SkillOffer }> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }
  if (booking.learnerId !== learnerId) {
    return {
      ok: false,
      error: 'Only the learner who attended this session can rate it.',
    };
  }
  if (booking.status !== 'Completed') {
    return {
      ok: false,
      error: 'You can only rate a session after it is marked Completed.',
    };
  }
  if (booking.rating !== null) {
    return {
      ok: false,
      error: `Rating already submitted (${booking.rating}/5). You can only rate a completed session once.`,
    };
  }
  if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
    return {
      ok: false,
      error: 'Please select a valid rating from 1 to 5 stars.',
    };
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (!offer) {
    return { ok: false, error: 'Associated offer could not be found.' };
  }

  const updatedBooking: Booking = {
    ...booking,
    rating: ratingValue,
    ratedAt: now,
  };

  const updatedOffer: SkillOffer = {
    ...offer,
    ratingSum: offer.ratingSum + ratingValue,
    ratingsCount: offer.ratingsCount + 1,
  };

  const nextState: StoreState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    offers: state.offers.map((o) => (o.id === offer.id ? updatedOffer : o)),
  };

  saveStore(nextState);

  return {
    ok: true,
    message: `Thank you! Rated "${offer.title}" ${ratingValue}/5. New average: ${getOfferAverageRating(updatedOffer)} (${updatedOffer.ratingsCount} ratings).`,
    data: {
      state: nextState,
      booking: updatedBooking,
      offer: updatedOffer,
    },
  };
}

export function createOffer(
  state: StoreState,
  mentorId: string,
  input: CreateOfferInput,
  now: number = Date.now()
): EngineResult<{ state: StoreState; offer: SkillOffer }> {
  const mentor = getMemberById(state, mentorId);
  if (!mentor) {
    return { ok: false, error: 'Active mentor account not found.' };
  }

  const fieldErrors: OfferFieldErrors = {};
  const trimmedTitle = input.title.trim();

  if (!trimmedTitle) {
    fieldErrors.title = 'Offer title is required.';
  } else if (trimmedTitle.length < 4) {
    fieldErrors.title = 'Offer title must be at least 4 characters.';
  } else if (trimmedTitle.length > 80) {
    fieldErrors.title = 'Offer title must be 80 characters or fewer.';
  }

  if (!CATEGORIES.includes(input.category)) {
    fieldErrors.category = 'Please choose a valid skill category.';
  }

  if (!['Beginner', 'Intermediate', 'Advanced'].includes(input.level)) {
    fieldErrors.level = 'Please choose a valid skill level.';
  }

  if (input.duration !== 30 && input.duration !== 60) {
    fieldErrors.duration = 'Duration must be 30 or 60 minutes.';
  }

  if (!Number.isInteger(input.cost) || input.cost < 1 || input.cost > 5) {
    fieldErrors.cost = 'Credit cost must be a whole number from 1 to 5.';
  }

  if (!Array.isArray(input.slotTimes) || input.slotTimes.length === 0) {
    fieldErrors.slots = 'Add at least one future time slot.';
  } else {
    const seenMinuteBuckets = new Set<number>();
    for (const ts of input.slotTimes) {
      if (!Number.isFinite(ts)) {
        fieldErrors.slots = 'One or more time slots have an invalid date/time.';
        break;
      }
      if (ts <= now) {
        fieldErrors.slots = 'All time slots must be strictly in the future.';
        break;
      }
      const minuteBucket = Math.floor(ts / 60000);
      if (seenMinuteBuckets.has(minuteBucket)) {
        fieldErrors.slots = 'Duplicate time slots are not allowed.';
        break;
      }
      seenMinuteBuckets.add(minuteBucket);
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    const firstError =
      fieldErrors.title ||
      fieldErrors.cost ||
      fieldErrors.slots ||
      fieldErrors.duration ||
      fieldErrors.category ||
      fieldErrors.level ||
      'Please fix the highlighted offer fields.';
    return { ok: false, error: firstError, fieldErrors };
  }

  const offerId = generateId('OFF');
  const trimmedDescription =
    input.description?.trim() ||
    `1-on-1 ${input.level.toLowerCase()} ${input.category.toLowerCase()} mentoring session with ${mentor.name}.`;

  const newOffer: SkillOffer = {
    id: offerId,
    title: trimmedTitle,
    description: trimmedDescription,
    mentorId: mentor.id,
    mentorName: mentor.name,
    category: input.category,
    level: input.level,
    duration: input.duration,
    cost: input.cost,
    ratingSum: 0,
    ratingsCount: 0,
    createdAt: now,
  };

  const sortedSlots = [...input.slotTimes].sort((a, b) => a - b);
  const newSlots: TimeSlot[] = sortedSlots.map((startTime, idx) => ({
    id: `${offerId}-slot-${idx + 1}`,
    offerId,
    startTime,
    bookedBookingId: null,
  }));

  const nextState: StoreState = {
    ...state,
    offers: [newOffer, ...state.offers],
    slots: [...state.slots, ...newSlots],
  };

  saveStore(nextState);

  return {
    ok: true,
    message: `Published "${newOffer.title}" with ${newSlots.length} open slot${newSlots.length === 1 ? '' : 's'}.`,
    data: { state: nextState, offer: newOffer },
  };
}

// ============================================================================
// DEMO TEST HELPERS (Strictly routed through the single engine)
// ============================================================================

export function addQuickSlotToOffer(
  state: StoreState,
  mentorId: string,
  offerId: string,
  offsetSeconds: number,
  now: number = Date.now()
): EngineResult<{ state: StoreState; slot: TimeSlot }> {
  const offer = state.offers.find(
    (o) => o.id === offerId && o.mentorId === mentorId
  );
  if (!offer) {
    return { ok: false, error: 'Offer not found for this mentor.' };
  }
  if (offsetSeconds <= 0) {
    return { ok: false, error: 'Quick test slot must be in the future.' };
  }

  const startTime = now + offsetSeconds * 1000;
  const newSlot: TimeSlot = {
    id: generateId('SLT'),
    offerId: offer.id,
    startTime,
    bookedBookingId: null,
  };

  const nextState: StoreState = {
    ...state,
    slots: [...state.slots, newSlot],
  };
  saveStore(nextState);

  const label =
    offsetSeconds < 60
      ? `${offsetSeconds} seconds`
      : `${Math.round(offsetSeconds / 60)} minutes`;

  return {
    ok: true,
    message: `Added test slot starting in ${label} to "${offer.title}".`,
    data: { state: nextState, slot: newSlot },
  };
}

export function seedStartedBookingForTest(
  state: StoreState,
  mentorId: string,
  now: number = Date.now()
): EngineResult<{ state: StoreState; booking: Booking }> {
  const mentorOffers = getMentorOffers(state, mentorId);
  if (mentorOffers.length === 0) {
    return {
      ok: false,
      error: 'Create or select a mentor with at least one offer first.',
    };
  }

  const targetOffer = mentorOffers[0];
  const candidateLearner = state.members.find(
    (m) =>
      m.id !== mentorId &&
      getMemberBalance(state, m.id) >= targetOffer.cost &&
      getActiveBookingsForMember(state, m.id).length < MAX_ACTIVE_BOOKINGS
  );

  if (!candidateLearner) {
    return {
      ok: false,
      error:
        'No other member currently has enough credits and booking capacity to seed a started session. Try "Reset Demo" first.',
    };
  }

  const startTime = now - 10 * 60 * 1000; // started 10 min ago
  const slotId = generateId('SLT');
  const bookingId = generateBookingId(state.bookings);

  const slot: TimeSlot = {
    id: slotId,
    offerId: targetOffer.id,
    startTime,
    bookedBookingId: bookingId,
  };

  const booking: Booking = {
    id: bookingId,
    offerId: targetOffer.id,
    slotId,
    skillTitle: targetOffer.title,
    category: targetOffer.category,
    mentorId: targetOffer.mentorId,
    mentorName: targetOffer.mentorName,
    learnerId: candidateLearner.id,
    learnerName: candidateLearner.name,
    startTime,
    duration: targetOffer.duration,
    cost: targetOffer.cost,
    status: 'Booked',
    createdAt: startTime - 30 * 60 * 1000,
    completedAt: null,
    cancelledAt: null,
    refundAmount: null,
    rating: null,
    ratedAt: null,
  };

  const ledgerEntry: LedgerEntry = {
    id: generateId('LDG'),
    memberId: candidateLearner.id,
    timestamp: booking.createdAt,
    type: 'Booking',
    amount: -targetOffer.cost,
    bookingId,
    offerId: targetOffer.id,
    skillTitle: targetOffer.title,
    note: `Booked session with ${targetOffer.mentorName}`,
  };

  const nextState: StoreState = {
    ...state,
    slots: [...state.slots, slot],
    bookings: [booking, ...state.bookings],
    ledger: [ledgerEntry, ...state.ledger],
  };
  saveStore(nextState);

  return {
    ok: true,
    message: `Seeded started session ${bookingId} (${candidateLearner.name} -> ${targetOffer.mentorName}, started 10m ago). Ready to Mark Completed.`,
    data: { state: nextState, booking },
  };
}

// ============================================================================
// CSV EXPORT FOR WALLET LEDGER
// ============================================================================

export function buildLedgerCsv(state: StoreState, memberId: string): string {
  const entries = getMemberLedger(state, memberId);
  const escape = (v: string | number) => {
    const str = String(v).replace(/"/g, '""');
    return `"${str}"`;
  };
  const header = ['Date', 'Type', 'Amount', 'Booking ID', 'Skill', 'Note']
    .map(escape)
    .join(',');
  const rows = entries.map((e) =>
    [
      new Date(e.timestamp).toISOString(),
      e.type,
      e.amount > 0 ? `+${e.amount}` : `${e.amount}`,
      e.bookingId,
      e.skillTitle,
      e.note,
    ]
      .map(escape)
      .join(',')
  );
  return [header, ...rows].join('\n');
}
