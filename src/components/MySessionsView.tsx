import { useMemo, useState } from 'react';
import { CalendarDays, Clock, List, Star } from 'lucide-react';
import {
  getActiveBookingsForMember,
  getBlockedDatesForMember,
  getMemberBookings,
  getMentorBookings,
  MAX_ACTIVE_BOOKINGS,
  previewCancelRefund,
} from '../domain/skillSwapEngine';
import type { BookingStatus, Member, StoreState } from '../domain/types';
import { formatDateTime, formatRelativeTime } from '../utils/formatters';
import { MemberAvatar } from './MemberAvatar';
import { SessionsCalendar } from './SessionsCalendar';

interface MySessionsViewProps {
  state: StoreState;
  activeMember: Member;
  now: number;
  onCancelSession: (bookingId: string) => void;
  onRateSession: (bookingId: string, rating: number) => void;
  onCompleteSession: (bookingId: string) => void;
  onToggleBlockDate: (dayKey: string) => void;
  onGoToMarketplace: () => void;
}

export function MySessionsView({
  state,
  activeMember,
  now,
  onCancelSession,
  onRateSession,
  onCompleteSession,
  onToggleBlockDate,
  onGoToMarketplace,
}: MySessionsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [layoutMode, setLayoutMode] = useState<'list' | 'calendar'>('list');
  const [hoverRating, setHoverRating] = useState<Record<string, number>>({});

  const allBookings = useMemo(
    () => getMemberBookings(state, activeMember.id),
    [state, activeMember.id]
  );

  const allMentorBookings = useMemo(
    () => getMentorBookings(state, activeMember.id),
    [state, activeMember.id]
  );

  const activeCount = useMemo(
    () => getActiveBookingsForMember(state, activeMember.id).length,
    [state, activeMember.id]
  );

  const nextUpcomingBooking = useMemo(
    () =>
      allBookings.find((b) => b.status === 'Booked' && b.startTime > now) ??
      null,
    [allBookings, now]
  );

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'All') return allBookings;
    return allBookings.filter((b) => b.status === statusFilter);
  }, [allBookings, statusFilter]);

  const filteredMentorBookings = useMemo(() => {
    if (statusFilter === 'All') return allMentorBookings;
    return allMentorBookings.filter((b) => b.status === statusFilter);
  }, [allMentorBookings, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <MemberAvatar
            memberId={activeMember.id}
            name={activeMember.name}
            size="lg"
          />
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--text-main)]">
              My Sessions
            </h1>
            <p className="mt-0.5 text-sm text-[var(--text-sub)]">
              Booked, completed, and cancelled sessions for{' '}
              <span className="font-semibold text-[var(--text-main)]">
                {activeMember.name}
              </span>{' '}
              ·{' '}
              <span className="font-mono tabular-nums font-medium">
                {activeCount}/{MAX_ACTIVE_BOOKINGS} active slots used
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-muted)] p-1">
            {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {status}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-muted)] p-1">
            <button
              type="button"
              onClick={() => setLayoutMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                layoutMode === 'list'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('calendar')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                layoutMode === 'calendar'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Calendar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Next Upcoming Session Spotlight */}
      {nextUpcomingBooking && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-5 py-4">
          <div className="flex items-center gap-3">
            <MemberAvatar
              memberId={nextUpcomingBooking.mentorId}
              name={nextUpcomingBooking.mentorName}
              size="md"
            />
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-fg)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Next Up · {formatRelativeTime(nextUpcomingBooking.startTime, now)}
                </span>
              </p>
              <p className="mt-0.5 font-display text-base font-bold text-[var(--text-main)]">
                {nextUpcomingBooking.skillTitle} with {nextUpcomingBooking.mentorName}
              </p>
            </div>
          </div>
          <div className="text-right font-mono tabular-nums text-xs text-[var(--text-sub)]">
            <p className="font-semibold text-[var(--text-main)]">
              {formatDateTime(nextUpcomingBooking.startTime)}
            </p>
            <p className="mt-0.5">{nextUpcomingBooking.id}</p>
          </div>
        </section>
      )}

      {layoutMode === 'calendar' ? (
        <SessionsCalendar
          learnerBookings={filteredBookings}
          mentorBookings={filteredMentorBookings}
          blockedDates={getBlockedDatesForMember(state, activeMember.id)}
          activeMember={activeMember}
          now={now}
          onCancelSession={onCancelSession}
          onRateSession={onRateSession}
          onCompleteSession={onCompleteSession}
          onToggleBlockDate={onToggleBlockDate}
        />
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--text-main)]">
            {allBookings.length === 0
              ? `No booked sessions yet for ${activeMember.name}`
              : `No ${statusFilter.toLowerCase()} sessions`}
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {allBookings.length === 0
              ? 'Visit the Skill Marketplace to reserve a 1-on-1 slot with a peer mentor, or open Calendar view to see your full schedule.'
              : 'Switch the status filter above to see your other sessions.'}
          </p>
          {allBookings.length === 0 && (
            <button
              type="button"
              onClick={onGoToMarketplace}
              className="mt-4 min-h-10 rounded-lg bg-[var(--accent-bg)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              Explore Marketplace
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const cancelCheck = previewCancelRefund(booking, now);
            const activeHover = hoverRating[booking.id] ?? 0;

            return (
              <article
                key={booking.id}
                style={{ boxShadow: 'var(--shadow-card)' }}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <MemberAvatar
                      memberId={booking.mentorId}
                      name={booking.mentorName}
                      size="md"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                        <span className="font-mono tabular-nums font-semibold text-[var(--text-main)]">
                          {booking.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{booking.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>Mentor: {booking.mentorName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {booking.duration} min
                        </span>
                      </div>

                      <h2 className="mt-1 font-display text-lg font-semibold text-[var(--text-main)]">
                        {booking.skillTitle}
                      </h2>

                      <p className="mt-1 text-sm text-[var(--text-sub)]">
                        <span className="font-mono tabular-nums">
                          {formatDateTime(booking.startTime)}
                        </span>{' '}
                        <span className="text-xs text-[var(--text-muted)]">
                          ({formatRelativeTime(booking.startTime, now)})
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`text-xs font-bold uppercase tracking-wide ${
                        booking.status === 'Booked'
                          ? 'text-[var(--accent-fg)]'
                          : booking.status === 'Completed'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {booking.status}
                    </span>
                    <p className="mt-1 font-mono tabular-nums text-base font-bold text-[var(--text-main)]">
                      {booking.cost} credit{booking.cost === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                {/* Actions Row */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
                  {booking.status === 'Booked' && (
                    <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                      <div className="text-xs text-[var(--text-sub)]">
                        {cancelCheck.allowed ? (
                          cancelCheck.isFullRefund ? (
                            <span>
                              Cancellation policy: &ge;2h before start —{' '}
                              <strong className="text-emerald-700 dark:text-emerald-400">
                                100% refund ({cancelCheck.refundAmount} cr)
                              </strong>
                            </span>
                          ) : (
                            <span>
                              Cancellation policy: &lt;2h before start —{' '}
                              <strong className="text-amber-700 dark:text-amber-400">
                                50% late refund ({cancelCheck.refundAmount} cr)
                              </strong>
                            </span>
                          )
                        ) : (
                          <span className="text-[var(--text-muted)]">
                            {cancelCheck.reason} Waiting for mentor to mark completed.
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onCancelSession(booking.id)}
                        className={`min-h-9 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          cancelCheck.allowed
                            ? 'border-red-300 bg-[var(--bg-surface)] text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/40'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-muted)] text-[var(--text-muted)]'
                        }`}
                      >
                        {cancelCheck.allowed
                          ? `Cancel Session (Refund ${cancelCheck.refundAmount} cr)`
                          : 'Cancel Session'}
                      </button>
                    </div>
                  )}

                  {booking.status === 'Cancelled' && (
                    <p className="text-xs text-[var(--text-muted)]">
                      Cancelled{' '}
                      {booking.cancelledAt
                        ? formatDateTime(booking.cancelledAt)
                        : ''}{' '}
                      · Refunded{' '}
                      <span className="font-mono tabular-nums font-semibold text-[var(--text-main)]">
                        {booking.refundAmount ?? 0} cr
                      </span>{' '}
                      · Slot reopened
                    </p>
                  )}

                  {booking.status === 'Completed' && (
                    <div className="flex flex-wrap items-center justify-between gap-4 w-full">
                      <div>
                        {booking.rating !== null ? (
                          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            Rated {booking.rating}/5 stars (locked — ratings can
                            only be submitted once)
                          </p>
                        ) : (
                          <p className="text-xs font-medium text-[var(--text-sub)]">
                            Session completed! Rate {booking.mentorName}&apos;s
                            mentoring (1–5 stars, one-time):
                          </p>
                        )}
                      </div>

                      <div
                        className="flex items-center gap-1"
                        role="group"
                        aria-label={`Rate ${booking.skillTitle}`}
                      >
                        {[1, 2, 3, 4, 5].map((starValue) => {
                          const currentDisplay =
                            booking.rating !== null
                              ? booking.rating
                              : activeHover;
                          const filled = starValue <= currentDisplay;

                          return (
                            <button
                              key={starValue}
                              type="button"
                              onMouseEnter={() => {
                                if (booking.rating === null) {
                                  setHoverRating((prev) => ({
                                    ...prev,
                                    [booking.id]: starValue,
                                  }));
                                }
                              }}
                              onMouseLeave={() => {
                                if (booking.rating === null) {
                                  setHoverRating((prev) => ({
                                    ...prev,
                                    [booking.id]: 0,
                                  }));
                                }
                              }}
                              onClick={() => onRateSession(booking.id, starValue)}
                              aria-label={`Rate ${starValue} out of 5 stars`}
                              className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-md p-1.5 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-[var(--accent-fg)] cursor-pointer"
                            >
                              <Star
                                className={`h-5 w-5 ${
                                  filled
                                    ? 'fill-amber-500 text-amber-500'
                                    : 'text-[var(--border-control)]'
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
