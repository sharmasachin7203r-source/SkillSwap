import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Award,
  BookOpen,
  Calendar,
  Clock,
  Code2,
  Coins,
  Globe,
  Music,
  PenTool,
  Search,
  Star,
} from 'lucide-react';
import {
  CATEGORIES,
  getOfferAverageRating,
  getOfferSlots,
  getOpenSlotsCount,
  getRecommendedOffers,
  getTopMentors,
  isDateBlockedForMember,
} from '../domain/skillSwapEngine';
import type {
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  StoreState,
} from '../domain/types';
import { formatDateTime, formatRelativeTime } from '../utils/formatters';
import { MemberAvatar } from './MemberAvatar';
import { SlotPickerModal } from './SlotPickerModal';

type SortOption = 'rating_desc' | 'rating_asc' | 'cost_asc' | 'cost_desc';

const HERO_IMAGE_SRC = '/src/assets/images/hero_skill_exchange_1797326024980.jpg';

const CATEGORY_ICONS: Record<SkillCategory, typeof Code2> = {
  Programming: Code2,
  Design: PenTool,
  Music: Music,
  Languages: Globe,
  Academics: BookOpen,
};

const CATEGORY_TOP_BAR: Record<SkillCategory, string> = {
  Programming: 'bg-blue-600/80 dark:bg-blue-500/80',
  Design: 'bg-violet-600/80 dark:bg-violet-500/80',
  Music: 'bg-amber-600/80 dark:bg-amber-500/80',
  Languages: 'bg-emerald-600/80 dark:bg-emerald-500/80',
  Academics: 'bg-teal-600/80 dark:bg-teal-500/80',
};

interface MarketplaceViewProps {
  state: StoreState;
  activeMember: Member;
  balance: number;
  activeBookingsCount: number;
  now: number;
  onBookSlot: (offerId: string, slotId: string) => string | null;
  onGoToSessions: () => void;
  onGoToMentorDesk: () => void;
}

