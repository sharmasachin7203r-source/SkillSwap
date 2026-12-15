import { useState } from 'react';

const AVATAR_PATHS: Record<string, string> = {
  aarav: '/src/assets/images/avatar_aarav_1797326026434.jpg',
  meera: '/src/assets/images/avatar_meera_1797326027825.jpg',
  kabir: '/src/assets/images/avatar_kabir_1797326028478.jpg',
  sana: '/src/assets/images/avatar_sana_1797326028623.jpg',
  dev: '/src/assets/images/avatar_dev_1797326028409.jpg',
};

interface MemberAvatarProps {
  memberId: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<MemberAvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

export function MemberAvatar({
  memberId,
  name,
  size = 'sm',
}: MemberAvatarProps) {
  const [failed, setFailed] = useState(false);
  const src = AVATAR_PATHS[memberId];
  const sizeClass = SIZE_CLASSES[size];
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  if (!src || failed) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex ${sizeClass} shrink-0 items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--accent-soft-bg)] font-display font-bold text-[var(--accent-fg)]`}
      >
        {initial}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={`${name} portrait`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} shrink-0 rounded-full border border-[var(--border-hairline)] object-cover`}
    />
  );
}
