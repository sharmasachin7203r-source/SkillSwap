import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { AppView, Member } from '../domain/types';
import { MemberAvatar } from './MemberAvatar';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  members: Member[];
  selectedMemberId: string;
  onSwitchMember: (memberId: string) => void;
  memberBalances: Record<string, number>;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'wallet', label: 'Wallet' },
  { id: 'sessions', label: 'My Sessions' },
  { id: 'mentor', label: 'Mentor Desk' },
];

export function TopBar({
  activeView,
  onSelectView,
  members,
  selectedMemberId,
  onSwitchMember,
  memberBalances,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const activeMember =
    members.find((m) => m.id === selectedMemberId) ?? members[0];

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="relative z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-colors duration-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Brand wordmark + bold student attribution */}
        <button
          type="button"
          onClick={() => onSelectView('marketplace')}
          className="group min-w-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-fg)] cursor-pointer"
        >
          <span className="block font-display text-lg font-bold leading-tight tracking-tight text-[var(--text-main)] group-hover:text-[var(--accent-fg)]">
            SkillSwap
          </span>
          <span className="mt-0.5 block text-[11px] sm:text-xs font-bold leading-tight text-[var(--text-main)]">
            Sachin Kumar Sharma{' '}
            <span className="text-[var(--text-muted)] font-normal">·</span>{' '}
            <span className="font-mono font-extrabold text-[var(--accent-fg)]">
              2601030023
            </span>
          </span>
        </button>

        {/* Zone 2: 4 single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-fg)] whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[var(--accent-fg)]'
                    : 'text-[var(--text-sub)] hover:text-[var(--text-main)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[var(--accent-fg)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Avatar-rich Member Switcher dropdown) */}
        <div ref={menuRef} className="relative flex items-center shrink-0">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={menuOpen}
            aria-label="Switch active demo member"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[var(--border-control)] bg-[var(--bg-input)] px-2.5 py-1.5 text-sm font-medium text-[var(--text-main)] transition-colors hover:border-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-fg)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MemberAvatar
              memberId={activeMember.id}
              name={activeMember.name}
              size="xs"
            />
            <span>{activeMember.name}</span>
            <span className="font-mono tabular-nums text-xs text-[var(--accent-fg)]">
              {memberBalances[activeMember.id] ?? 10} cr
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[var(--text-muted)] transition-transform duration-150 ${
                menuOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {menuOpen && (
            <div
              role="listbox"
              aria-label="Demo members"
              className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 shadow-xl"
            >
              <p className="px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
                Switch active member
              </p>
              {members.map((m) => {
                const isSelected = m.id === selectedMemberId;
                const bal = memberBalances[m.id] ?? 10;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSwitchMember(m.id);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent-soft-bg)]'
                        : 'hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <MemberAvatar
                        memberId={m.id}
                        name={m.name}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--text-main)]">
                          {m.name}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {m.headline}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono tabular-nums text-xs font-semibold text-[var(--accent-fg)]">
                        {bal} cr
                      </span>
                      {isSelected && (
                        <Check
                          className="h-3.5 w-3.5 text-[var(--accent-fg)]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-[var(--border-subtle)] px-4 py-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-9 px-1 py-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'border-b-2 border-[var(--accent-fg)] text-[var(--accent-fg)]'
                  : 'text-[var(--text-sub)] hover:text-[var(--text-main)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
