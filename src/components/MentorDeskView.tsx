import { useMemo, useState } from 'react';
import { CalendarPlus, CheckCircle2, Clock, Plus, Trash2, Wrench } from 'lucide-react';
import {
  CATEGORIES,
  getMentorBookings,
  getMentorOffers,
  getOfferAverageRating,
  getOfferSlots,
} from '../domain/skillSwapEngine';
import type {
  CreateOfferInput,
  Member,
  OfferFieldErrors,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  StoreState,
} from '../domain/types';
import {
  formatDateTime,
  formatRelativeTime,
  toLocalDateTimeInputValue,
} from '../utils/formatters';
import { MemberAvatar } from './MemberAvatar';

interface MentorDeskViewProps {
  state: StoreState;
  activeMember: Member;
  now: number;
  onCreateOffer: (input: CreateOfferInput) => OfferFieldErrors | null;
  onCompleteSession: (bookingId: string) => void;
  onAddQuickSlot: (offerId: string, offsetSeconds: number) => void;
  onSeedStartedSession: () => void;
}

export function MentorDeskView({
  state,
  activeMember,
  now,
  onCreateOffer,
  onCompleteSession,
  onAddQuickSlot,
  onSeedStartedSession,
}: MentorDeskViewProps) {
  const mentorOffers = useMemo(
    () => getMentorOffers(state, activeMember.id),
    [state, activeMember.id]
  );

  const mentorBookings = useMemo(
    () => getMentorBookings(state, activeMember.id),
    [state, activeMember.id]
  );

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [cost, setCost] = useState<string>('2');
  const [slotDraftInput, setSlotDraftInput] = useState(() =>
    toLocalDateTimeInputValue(Date.now() + 4 * 60 * 60 * 1000)
  );
  const [slotTimes, setSlotTimes] = useState<number[]>([]);
  const [fieldErrors, setFieldErrors] = useState<OfferFieldErrors>({});
  const [slotInputError, setSlotInputError] = useState<string | null>(null);

  const [helperOfferId, setHelperOfferId] = useState<string>('');
  const effectiveHelperOfferId =
    mentorOffers.find((o) => o.id === helperOfferId)?.id ??
    mentorOffers[0]?.id ??
    '';

  const handleAddSlotFromInput = () => {
    setSlotInputError(null);
    if (!slotDraftInput) {
      setSlotInputError('Pick a date and time first.');
      return;
    }
    const ts = new Date(slotDraftInput).getTime();
    if (!Number.isFinite(ts)) {
      setSlotInputError('Invalid date/time format.');
      return;
    }
    if (ts <= Date.now()) {
      setSlotInputError('Time slot must be in the future.');
      return;
    }
    const bucket = Math.floor(ts / 60000);
    if (slotTimes.some((existing) => Math.floor(existing / 60000) === bucket)) {
      setSlotInputError('That time slot is already added.');
      return;
    }
    setSlotTimes((prev) => [...prev, ts].sort((a, b) => a - b));
    setFieldErrors((prev) => ({ ...prev, slots: undefined }));
  };

  const handleAddPresetSlot = (hoursAhead: number) => {
    setSlotInputError(null);
    const ts =
      Math.round((Date.now() + hoursAhead * 60 * 60 * 1000) / 60000) * 60000;
    const bucket = Math.floor(ts / 60000);
    if (slotTimes.some((existing) => Math.floor(existing / 60000) === bucket)) {
      setSlotInputError('A slot at that exact minute is already in your list.');
      return;
    }
    setSlotTimes((prev) => [...prev, ts].sort((a, b) => a - b));
    setFieldErrors((prev) => ({ ...prev, slots: undefined }));
  };

  const handleRemoveDraftSlot = (ts: number) => {
    setSlotTimes((prev) => prev.filter((item) => item !== ts));
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCost = Number(cost);
    const errs = onCreateOffer({
      title,
      description,
      category,
      level,
      duration,
      cost: Number.isInteger(parsedCost) ? parsedCost : NaN,
      slotTimes,
    });
    if (errs) {
      setFieldErrors(errs);
    } else {
      setTitle('');
      setDescription('');
      setCost('2');
      setSlotTimes([]);
      setFieldErrors({});
      setSlotInputError(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <MemberAvatar
          memberId={activeMember.id}
          name={activeMember.name}
          size="lg"
        />
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-main)]">
            Mentor Desk
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-sub)]">
            Publish skill offers and manage incoming learner bookings for{' '}
            <span className="font-semibold text-[var(--text-main)]">
              {activeMember.name}
            </span>
            . Credits are earned strictly when you mark a started session completed.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left column: Create Offer Form + Demo Test Helper */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
              Create Skill Offer
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              All fields validated. Requires 1–5 credits and at least one future slot.
            </p>

            <form
              noValidate
              onSubmit={handleSubmitOffer}
              className="mt-5 space-y-4"
            >
              <div>
                <label
                  htmlFor="offer-title"
                  className="block text-xs font-semibold text-[var(--text-sub)]"
                >
                  Offer Title *
                </label>
                <input
                  id="offer-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (fieldErrors.title) {
                      setFieldErrors((prev) => ({ ...prev, title: undefined }));
                    }
                  }}
                  placeholder="e.g. TypeScript Generics Workshop"
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-fg)] focus:outline-none"
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
                    {fieldErrors.title}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="offer-description"
                  className="block text-xs font-semibold text-[var(--text-sub)]"
                >
                  Short Description (optional)
                </label>
                <textarea
                  id="offer-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What will the learner walk away with?"
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-fg)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-category"
                    className="block text-xs font-semibold text-[var(--text-sub)]"
                  >
                    Category *
                  </label>
                  <select
                    id="offer-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as SkillCategory)
                    }
                    className="mt-1.5 min-h-10 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent-fg)] focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="offer-level"
                    className="block text-xs font-semibold text-[var(--text-sub)]"
                  >
                    Level *
                  </label>
                  <select
                    id="offer-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as SkillLevel)}
                    className="mt-1.5 min-h-10 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent-fg)] focus:outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="block text-xs font-semibold text-[var(--text-sub)]">
                    Duration *
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-[var(--bg-muted)] p-1">
                    {([30, 60] as const).map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDuration(mins)}
                        className={`min-h-8 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          duration === mins
                            ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                        }`}
                      >
                        {mins} min
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="offer-cost"
                    className="block text-xs font-semibold text-[var(--text-sub)]"
                  >
                    Cost (1–5 credits) *
                  </label>
                  <input
                    id="offer-cost"
                    type="number"
                    min={1}
                    max={5}
                    step={1}
                    value={cost}
                    onChange={(e) => {
                      setCost(e.target.value);
                      if (fieldErrors.cost) {
                        setFieldErrors((prev) => ({ ...prev, cost: undefined }));
                      }
                    }}
                    className="mt-1.5 min-h-10 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] px-3 py-2 font-mono tabular-nums text-sm text-[var(--text-main)] focus:border-[var(--accent-fg)] focus:outline-none"
                  />
                  {fieldErrors.cost && (
                    <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
                      {fieldErrors.cost}
                    </p>
                  )}
                </div>
              </div>

              {/* Time Slots Builder */}
              <div className="border-t border-[var(--border-hairline)] pt-4">
                <label
                  htmlFor="offer-slot-datetime"
                  className="block text-xs font-semibold text-[var(--text-sub)]"
                >
                  Available Time Slots (future only) *
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="offer-slot-datetime"
                    type="datetime-local"
                    value={slotDraftInput}
                    onChange={(e) => {
                      setSlotDraftInput(e.target.value);
                      setSlotInputError(null);
                    }}
                    className="min-h-10 flex-1 rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] px-3 py-2 font-mono text-xs text-[var(--text-main)] focus:border-[var(--accent-fg)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSlotFromInput}
                    className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-muted)] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Slot</span>
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddPresetSlot(1)}
                    className="rounded border border-[var(--border-control)] bg-[var(--bg-muted)] px-2 py-1 text-xs text-[var(--text-sub)] hover:text-[var(--text-main)] cursor-pointer"
                  >
                    +1h from now
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddPresetSlot(5)}
                    className="rounded border border-[var(--border-control)] bg-[var(--bg-muted)] px-2 py-1 text-xs text-[var(--text-sub)] hover:text-[var(--text-main)] cursor-pointer"
                  >
                    +5h from now
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddPresetSlot(24)}
                    className="rounded border border-[var(--border-control)] bg-[var(--bg-muted)] px-2 py-1 text-xs text-[var(--text-sub)] hover:text-[var(--text-main)] cursor-pointer"
                  >
                    +24h from now
                  </button>
                </div>

                {slotInputError && (
                  <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                    {slotInputError}
                  </p>
                )}
                {fieldErrors.slots && (
                  <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                    {fieldErrors.slots}
                  </p>
                )}

                {slotTimes.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {slotTimes.map((ts) => (
                      <li
                        key={ts}
                        className="flex items-center justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs"
                      >
                        <span className="font-mono tabular-nums text-[var(--text-main)]">
                          {formatDateTime(ts)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDraftSlot(ts)}
                          aria-label="Remove slot"
                          className="rounded p-1 text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="submit"
                className="min-h-10 w-full rounded-lg bg-[var(--accent-bg)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-fg)] cursor-pointer"
              >
                Publish Offer
              </button>
            </form>
          </section>

          {/* Live Demo Test Helper */}
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center gap-2">
              <Wrench
                className="h-4 w-4 text-[var(--accent-fg)]"
                aria-hidden="true"
              />
              <h2 className="font-display text-sm font-bold text-[var(--text-main)]">
                Live Demo Test Helpers
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              Quickly create near-immediate slots or a started booking so you can
              demonstrate live session completion and &lt;2h 50% late-cancel refunds.
            </p>

            {mentorOffers.length > 0 && (
              <div className="mt-3 space-y-2.5">
                <div>
                  <label
                    htmlFor="helper-offer-select"
                    className="block text-xs font-medium text-[var(--text-muted)]"
                  >
                    Target offer for quick slot
                  </label>
                  <select
                    id="helper-offer-select"
                    value={effectiveHelperOfferId}
                    onChange={(e) => setHelperOfferId(e.target.value)}
                    className="mt-1 min-h-9 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] px-2.5 py-1.5 text-xs text-[var(--text-main)]"
                  >
                    {mentorOffers.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.title} ({o.cost} cr)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      effectiveHelperOfferId &&
                      onAddQuickSlot(effectiveHelperOfferId, 15)
                    }
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-control)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] hover:opacity-90 cursor-pointer"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add +15s Slot</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      effectiveHelperOfferId &&
                      onAddQuickSlot(effectiveHelperOfferId, 45 * 60)
                    }
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-control)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] hover:opacity-90 cursor-pointer"
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add +45m Slot (&lt;2h)</span>
                  </button>

                  <button
                    type="button"
                    onClick={onSeedStartedSession}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Seed Started Demo Session</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right column: Mentor Bookings & Offers */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                Bookings on Your Offers
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                Sorted by start time
              </span>
            </div>

            {mentorBookings.length === 0 ? (
              <div className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-muted)] p-8 text-center">
                <p className="text-sm font-semibold text-[var(--text-main)]">
                  No learner bookings yet on {activeMember.name}&apos;s offers
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Switch to another member in the header to book one of{' '}
                  {activeMember.name}&apos;s slots, or use the Test Helper to seed
                  a started session.
                </p>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[var(--border-subtle)]">
                {mentorBookings.map((booking) => {
                  const hasStarted = now >= booking.startTime;
                  const canComplete =
                    booking.status === 'Booked' && hasStarted;

                  return (
                    <div
                      key={booking.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <MemberAvatar
                          memberId={booking.learnerId}
                          name={booking.learnerName}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                            <span className="font-mono tabular-nums font-semibold text-[var(--text-main)]">
                              {booking.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Learner:{' '}
                              <strong className="text-[var(--text-main)]">
                                {booking.learnerName}
                              </strong>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {booking.cost} cr
                            </span>
                          </div>
                          <p className="mt-1 font-medium text-[var(--text-main)]">
                            {booking.skillTitle}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                            <span className="font-mono tabular-nums">
                              {formatDateTime(booking.startTime)}
                            </span>{' '}
                            ({formatRelativeTime(booking.startTime, now)})
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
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

                        {booking.status === 'Booked' && (
                          <button
                            type="button"
                            onClick={() => onCompleteSession(booking.id)}
                            className={`min-h-9 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              canComplete
                                ? 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                                : 'border border-[var(--border-control)] bg-[var(--bg-muted)] text-[var(--text-sub)] hover:text-[var(--text-main)]'
                            }`}
                          >
                            {canComplete
                              ? `Mark Completed (+${booking.cost} cr)`
                              : `Starts ${formatRelativeTime(booking.startTime, now)}`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Mentor's Published Offers */}
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
              Your Published Offers ({mentorOffers.length})
            </h2>

            {mentorOffers.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--text-muted)]">
                You haven&apos;t published any offers yet. Use the form on the left to
                create your first offer.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[var(--border-subtle)]">
                {mentorOffers.map((offer) => {
                  const slots = getOfferSlots(state, offer.id);
                  const openSlots = slots.filter(
                    (s) => s.bookedBookingId === null && s.startTime > now
                  );
                  const avg = getOfferAverageRating(offer);

                  return (
                    <div key={offer.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-xs text-[var(--text-muted)]">
                            {offer.category} · {offer.level} · {offer.duration}{' '}
                            min ·{' '}
                            <span className="font-mono tabular-nums font-semibold text-[var(--accent-fg)]">
                              {offer.cost} cr
                            </span>
                          </p>
                          <h3 className="mt-0.5 font-display text-base font-semibold text-[var(--text-main)]">
                            {offer.title}
                          </h3>
                        </div>
                        <div className="text-right text-xs text-[var(--text-muted)]">
                          <span className="font-mono tabular-nums">
                            {offer.ratingsCount > 0
                              ? `${avg.toFixed(1)} ★ (${offer.ratingsCount})`
                              : 'No ratings yet'}
                          </span>
                          <p className="mt-0.5 font-mono tabular-nums">
                            {openSlots.length} open / {slots.length} total slots
                          </p>
                        </div>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {slots.map((s) => {
                          const isTaken = s.bookedBookingId !== null;
                          const isPast = s.startTime <= now;
                          return (
                            <span
                              key={s.id}
                              className={`rounded border px-2 py-1 font-mono tabular-nums text-[11px] ${
                                isTaken
                                  ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-fg)]'
                                  : isPast
                                  ? 'border-[var(--border-hairline)] bg-[var(--bg-muted)] text-[var(--text-muted)]'
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                              }`}
                            >
                              {formatDateTime(s.startTime)} ·{' '}
                              {isTaken ? 'Booked' : isPast ? 'Past' : 'Open'}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
