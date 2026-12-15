import { useMemo, useState } from 'react';
import {
  Ban,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  Star,
  Unlock,
  XCircle,
} from 'lucide-react';
import { previewCancelRefund } from '../domain/skillSwapEngine';
import type { Booking, Member } from '../domain/types';
import { formatRelativeTime, formatTimeOnly } from '../utils/formatters';
import { MemberAvatar } from './MemberAvatar';

interface SessionsCalendarProps {
  learnerBookings: Booking[];
  mentorBookings: Booking[];
  blockedDates: string[];
  activeMember: Member;
  now: number;
  onCancelSession: (bookingId: string) => void;
  onRateSession: (bookingId: string, rating: number) => void;
  onCompleteSession: (bookingId: string) => void;
  onToggleBlockDate: (dayKey: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function SessionsCalendar({
  learnerBookings,
  mentorBookings,
  blockedDates,
  activeMember,
  now,
  onCancelSession,
  onRateSession,
  onCompleteSession,
  onToggleBlockDate,
}: SessionsCalendarProps) {
  const today = useMemo(() => new Date(now), [Math.floor(now / 60000)]); // eslint-disable-line react-hooks/exhaustive-deps
  const [viewYear, setViewYear] = useState<number>(() => today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => today.getMonth());
  const [selectedDayKey, setSelectedDayKey] = useState<string>(() =>
    getDayKey(today)
  );
  const [includeMentoring, setIncludeMentoring] = useState<boolean>(true);
  const [hoverRating, setHoverRating] = useState<Record<string, number>>({});

  type CalendarEntry = Booking & { role: 'learner' | 'mentor' };

  const blockedSet = useMemo(() => new Set(blockedDates), [blockedDates]);

  const combinedEntries = useMemo<CalendarEntry[]>(() => {
    const asLearner: CalendarEntry[] = learnerBookings.map((b) => ({
      ...b,
      role: 'learner',
    }));
    if (!includeMentoring) {
      return asLearner.sort((a, b) => a.startTime - b.startTime);
    }
    const asMentor: CalendarEntry[] = mentorBookings.map((b) => ({
      ...b,
      role: 'mentor',
    }));
    return [...asLearner, ...asMentor].sort(
      (a, b) => a.startTime - b.startTime
    );
  }, [learnerBookings, mentorBookings, includeMentoring]);

  const entriesByDay = useMemo(() => {
    const map = new Map<string, CalendarEntry[]>();
    combinedEntries.forEach((entry) => {
      const key = getDayKey(new Date(entry.startTime));
      const existing = map.get(key) ?? [];
      existing.push(entry);
      map.set(key, existing);
    });
    return map;
  }, [combinedEntries]);

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const cells: {
      date: Date;
      dayKey: string;
      inCurrentMonth: boolean;
    }[] = [];

    for (let i = 0; i < totalCells; i++) {
      const date = new Date(viewYear, viewMonth, 1 - startOffset + i);
      cells.push({
        date,
        dayKey: getDayKey(date),
        inCurrentMonth: date.getMonth() === viewMonth,
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthLabel = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(viewYear, viewMonth, 1));

  const selectedDateLabel = useMemo(() => {
    const [y, m, d] = selectedDayKey.split('-').map(Number);
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(y, m - 1, d));
  }, [selectedDayKey]);

  const selectedEntries = entriesByDay.get(selectedDayKey) ?? [];
  const isSelectedDayBlocked = blockedSet.has(selectedDayKey);
  const todayKey = getDayKey(today);

  const goToPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    const nowDate = new Date();
    setViewYear(nowDate.getFullYear());
    setViewMonth(nowDate.getMonth());
    setSelectedDayKey(getDayKey(nowDate));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Monthly Calendar Grid (8 cols) */}
      <section
        aria-label="Monthly sessions calendar"
        style={{ boxShadow: 'var(--shadow-card)' }}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 lg:col-span-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarIcon
              className="h-5 w-5 text-[var(--accent-fg)]"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
              {monthLabel}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-sub)] cursor-pointer select-none mr-2">
              <input
                type="checkbox"
                checked={includeMentoring}
                onChange={(e) => setIncludeMentoring(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--border-control)] accent-[var(--accent-bg)] cursor-pointer"
              />
              <span>Include mentoring sessions</span>
            </label>