export function MarketplaceView({
  state,
  activeMember,
  balance,
  activeBookingsCount,
  now,
  onBookSlot,
  onGoToSessions,
  onGoToMentorDesk,
}: MarketplaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating_desc');
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return state.offers
      .filter((offer) => {
        if (
          q &&
          !offer.title.toLowerCase().includes(q) &&
          !offer.mentorName.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (selectedCategory !== 'All' && offer.category !== selectedCategory) {
          return false;
        }
        if (selectedLevel !== 'All' && offer.level !== selectedLevel) {
          return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => {
        const rateA = getOfferAverageRating(a);
        const rateB = getOfferAverageRating(b);
        switch (sortBy) {
          case 'rating_desc':
            return rateB - rateA || b.ratingsCount - a.ratingsCount;
          case 'rating_asc':
            return rateA - rateB || a.ratingsCount - b.ratingsCount;
          case 'cost_asc':
            return a.cost - b.cost || rateB - rateA;
          case 'cost_desc':
            return b.cost - a.cost || rateB - rateA;
        }
      });
  }, [state.offers, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const totalOpenSlots = useMemo(
    () =>
      state.offers.reduce(
        (sum, offer) => sum + getOpenSlotsCount(state, offer.id, now),
        0
      ),
    [state, now]
  );

  const recommendedOffers = useMemo(
    () => getRecommendedOffers(state, activeMember.id, now),
    [state, activeMember.id, now]
  );

  const topMentors = useMemo(() => getTopMentors(state), [state]);

  const activeOffer: SkillOffer | null = useMemo(
    () => state.offers.find((o) => o.id === activeOfferId) ?? null,
    [state.offers, activeOfferId]
  );

  const activeOfferSlots = useMemo(
    () => (activeOffer ? getOfferSlots(state, activeOffer.id) : []),
    [state, activeOffer]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedLevel !== 'All';

  return (
    <div className="space-y-9">
      {/* Editorial Hero Split with Photography & Community Strip */}
      <section
        style={{ boxShadow: 'var(--shadow-card)' }}
        className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-colors duration-200"
      >
        <div className="grid items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-fg)]">
                Peer Skill Exchange &amp; Time-Credit Platform
              </p>

              <div className="mt-2.5 inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-r-lg border-l-4 border-[var(--accent-fg)] bg-[var(--accent-soft-bg)] px-3.5 py-2">
                <span className="text-sm sm:text-base font-extrabold tracking-tight text-[var(--text-main)]">
                  Sachin Kumar Sharma
                </span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  ·
                </span>
                <span className="font-mono text-sm sm:text-base font-extrabold text-[var(--accent-fg)]">
                  Roll No: 2601030023
                </span>
              </div>

              <h1 className="mt-3 max-w-2xl text-balance font-display text-3xl font-bold tracking-[-0.02em] text-[var(--text-main)] sm:text-4xl">
                Trade hours of practical expertise, reconciled credit by credit.
              </h1>

              <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--text-sub)]">
                Book 1-on-1 mentoring sessions with community peers, cancel with
                transparent time-window refunds, or host your own slots to earn
                credits on completion.
              </p>

              {/* Community Mentors Portrait Row */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <div className="flex -space-x-2">
                  {state.members.map((m) => (
                    <MemberAvatar
                      key={m.id}
                      memberId={m.id}
                      name={m.name}
                      size="sm"
                    />
                  ))}
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  <strong className="font-semibold text-[var(--text-main)]">
                    5 active peer mentors
                  </strong>{' '}
                  across Programming, Design, Music, Languages &amp; Academics
                </p>
              </div>

              <div className="mt-6 grid gap-3 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--text-main)]">
                    01. Pick a Slot
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    Up to 3 active bookings, zero schedule overlap.
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[var(--text-main)]">
                    02. Fair Refunds
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    &ge;2h notice: 100% back. &lt;2h: 50% rounded down.
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[var(--text-main)]">
                    03. Earn on Completion
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    Mentors receive credits once a session starts &amp; finishes.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onGoToMentorDesk}
                className="min-h-10 rounded-lg bg-[var(--accent-bg)] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-fg)] cursor-pointer"
              >
                Offer a Skill
              </button>
              <button
                type="button"
                onClick={onGoToSessions}
                className="min-h-10 rounded-lg border border-[var(--border-control)] bg-[var(--bg-surface)] px-5 py-2 text-sm font-medium text-[var(--text-main)] transition-colors hover:bg-[var(--bg-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-fg)] cursor-pointer"
              >
                View My Sessions
              </button>
            </div>
          </div>

          <div className="relative min-h-[260px] lg:col-span-5">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE_SRC}
                alt="Two peers collaborating over code and design notes at an oak study table"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[260px] items-center justify-center bg-[var(--bg-muted)] p-6 text-center">
                <p className="font-display text-sm font-semibold text-[var(--text-sub)]">
                  Peer Skill Exchange · Collaborative 1-on-1 Sessions
                </p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 border-t border-white/15 bg-black/45 p-5 text-white backdrop-blur-md">
              <p className="text-xs font-medium text-white/80">
                10 Starting Credits · Live Reconciled Ledger
              </p>
              <p className="mt-0.5 font-display text-base font-semibold leading-snug">
                {state.offers.length} Peer Clinics · {totalOpenSlots} Open Slots
              </p>
            </div>
          </div>
        </div>

        {/* Full-width 4-column KPI strip below hero split */}
        <div className="grid grid-cols-2 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="p-4 sm:px-6">
            <p className="text-xs text-[var(--text-muted)]">Active Offers</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-[var(--text-main)]">
              {state.offers.length}
            </p>
          </div>
          <div className="p-4 sm:px-6">
            <p className="text-xs text-[var(--text-muted)]">Open Future Slots</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-[var(--text-main)]">
              {totalOpenSlots}
            </p>
          </div>
          <div className="p-4 sm:px-6">
            <p className="text-xs text-[var(--text-muted)]">
              {activeMember.name}&apos;s Balance
            </p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-[var(--accent-fg)]">
              {balance} cr
            </p>
          </div>
          <div className="p-4 sm:px-6">
            <p className="text-xs text-[var(--text-muted)]">Active Bookings</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-[var(--text-main)]">
              {activeBookingsCount} / 3
            </p>
          </div>
        </div>
      </section>

      {/* Recommended Offers (shown after member books at least one session) */}
      {recommendedOffers.length > 0 && (
        <section aria-labelledby="recommended-heading">
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="recommended-heading"
              className="font-display text-lg font-bold text-[var(--text-main)]"
            >
              Recommended for {activeMember.name}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Based on your booked skill categories
            </p>
          </div>
          <div className="mt-3 grid gap-4 md:grid-cols-3">
            {recommendedOffers.map((offer) => {
              const openCount = getOpenSlotsCount(state, offer.id, now);
              return (
                <div
                  key={offer.id}
                  style={{ boxShadow: 'var(--shadow-card)' }}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {offer.category} · {offer.level} · {offer.duration} min
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold text-[var(--text-main)]">
                      {offer.title}
                    </h3>
                    <div className="mt-2 flex items-center gap-2 text-xs text-[var(--text-sub)]">
                      <MemberAvatar
                        memberId={offer.mentorId}
                        name={offer.mentorName}
                        size="xs"
                      />
                      <span>
                        {offer.mentorName} · {openCount} open slot
                        {openCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                    <span className="font-mono tabular-nums text-sm font-semibold text-[var(--accent-fg)]">
                      {offer.cost} cr
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveOfferId(offer.id)}
                      className="min-h-9 rounded-lg bg-[var(--accent-bg)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                    >
                      Pick Slot
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search, Filter & Sort Controls */}
      <section aria-labelledby="marketplace-catalog-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="marketplace-catalog-heading"
              className="font-display text-2xl font-bold tracking-[-0.015em] text-[var(--text-main)]"
            >
              Skill Marketplace
            </h2>
            <p className="mt-1 text-sm text-[var(--text-sub)]">
              Showing{' '}
              <span className="font-mono tabular-nums font-semibold text-[var(--text-main)]">
                {filteredOffers.length}
              </span>{' '}
              of {state.offers.length} peer offers
            </p>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedLevel('All');
              }}
              className="min-h-9 rounded-lg border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-sub)] hover:text-[var(--text-main)] cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Quick one-click Category Tabs */}
        <div
          role="group"
          aria-label="Quick category filter"
          className="mt-4 flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-muted)] p-1"
        >
          {(['All', ...CATEGORIES] as const).map((cat) => {
            const isSelected = selectedCategory === cat;
            const Icon = cat === 'All' ? null : CATEGORY_ICONS[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{cat === 'All' ? 'All Skills' : cat}</span>
              </button>
            );
          })}
        </div>

        <div
          style={{ boxShadow: 'var(--shadow-card)' }}
          className="mt-3 grid gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label
              htmlFor="marketplace-search"
              className="block text-xs font-medium text-[var(--text-muted)]"
            >
              Search title or mentor
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                id="marketplace-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. React, Kabir, Calculus..."
                className="min-h-10 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] py-2 pl-9 pr-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-fg)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="filter-category"
              className="block text-xs font-medium text-[var(--text-muted)]"
            >
              Category
            </label>
            <select
              id="filter-category"
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(e.target.value as 'All' | SkillCategory)
              }
              className="mt-1.5 min-h-10 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent-fg)] focus:outline-none"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-level"
              className="block text-xs font-medium text-[var(--text-muted)]"
            >
              Skill Level
            </label>
            <select
              id="filter-level"
              value={selectedLevel}
              onChange={(e) =>
                setSelectedLevel(e.target.value as 'All' | SkillLevel)
              }
              className="mt-1.5 min-h-10 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent-fg)] focus:outline-none"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sort-offers"
              className="block text-xs font-medium text-[var(--text-muted)]"
            >
              Sort by
            </label>
            <div className="relative mt-1.5">
              <ArrowUpDown
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <select
                id="sort-offers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-10 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] py-2 pl-9 pr-3 text-sm text-[var(--text-main)] focus:border-[var(--accent-fg)] focus:outline-none"
              >
                <option value="rating_desc">Rating: High to Low</option>
                <option value="rating_asc">Rating: Low to High</option>
                <option value="cost_asc">Cost: Low to High</option>
                <option value="cost_desc">Cost: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Offer Cards Grid */}
        {filteredOffers.length === 0 ? (
          <div className="mt-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center">
            <p className="font-display text-base font-semibold text-[var(--text-main)]">
              No matching skill offers found
            </p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Try broadening your search keywords or clearing category and level filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedLevel('All');
              }}
              className="mt-4 min-h-10 rounded-lg bg-[var(--accent-bg)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredOffers.map((offer) => {
              const slots = getOfferSlots(state, offer.id);
              const openSlotsList = slots.filter(
                (s) =>
                  s.bookedBookingId === null &&
                  s.startTime > now &&
                  !isDateBlockedForMember(state, offer.mentorId, s.startTime)
              );
              const openSlots = openSlotsList.length;
              const nextOpenSlot = openSlotsList[0] ?? null;
              const isOwnOffer = offer.mentorId === activeMember.id;
              const isFullyBooked = openSlots === 0;
              const avgRating = getOfferAverageRating(offer);
              const CatIcon = CATEGORY_ICONS[offer.category];

              return (
                <article
                  key={offer.id}
                  style={{ boxShadow: 'var(--shadow-card)' }}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--border-control)]"
                >
                  {/* Subtle top category hairline strip */}
                  <div
                    aria-hidden="true"
                    className={`h-1 w-full ${CATEGORY_TOP_BAR[offer.category]}`}
                  />

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--bg-muted)] text-[var(--accent-fg)]">
                            <CatIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <span>
                            {offer.category} · {offer.level} · {offer.duration} min
                          </span>
                        </div>
                      </div>

                      <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-[var(--text-main)]">
                        {offer.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-sub)]">
                        {offer.description}
                      </p>
                    </div>

                    <div className="mt-5">
                      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-sm">
                        <div className="flex items-center gap-2.5">
                          <MemberAvatar
                            memberId={offer.mentorId}
                            name={offer.mentorName}
                            size="sm"
                          />
                          <div>
                            <p className="text-[11px] leading-none text-[var(--text-muted)]">
                              Mentor
                            </p>
                            <p className="mt-0.5 font-semibold leading-tight text-[var(--text-main)]">
                              {offer.mentorName}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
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
                      </div>

                      <div className="mt-3.5 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-sm font-bold text-[var(--accent-fg)]">
                          <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {offer.cost} credit{offer.cost === 1 ? '' : 's'}
                          </span>
                        </span>

                        {isFullyBooked ? (
                          <span className="rounded border border-red-200 bg-red-50 px-2 py-0.5 font-semibold text-red-700 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300">
                            Fully Booked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums font-medium text-emerald-700 dark:text-emerald-400">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {openSlots} open ({nextOpenSlot ? formatRelativeTime(nextOpenSlot.startTime, now) : ''})
                            </span>
                          </span>
                        )}
                      </div>

                      {nextOpenSlot && !isFullyBooked && (
                        <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono tabular-nums text-[11px] text-[var(--text-muted)]">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          <span>Next: {formatDateTime(nextOpenSlot.startTime)}</span>
                        </p>
                      )}

                      <div className="mt-4">
                        {isOwnOffer ? (
                          <div className="space-y-1.5">
                            <button
                              type="button"
                              disabled
                              className="min-h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-4 py-2 text-sm font-medium text-[var(--text-muted)] cursor-not-allowed"
                            >
                              Your Offer
                            </button>
                            <p className="text-center text-xs text-[var(--text-muted)]">
                              Members cannot book their own offer
                            </p>
                          </div>
                        ) : isFullyBooked ? (
                          <button
                            type="button"
                            disabled
                            className="min-h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-4 py-2 text-sm font-medium text-[var(--text-muted)] cursor-not-allowed"
                          >
                            Fully Booked
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveOfferId(offer.id)}
                            className="min-h-10 w-full rounded-lg bg-[var(--accent-bg)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-fg)] cursor-pointer"
                          >
                            Select Time Slot
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Top Mentors Leaderboard */}
      <section
        aria-labelledby="top-mentors-heading"
        style={{ boxShadow: 'var(--shadow-card)' }}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[var(--accent-fg)]" aria-hidden="true" />
            <h2
              id="top-mentors-heading"
              className="font-display text-lg font-bold text-[var(--text-main)]"
            >
              Top Mentors Leaderboard
            </h2>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            Ranked by average offer rating &amp; completed sessions
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-xs font-semibold text-[var(--text-muted)]">
                <th className="py-2.5 pr-4">Rank</th>
                <th className="py-2.5 pr-4">Mentor</th>
                <th className="py-2.5 pr-4">Specialty</th>
                <th className="py-2.5 pr-4 text-right">Avg Rating</th>
                <th className="py-2.5 pr-4 text-right">Ratings</th>
                <th className="py-2.5 pr-4 text-right">Offers</th>
                <th className="py-2.5 text-right">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {topMentors.map((m, idx) => (
                <tr key={m.mentorId} className="hover:bg-[var(--bg-hover)]">
                  <td className="py-2.5 pr-4 font-mono tabular-nums text-xs font-semibold text-[var(--text-muted)]">
                    #{idx + 1}
                  </td>
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2.5">
                      <MemberAvatar
                        memberId={m.mentorId}
                        name={m.mentorName}
                        size="sm"
                      />
                      <span className="font-semibold text-[var(--text-main)]">
                        {m.mentorName}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 pr-4 text-[var(--text-sub)]">
                    {m.headline}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono tabular-nums font-medium text-[var(--text-main)]">
                    {m.totalRatings > 0 ? m.averageRating.toFixed(2) : '—'}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-[var(--text-sub)]">
                    {m.totalRatings}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-[var(--text-sub)]">
                    {m.offerCount}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                    {m.completedSessions}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <SlotPickerModal
        state={state}
        offer={activeOffer}
        slots={activeOfferSlots}
        activeMember={activeMember}
        balance={balance}
        activeBookingsCount={activeBookingsCount}
        now={now}
        onClose={() => setActiveOfferId(null)}
        onConfirmBooking={onBookSlot}
      />
    </div>
  );
}
