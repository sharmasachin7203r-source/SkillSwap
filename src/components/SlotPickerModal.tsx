import { useEffect, useState } from 'react';
import { AlertCircle, Calendar, Clock, Star, X } from 'lucide-react';
import {
  getOfferAverageRating,
  isDateBlockedForMember,
  MAX_ACTIVE_BOOKINGS,
} from '../domain/skillSwapEngine';
import type { Member, SkillOffer, StoreState, TimeSlot } from '../domain/types';
import { MemberAvatar } from './MemberAvatar';
import { formatDateTime, formatRelativeTime } from '../utils/formatters';

interface SlotPickerModalProps {
  state: StoreState;
  offer: SkillOffer | null;
  slots: TimeSlot[];
  activeMember: Member;
  balance: number;
  activeBookingsCount: number;
  now: number;
  onClose: () => void;
  onConfirmBooking: (offerId: string, slotId: string) => string | null;
}

export function SlotPickerModal({
  state,
  offer,
  slots,
  activeMember,
  balance,
  activeBookingsCount,
  now,
  onClose,
  onConfirmBooking,
}: SlotPickerModalProps) {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [inlineError, setInlineError] = useState<string | null>(null);

  useEffect(() => {
    if (!offer) return;
    const firstOpen = slots.find(
      (s) =>
        s.bookedBookingId === null &&
        s.startTime > now &&
        !isDateBlockedForMember(state, offer.mentorId, s.startTime) &&
        !isDateBlockedForMember(state, activeMember.id, s.startTime)
    );
    setSelectedSlotId(firstOpen ? firstOpen.id : slots[0]?.id ?? null);
    setInlineError(null);
  }, [offer?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!offer) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [offer, onClose]);

  if (!offer) return null;

  const avgRating = getOfferAverageRating(offer);
  const isOwnOffer = offer.mentorId === activeMember.id;
  const twoHoursMs = 2 * 60 * 60 * 1000;

  const handleBookClick = () => {
    if (!selectedSlotId) {
      setInlineError('Please choose a time slot first.');
      return;
    }
    const err = onConfirmBooking(offer.id, selectedSlotId);
    if (err) {
      setInlineError(err);
    } else {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="slot-modal-title"
        className="w-full max-w-lg rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {offer.category} · {offer.level} · {offer.duration} min
            </p>
            <h2
              id="slot-modal-title"
              className="mt-1 font-display text-xl font-bold text-[var(--text-main)]"
            >
              {offer.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close slot picker"
            className="min-h-10 min-w-10 rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-[var(--accent-fg)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-[var(--text-sub)]">
          {offer.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[var(--border-hairline)] py-3 text-sm">
          <div className="flex items-center gap-2">
            <MemberAvatar
              memberId={offer.mentorId}
              name={offer.mentorName}
              size="xs"
            />
            <span className="text-[var(--text-muted)]">Mentor: </span>
            <span className="font-semibold text-[var(--text-main)]">
              {offer.mentorName}
            </span>
          </div>
          <span aria-hidden="true" className="text-[var(--border-control)]">
            ·
          </span>
          <div className="inline-flex items-center gap-1">
            <Star
              className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
              aria-hidden="true"
            />
            <span className="font-mono tabular-nums font-medium text-[var(--text-main)]">
              {offer.ratingsCount > 0 ? avgRating.toFixed(1) : 'New'}
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              ({offer.ratingsCount})
            </span>
          </div>
          <span aria-hidden="true" className="text-[var(--border-control)]">
            ·
          </span>
          <div className="font-mono tabular-nums font-semibold text-[var(--accent-fg)]">
            {offer.cost} credit{offer.cost === 1 ? '' : 's'}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>
            Booking as <strong className="text-[var(--text-main)]">{activeMember.name}</strong> (Balance:{' '}
            <span className="font-mono tabular-nums font-semibold text-[var(--text-main)]">
              {balance} cr
            </span>
            )
          </span>
          <span className="font-mono tabular-nums">
            Active bookings: {activeBookingsCount}/{MAX_ACTIVE_BOOKINGS}
          </span>
        </div>

        {isOwnOffer && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>You are the mentor for this offer and cannot book it.</span>
          </div>
        )}

        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Select a time slot (1 learner per slot)
          </p>

          {slots.length === 0 ? (
            <p className="mt-3 rounded-lg border border-[var(--border-hairline)] p-4 text-center text-sm text-[var(--text-muted)]">
              No time slots listed for this offer.
            </p>
          ) : (
            <div className="mt-2.5 max-h-64 space-y-2 overflow-y-auto pr-1">
              {slots.map((slot) => {
                const isTaken = slot.bookedBookingId !== null;
                const isPast = slot.startTime <= now;
                const isMentorBlocked = isDateBlockedForMember(
                  state,
                  offer.mentorId,
                  slot.startTime
                );
                const isLearnerBlocked = isDateBlockedForMember(
                  state,
                  activeMember.id,
                  slot.startTime
                );
                const isCalBlocked = isMentorBlocked || isLearnerBlocked;
                const isOpen = !isTaken && !isPast && !isCalBlocked;
                const isSelected = selectedSlotId === slot.id;
                const isLateWindow =
                  isOpen && slot.startTime - now < twoHoursMs;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => {
                      setSelectedSlotId(slot.id);
                      setInlineError(null);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--accent-fg)] cursor-pointer ${
                      isSelected
                        ? 'border-[var(--accent-fg)] bg-[var(--accent-soft-bg)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-control)]'
                    } ${!isOpen ? 'opacity-70' : ''}`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-main)]">
                        <Calendar
                          className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                          aria-hidden="true"
                        />
                        <span>{formatDateTime(slot.startTime)}</span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 pl-6 text-xs text-[var(--text-muted)]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span className="font-mono tabular-nums">
                          {formatRelativeTime(slot.startTime, now)}
                        </span>
                        {isLateWindow && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 dark:text-amber-400">
                              &lt;2h notice (50% cancel refund)
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <span
                      className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                        isTaken || isCalBlocked
                          ? 'text-red-700 dark:text-red-400'
                          : isPast
                          ? 'text-[var(--text-muted)]'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {isTaken
                        ? 'Taken'
                        : isCalBlocked
                        ? 'Blocked'
                        : isPast
                        ? 'Past'
                        : 'Open'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {inlineError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2.5 text-sm text-red-900 dark:border-red-800 dark:bg-red-950/70 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{inlineError}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-lg border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-sub)] transition-colors hover:bg-[var(--bg-muted)] focus-visible:outline-2 focus-visible:outline-[var(--accent-fg)] cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleBookClick}
            disabled={isOwnOffer || slots.length === 0}
            className="min-h-10 rounded-lg bg-[var(--accent-bg)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-fg)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            Confirm Booking ({offer.cost} cr)
          </button>
        </div>
      </div>
    </div>
  );
}
