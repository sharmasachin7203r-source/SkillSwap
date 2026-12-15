import { Flame, Moon, RotateCcw, Sun } from 'lucide-react';
import type { ThemeMode } from '../App';
import type { Member } from '../domain/types';
import { MemberAvatar } from './MemberAvatar';

interface WorkspaceStripProps {
  member: Member;
  members: Member[];
  balance: number;
  activeBookingsCount: number;
  themeMode: ThemeMode;
  onSwitchMember: (memberId: string) => void;
  onChangeTheme: (mode: ThemeMode) => void;
  onResetDemo: () => void;
}

const THEME_OPTIONS: { id: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'dark', label: 'Dark', Icon: Moon },
  { id: 'warm-dark', label: 'Warm Dark', Icon: Flame },
];

export function WorkspaceStrip({
  member,
  members,
  balance,
  activeBookingsCount,
  themeMode,
  onSwitchMember,
  onChangeTheme,
  onResetDemo,
}: WorkspaceStripProps) {
  return (
    <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-strip)] transition-colors duration-200">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs sm:px-6">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[var(--text-sub)]">
          <MemberAvatar memberId={member.id} name={member.name} size="xs" />
          <span className="font-semibold text-[var(--text-main)]">
            {member.name}
          </span>
          <span aria-hidden="true" className="text-[var(--text-muted)]">
            ·
          </span>
          <span className="font-mono tabular-nums font-semibold text-[var(--accent-fg)]">
            {balance} credits
          </span>
          <span aria-hidden="true" className="text-[var(--text-muted)]">
            ·
          </span>
          <span className="font-mono tabular-nums">
            {activeBookingsCount}/3 active
          </span>

          {/* Quick 1-click Member Switcher */}
          <div
            role="group"
            aria-label="Quick switch demo member"
            className="inline-flex flex-wrap items-center gap-0.5 rounded-lg border border-[var(--border-control)] bg-[var(--bg-muted)] p-0.5"
          >
            {members.map((m) => {
              const isSelected = m.id === member.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSwitchMember(m.id)}
                  aria-pressed={isSelected}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Color theme mode"
            className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--border-control)] bg-[var(--bg-muted)] p-0.5"
          >
            {THEME_OPTIONS.map(({ id, label, Icon }) => {
              const isSelected = themeMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeTheme(id)}
                  aria-pressed={isSelected}
                  className={`inline-flex min-h-7 items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-[var(--border-control)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-sub)] transition-colors hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-fg)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset demo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
