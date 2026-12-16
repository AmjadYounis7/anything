import type React from 'react';
import {
  createContext, useCallback, useContext, useId, useRef, useState,
  type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react';
import { Link, type LinkProps } from 'react-router';
import { initials } from '@/lib/format';
import { ROLE_LABEL } from '@/lib/permissions';
import type { RoomRole, User } from '@/lib/types';

export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** Spread on a `.spotlight` element: a soft light follows the pointer across it. */
export const spotlight = {
  onPointerMove(e: React.PointerEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  },
};

/* ---------- buttons ---------- */

type Variant = 'primary' | 'secondary' | 'outline' | 'quiet' | 'danger' | 'spark';
type Size = 'sm' | 'md' | 'lg';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-primary text-canvas shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_10px_28px_-14px_rgb(60_140_170/0.95)] hover:brightness-110',
  secondary: 'bg-secondary text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.1)] hover:brightness-115',
  outline: 'border border-line-strong bg-surface/60 text-ink hover:border-primary',
  quiet: 'text-ink underline-offset-4 hover:underline',
  danger: 'bg-danger text-canvas hover:brightness-105',
  spark: 'bg-spark text-canvas shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_10px_28px_-14px_rgb(255_138_92/0.9)] hover:brightness-105',
};
const SIZE: Record<Size, string> = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-11 px-4',
  lg: 'min-h-14 px-6 text-[17px]',
};

export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', extra?: string) =>
  cn(
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap transition-[filter,border-color] duration-200',
    'disabled:opacity-40',
    VARIANT[variant], SIZE[size], variant === 'quiet' && 'px-1', extra,
  );

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export function Button({ variant = 'primary', size = 'md', loading, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <button {...rest} disabled={disabled || loading} aria-busy={loading || undefined} className={buttonClass(variant, size, className)}>
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function LinkButton({ variant = 'primary', size = 'md', className, ...rest }: LinkProps & { variant?: Variant; size?: Size }) {
  return <Link {...rest} className={buttonClass(variant, size, className)} />;
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cn('size-4 animate-spin', className)} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity=".3" strokeWidth="2" />
      <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/* ---------- form fields ---------- */

interface FieldShellProps {
  label: ReactNode;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
  className?: string;
}

export function FieldShell({ label, error, hint, optional, children, className }: FieldShellProps) {
  const id = useId();
  const msg = `${id}-msg`;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="font-semibold">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children({ id, describedBy: error || hint ? msg : undefined, invalid: !!error })}
      {(error || hint) && (
        <p id={msg} aria-live="polite" className={cn('text-sm', error ? 'text-danger' : 'text-muted')}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

const control = (invalid: boolean, extra?: string) =>
  cn(
    'w-full rounded-control border bg-canvas px-4 text-ink placeholder:text-faint',
    'focus:border-primary focus:outline-none focus-visible:outline-none',
    invalid ? 'border-danger ring-3 ring-danger/40' : 'border-line-strong',
    extra,
  );

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; error?: string; hint?: ReactNode; optional?: boolean; trailing?: ReactNode };

export function TextField({ label, error, hint, optional, className, trailing, ...rest }: TextFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} optional={optional} className={className}>
      {({ id, describedBy, invalid }) =>
        trailing ? (
          <div className={cn(control(invalid), 'flex items-center gap-2 pr-1 focus-within:border-primary')}>
            <input {...rest} id={id} aria-describedby={describedBy} aria-invalid={invalid || undefined}
              className="h-12 min-w-0 flex-1 bg-transparent outline-none placeholder:text-faint" />
            {trailing}
          </div>
        ) : (
          <input {...rest} id={id} aria-describedby={describedBy} aria-invalid={invalid || undefined} className={control(invalid, 'h-12')} />
        )
      }
    </FieldShell>
  );
}

export function PasswordField(props: Omit<TextFieldProps, 'type' | 'trailing'>) {
  const [shown, setShown] = useState(false);
  return (
    <TextField
      {...props}
      type={shown ? 'text' : 'password'}
      trailing={
        <button type="button" onClick={() => setShown(!shown)} aria-pressed={shown} aria-label="Show password"
          className="min-h-10 min-w-16 rounded-lg bg-secondary px-3 text-sm font-semibold text-ink">
          {shown ? 'Hide' : 'Show'}
        </button>
      }
    />
  );
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: ReactNode; error?: string; hint?: ReactNode; optional?: boolean };

export function TextArea({ label, error, hint, optional, className, ...rest }: TextAreaProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} optional={optional} className={className}>
      {({ id, describedBy, invalid }) => (
        <textarea {...rest} id={id} aria-describedby={describedBy} aria-invalid={invalid || undefined} className={control(invalid, 'min-h-24 py-3 leading-6')} />
      )}
    </FieldShell>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label: ReactNode; error?: string; hint?: ReactNode };

export function SelectField({ label, error, hint, className, children, ...rest }: SelectProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {({ id, describedBy, invalid }) => (
        <select {...rest} id={id} aria-describedby={describedBy} className={control(invalid, 'h-12 pr-8')}>
          {children}
        </select>
      )}
    </FieldShell>
  );
}

