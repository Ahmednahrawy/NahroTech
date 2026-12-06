import {resolveMediaUrl} from '../config/site';
import {cn} from '../utils/cn';

export type WordmarkVariant = 'auto' | 'light' | 'dark' | 'monochrome';

interface WordmarkProps {
  variant?: WordmarkVariant;
  className?: string;
}

export const SITE_LOGO_PATH = 'assets/aistudio/image_ae0f6250.png';

/**
 * NahroTech brand lockup pairing the architectural NT emblem with the geometric wordmark.
 */
export function Wordmark({variant = 'auto', className}: WordmarkProps) {
  const baseTextClass =
    variant === 'light'
      ? 'text-white'
      : variant === 'dark'
        ? 'text-[#101B35]'
        : variant === 'monochrome'
          ? 'text-current'
          : 'text-[#101B35] dark:text-[#F4F7FC]';

  const nAccentClass =
    variant === 'monochrome'
      ? 'text-current'
      : 'text-[#176BCE] dark:text-[#4C9BFF]';

  const tAccentClass =
    variant === 'monochrome'
      ? 'text-current'
      : 'text-[#16C7D9]';

  return (
    <span
      dir="ltr"
      className={cn(
        'inline-flex items-center gap-2.5 font-extrabold tracking-tight text-[1.35rem] leading-none select-none whitespace-nowrap shrink-0',
        baseTextClass,
        className,
      )}
    >
      <span className="inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-[var(--nt-border)] bg-[#F4F7FC] shrink-0">
        <img
          src={resolveMediaUrl(SITE_LOGO_PATH)}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover scale-[1.55]"
        />
      </span>
      <span className="inline-flex items-baseline">
        <span className={nAccentClass}>N</span>
        <span>ahro</span>
        <span className={tAccentClass}>T</span>
        <span>ech</span>
      </span>
    </span>
  );
}