            <button
              type="button"
              onClick={goToToday}
              className="min-h-8 rounded-md border border-[var(--border-control)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-sub)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-main)] cursor-pointer"
            >
              Today
            </button>

            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={goToPrevMonth}
                aria-label="Previous month"
                className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-sub)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goToNextMonth}
                aria-label="Next month"
                className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-sub)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="mt-4 grid grid-cols-7 border-b border-[var(--border-hairline)] pb-2 text-center text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
          {WEEKDAYS.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* Calendar Grid Cells */}
        <div className="mt-2 grid grid-cols-7 gap-1.5">
          {calendarDays.map(({ date, dayKey, inCurrentMonth }) => {
            const dayEntries = entriesByDay.get(dayKey) ?? [];
            const isToday = dayKey === todayKey;
            const isSelected = dayKey === selectedDayKey;
            const isDayBlocked = blockedSet.has(dayKey);
            const hasActiveBooked = dayEntries.some((e) => e.status === 'Booked');

            return (
              <button
                key={dayKey}
                type="button"
                onClick={() => setSelectedDayKey(dayKey)}
                aria-pressed={isSelected}
                aria-label={`${date.toDateString()}${isDayBlocked ? ', Blocked date' : ''}, ${dayEntries.length} session${dayEntries.length === 1 ? '' : 's'}`}
                className={`group flex min-h-[78px] sm:min-h-[88px] flex-col items-stretch justify-between rounded-lg border p-1.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--accent-fg)] bg-[var(--accent-soft-bg)]'
                    : isDayBlocked
                    ? 'border-red-300 bg-red-50/60 dark:border-red-900/70 dark:bg-red-950/35'
                    : isToday
                    ? 'border-[var(--border-control)] bg-[var(--bg-muted)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-control)] hover:bg-[var(--bg-hover)]'
                } ${!inCurrentMonth ? 'opacity-45' : ''}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono tabular-nums text-xs font-semibold ${
                      isToday
                        ? 'bg-[var(--accent-bg)] text-white'
                        : isSelected
                        ? 'text-[var(--accent-fg)]'
                        : 'text-[var(--text-main)]'
                    }`}
                  >
                    {date.getDate()}
                  </span>

                  {isDayBlocked ? (
                    <span
                      title="Date blocked"
                      className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-red-700 dark:text-red-400"
                    >
                      <Ban className="h-3 w-3" aria-hidden="true" />
                    </span>
                  ) : hasActiveBooked ? (
                    <span
                      title="Booked time slot"
                      className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[var(--accent-fg)]"
                    >
                      <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                    </span>
                  ) : null}
                </div>

                <div className="mt-1 space-y-1">
                  {isDayBlocked && (
                    <div className="truncate rounded bg-red-100/90 px-1 py-0.5 text-[10px] font-semibold text-red-800 dark:bg-red-950/80 dark:text-red-300">
                      Blocked
                    </div>
                  )}
                  {dayEntries.slice(0, isDayBlocked ? 1 : 2).map((entry) => (
                    <div
                      key={`${entry.id}-${entry.role}`}
                      className={`truncate rounded px-1 py-0.5 text-[10px] font-medium leading-tight ${
                        entry.status === 'Booked'
                          ? 'bg-[var(--accent-soft-bg)] text-[var(--accent-fg)]'
                          : entry.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                          : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                      }`}
                    >
                      <span className="font-mono tabular-nums">
                        {formatTimeOnly(entry.startTime)}
                      </span>{' '}
                      <span className="hidden sm:inline">
                        {entry.status === 'Booked' ? `Busy · ${entry.skillTitle}` : entry.skillTitle}
                      </span>
                    </div>
                  ))}
                  {dayEntries.length > (isDayBlocked ? 1 : 2) && (
                    <p className="px-1 font-mono tabular-nums text-[10px] text-[var(--text-muted)]">
                      +{dayEntries.length - (isDayBlocked ? 1 : 2)} more
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Compact Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-[var(--accent-fg)]" aria-hidden="true" />
            <span>Booked (Slot Blocked)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Ban className="h-3.5 w-3.5 text-red-600 dark:text-red-400" aria-hidden="true" />
            <span>Blocked Date</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>Completed</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <XCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" aria-hidden="true" />
            <span>Cancelled</span>
          </span>
        </div>
      </section>

      {/* Selected Day Schedule Panel (4 cols) */}
      <aside
        aria-label="Selected day sessions"
        style={{ boxShadow: 'var(--shadow-card)' }}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--accent-fg)]">
              Day Schedule
            </p>
            <h3 className="mt-0.5 font-display text-base font-bold text-[var(--text-main)]">
              {selectedDateLabel}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onToggleBlockDate(selectedDayKey)}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSelectedDayBlocked
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300'
            }`}
          >
            {isSelectedDayBlocked ? (
              <>
                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unblock Date</span>
              </>
            ) : (
              <>
                <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Block Date</span>
              </>
            )}
          </button>
        </div>

        {isSelectedDayBlocked && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2.5 text-xs text-red-900 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-200">
            <Ban className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              <strong>Calendar Blocked:</strong> New bookings on{' '}
              <span className="font-mono">{selectedDayKey}</span> are blocked for{' '}
              {activeMember.name} (as learner and mentor).
            </span>
          </div>
        )}

        {selectedEntries.length === 0 ? (
          <div className="mt-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-muted)] p-6 text-center">
            <p className="text-sm font-semibold text-[var(--text-main)]">
              No sessions on this date
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Click any date with sessions, or use Block Date above to mark yourself unavailable on {selectedDayKey}.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {selectedEntries.map((entry) => {
              const isLearner = entry.role === 'learner';
              const counterpartId = isLearner ? entry.mentorId : entry.learnerId;
              const counterpartName = isLearner
                ? entry.mentorName
                : entry.learnerName;
              const cancelCheck = previewCancelRefund(entry, now);
              const canMentorComplete =
                !isLearner && entry.status === 'Booked' && now >= entry.startTime;
              const activeHover = hoverRating[entry.id] ?? 0;
              const endTime = entry.startTime + entry.duration * 60 * 1000;

              return (
                <div
                  key={`${entry.id}-${entry.role}`}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-muted)] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <MemberAvatar
                        memberId={counterpartId}
                        name={counterpartName}
                        size="sm"
                      />
                      <div>
                        <p className="font-mono tabular-nums text-xs font-semibold text-[var(--text-main)]">
                          {formatTimeOnly(entry.startTime)} –{' '}
                          {formatTimeOnly(endTime)}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {isLearner
                            ? `Learning from ${entry.mentorName}`
                            : `Mentoring ${entry.learnerName}`}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-bold uppercase ${
                        entry.status === 'Booked'
                          ? 'text-[var(--accent-fg)]'
                          : entry.status === 'Completed'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {entry.status}
                    </span>
                  </div>

                  <p className="mt-2 font-display text-sm font-semibold text-[var(--text-main)]">
                    {entry.skillTitle}
                  </p>
                  <p className="mt-0.5 font-mono tabular-nums text-[11px] text-[var(--text-muted)]">
                    {entry.id} · {entry.cost} cr ·{' '}
                    {formatRelativeTime(entry.startTime, now)}
                  </p>

                  {entry.status === 'Booked' && (
                    <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-fg)]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      <span>Time slot blocked from overlapping bookings</span>
                    </p>
                  )}

                  {/* Quick Inline Action */}
                  {isLearner && entry.status === 'Booked' && (
                    <div className="mt-3 border-t border-[var(--border-hairline)] pt-2.5">
                      <button
                        type="button"
                        onClick={() => onCancelSession(entry.id)}
                        className={`min-h-8 w-full rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          cancelCheck.allowed
                            ? 'border-red-300 bg-[var(--bg-surface)] text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-400'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                        }`}
                      >
                        {cancelCheck.allowed
                          ? `Cancel (Refund ${cancelCheck.refundAmount} cr)`
                          : 'Cancel Session'}
                      </button>
                    </div>
                  )}

                  {isLearner && entry.status === 'Completed' && (
                    <div className="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5">
                      <span className="text-[11px] text-[var(--text-sub)]">
                        {entry.rating !== null
                          ? `Rated ${entry.rating}/5`
                          : 'Rate session:'}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const display =
                            entry.rating !== null ? entry.rating : activeHover;
                          return (
                            <button
                              key={star}
                              type="button"
                              onMouseEnter={() => {
                                if (entry.rating === null) {
                                  setHoverRating((p) => ({
                                    ...p,
                                    [entry.id]: star,
                                  }));
                                }
                              }}
                              onMouseLeave={() => {
                                if (entry.rating === null) {
                                  setHoverRating((p) => ({
                                    ...p,
                                    [entry.id]: 0,
                                  }));
                                }
                              }}
                              onClick={() => onRateSession(entry.id, star)}
                              aria-label={`Rate ${star} stars`}
                              className="p-0.5 cursor-pointer"
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  star <= display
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

                  {!isLearner && entry.status === 'Booked' && (
                    <div className="mt-3 border-t border-[var(--border-hairline)] pt-2.5">
                      <button
                        type="button"
                        onClick={() => onCompleteSession(entry.id)}
                        className={`min-h-8 w-full rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          canMentorComplete
                            ? 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600'
                            : 'border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                        }`}
                      >
                        {canMentorComplete
                          ? `Mark Completed (+${entry.cost} cr)`
                          : `Starts ${formatRelativeTime(entry.startTime, now)}`}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-4 text-[11px] text-[var(--text-muted)]">
          Showing schedule for {activeMember.name}
        </p>
      </aside>
    </div>
  );
}