/** A row of mutually exclusive choices drawn as pressable chips. */
export function ChoiceGroup<T extends string>({
  legend, value, options, onChange, hint, hideLegend,
}: {
  legend: string;
  hideLegend?: boolean;
  value: T;
  options: { value: T; label: ReactNode; detail?: ReactNode }[];
  onChange: (v: T) => void;
  hint?: ReactNode;
}) {
  const wide = options.some((o) => o.detail);
  return (
    <fieldset className="min-w-0">
      <legend className={hideLegend ? 'sr-only' : 'mb-2.5 font-semibold'}>{legend}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
              className={cn(
                'rounded-control border text-left transition-colors',
                wide ? 'flex min-w-56 flex-1 flex-col gap-1 px-4 py-3.5' : 'min-h-11 px-4 font-semibold',
                on ? 'border-primary bg-secondary/60 text-ink' : 'border-line-strong text-ink-2 hover:border-primary/70',
              )}
            >
              {wide ? <><span className="font-semibold text-ink">{o.label}</span><span className="text-sm text-ink-2">{o.detail}</span></> : o.label}
            </button>
          );
        })}
      </div>
      {hint && <p className="mt-2 text-sm text-muted">{hint}</p>}
    </fieldset>
  );
}

/* ---------- people ---------- */

export function Avatar({ user, size = 36, online, ring }: { user: Pick<User, 'username' | 'color'>; size?: number; online?: boolean; ring?: string }) {
  return (
    <span className="relative inline-grid shrink-0 place-items-center rounded-full font-bold text-canvas"
      style={{ width: size, height: size, background: user.color, fontSize: size * 0.36, boxShadow: ring ? `0 0 0 2px ${ring}` : undefined }}
      aria-hidden="true">
      {initials(user.username)}
      {online !== undefined && (
        <span className={cn('absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-canvas', online ? 'bg-mint' : 'bg-line-strong')} />
      )}
    </span>
  );
}

const ROLE_STYLE: Record<RoomRole, string> = {
  owner: 'bg-primary text-canvas',
  editor: 'bg-secondary text-ink',
  guest: 'border border-line-strong text-ink-2',
};

export function RoleBadge({ role, className }: { role: RoomRole; className?: string }) {
  return <span className={cn('inline-flex h-6 items-center rounded-chip px-2 text-[13px] font-semibold', ROLE_STYLE[role], className)}>{ROLE_LABEL[role]}</span>;
}

/** A cursor name tag: the person's color, square top-left corner like a text caret's flag. */
export function CursorTag({ name, color, className }: { name: string; color: string; className?: string }) {
  return (
    <span className={cn('inline-block rounded-[0_6px_6px_6px] px-2 text-xs leading-5 font-semibold text-canvas', className)} style={{ background: color }}>
      {name}
    </span>
  );
}

/* ---------- brand ---------- */

export function LogoMark({ size = 28 }: { size?: number }) {
  // </> : two brackets in the background color, the slash in coral.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#3c8caa" />
      <path d="M12 10.5 7 16l5 5.5M20 10.5l5 5.5-5 5.5" stroke="#04090b" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17.6 8.5 14.4 23.5" stroke="#ff8a5c" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ to = '/' }: { to?: string }) {
  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <Link
      to={to}
      onClick={handleClick}
      className="flex min-h-11 items-center gap-2.5 font-display text-xl font-bold tracking-tight"
    >
      <LogoMark />
      <span>CodeCollab</span>
    </Link>
  );
}

/* ---------- page states ---------- */

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn('block animate-pulse rounded-control bg-raised', className)} />;
}

export function LoadingRows({ rows = 4, label = 'Loading' }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="flex flex-col gap-3">
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-16" />)}
    </div>
  );
}

export function ErrorState({ title, detail, action }: { title: string; detail?: ReactNode; action?: ReactNode }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-panel border border-danger/50 bg-tint-danger p-6">
      <p className="text-lg font-semibold">{title}</p>
      {detail && <p className="max-w-prose text-ink-2">{detail}</p>}
      {action}
    </div>
  );
}

export function EmptyState({ title, detail, action }: { title: string; detail?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-panel border border-dashed border-line-strong p-6">
      <p className="text-lg font-semibold">{title}</p>
      {detail && <p className="max-w-prose text-ink-2">{detail}</p>}
      {action}
    </div>
  );
}

/* ---------- toasts ---------- */

interface Toast { id: number; text: string; tone: 'ok' | 'error' }
const ToastContext = createContext<(text: string, tone?: Toast['tone']) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(1);
  const push = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const t = { id: next.current++, text, tone };
    setToasts((all) => [...all, t]);
    setTimeout(() => setToasts((all) => all.filter((x) => x.id !== t.id)), 3200);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <p key={t.id} className={cn('animate-rise rounded-control px-4 py-3 font-semibold shadow-[0_24px_48px_-20px_rgba(0,0,0,.6)]',
            t.tone === 'ok' ? 'bg-ink text-canvas' : 'bg-danger text-canvas')}>
            {t.text}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
