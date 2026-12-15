import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { MySessionsView } from './components/MySessionsView';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import { TopBar } from './components/TopBar';
import { WalletView } from './components/WalletView';
import { WorkspaceStrip } from './components/WorkspaceStrip';
import {
  addQuickSlotToOffer,
  bookSession,
  cancelSession,
  completeSession,
  createOffer,
  getActiveBookingsForMember,
  getMemberBalance,
  getMemberById,
  loadStore,
  rateSession,
  resetDemoStore,
  seedStartedBookingForTest,
  switchMember,
  toggleBlockedDate,
} from './domain/skillSwapEngine';
import type {
  AppView,
  CreateOfferInput,
  OfferFieldErrors,
  StoreState,
} from './domain/types';

export type ThemeMode = 'light' | 'dark' | 'warm-dark';

const THEME_STORAGE_KEY = 'skillswap_theme_v1';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'warm-dark') {
      return saved;
    }
  } catch {
    // Ignore storage error
  }
  return 'light';
}

export default function App() {
  const [state, setState] = useState<StoreState>(() => loadStore());
  const [activeView, setActiveView] = useState<AppView>('marketplace');
  const [now, setNow] = useState<number>(() => Date.now());
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [themeMode, setThemeMode] = useState<ThemeMode>(getInitialTheme);

  // Sync theme classes on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'warm');
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else if (themeMode === 'warm-dark') {
      root.classList.add('dark', 'warm');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignore storage error
    }
  }, [themeMode]);

  // Real clock tick every 5 seconds so countdowns & start-time completion gates stay live
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-dismiss toast after 6 seconds
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const showToast = (kind: 'success' | 'error', text: string) => {
    setToast({ id: Date.now(), kind, text });
  };

  const activeMember =
    getMemberById(state, state.selectedMemberId) ?? state.members[0];
  const balance = getMemberBalance(state, activeMember.id);
  const activeBookingsCount = getActiveBookingsForMember(
    state,
    activeMember.id
  ).length;

  const memberBalances: Record<string, number> = {};
  state.members.forEach((m) => {
    memberBalances[m.id] = getMemberBalance(state, m.id);
  });

  const handleSwitchMember = (memberId: string) => {
    const res = switchMember(state, memberId);
    if (res.ok) {
      setState(res.data);
      showToast('success', res.message);
    } else {
      showToast('error', res.error);
    }
  };

  const handleResetDemo = () => {
    const fresh = resetDemoStore();
    setState(fresh);
    setNow(Date.now());
    showToast(
      'success',
      'Demo data reset. All 5 members restored to 10 credits with fresh slots.'
    );
  };

  const handleBookSlot = (offerId: string, slotId: string): string | null => {
    const currentNow = Date.now();
    setNow(currentNow);
    const res = bookSession(state, activeMember.id, offerId, slotId, currentNow);
    if (res.ok) {
      setState(res.data.state);
      showToast('success', res.message);
      return null;
    }
    showToast('error', res.error);
    return res.error;
  };

  const handleCancelSession = (bookingId: string) => {
    const currentNow = Date.now();
    setNow(currentNow);
    const res = cancelSession(state, activeMember.id, bookingId, currentNow);
    if (res.ok) {
      setState(res.data.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.error);
    }
  };

  const handleRateSession = (bookingId: string, rating: number) => {
    const currentNow = Date.now();
    const res = rateSession(
      state,
      activeMember.id,
      bookingId,
      rating,
      currentNow
    );
    if (res.ok) {
      setState(res.data.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.error);
    }
  };

  const handleCreateOffer = (
    input: CreateOfferInput
  ): OfferFieldErrors | null => {
    const currentNow = Date.now();
    setNow(currentNow);
    const res = createOffer(state, activeMember.id, input, currentNow);
    if (res.ok) {
      setState(res.data.state);
      showToast('success', res.message);
      return null;
    }
    showToast('error', res.error);
    return res.fieldErrors ?? {};
  };

  const handleCompleteSession = (bookingId: string) => {
    const currentNow = Date.now();
    setNow(currentNow);
    const res = completeSession(state, activeMember.id, bookingId, currentNow);
    if (res.ok) {
      setState(res.data.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.error);
    }
  };

  const handleAddQuickSlot = (offerId: string, offsetSeconds: number) => {
    const currentNow = Date.now();
    setNow(currentNow);
    const res = addQuickSlotToOffer(
      state,
      activeMember.id,
      offerId,
      offsetSeconds,
      currentNow
    );
    if (res.ok) {
      setState(res.data.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.error);
    }
  };

  const handleSeedStartedSession = () => {
    const currentNow = Date.now();
    setNow(currentNow);
    const res = seedStartedBookingForTest(state, activeMember.id, currentNow);
    if (res.ok) {
      setState(res.data.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.error);
    }
  };

  const handleToggleBlockDate = (dayKey: string) => {
    const res = toggleBlockedDate(state, activeMember.id, dayKey);
    if (res.ok) {
      setState(res.data);
      showToast('success', res.message);
    } else {
      showToast('error', res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-main)] transition-colors duration-200">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        members={state.members}
        selectedMemberId={activeMember.id}
        onSwitchMember={handleSwitchMember}
        memberBalances={memberBalances}
      />

      <WorkspaceStrip
        member={activeMember}
        members={state.members}
        balance={balance}
        activeBookingsCount={activeBookingsCount}
        themeMode={themeMode}
        onSwitchMember={handleSwitchMember}
        onChangeTheme={setThemeMode}
        onResetDemo={handleResetDemo}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {activeView === 'marketplace' && (
            <MarketplaceView
              state={state}
              activeMember={activeMember}
              balance={balance}
              activeBookingsCount={activeBookingsCount}
              now={now}
              onBookSlot={handleBookSlot}
              onGoToSessions={() => setActiveView('sessions')}
              onGoToMentorDesk={() => setActiveView('mentor')}
            />
          )}

          {activeView === 'wallet' && (
            <WalletView
              state={state}
              activeMember={activeMember}
              onGoToMarketplace={() => setActiveView('marketplace')}
            />
          )}

          {activeView === 'sessions' && (
            <MySessionsView
              state={state}
              activeMember={activeMember}
              now={now}
              onCancelSession={handleCancelSession}
              onRateSession={handleRateSession}
              onCompleteSession={handleCompleteSession}
              onToggleBlockDate={handleToggleBlockDate}
              onGoToMarketplace={() => setActiveView('marketplace')}
            />
          )}

          {activeView === 'mentor' && (
            <MentorDeskView
              state={state}
              activeMember={activeMember}
              now={now}
              onCreateOffer={handleCreateOffer}
              onCompleteSession={handleCompleteSession}
              onAddQuickSlot={handleAddQuickSlot}
              onSeedStartedSession={handleSeedStartedSession}
            />
          )}
        </motion.div>
      </main>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-6 text-xs text-[var(--text-muted)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span>
            SkillSwap · Peer Skill Exchange &amp; Time-Credit Platform
          </span>
          <span className="text-xs sm:text-sm font-bold text-[var(--text-main)]">
            Sachin Kumar Sharma ·{' '}
            <span className="font-mono font-extrabold text-[var(--accent-fg)]">
              Roll No: 2601030023
            </span>{' '}
            <span className="font-normal text-[var(--text-muted)]">
              · LocalStorage Persistent Demo
            </span>
          </span>
        </div>
      </footer>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
