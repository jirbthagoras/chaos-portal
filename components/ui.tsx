import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center justify-center gap-2 border-2 border-ink rounded-sm font-label uppercase tracking-wide transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

const variants = {
  primary: "bg-primary text-on-primary shadow-brutal brutal-press",
  lime: "bg-acid-lime text-ink shadow-brutal brutal-press",
  cyan: "bg-cyber-cyan text-ink shadow-brutal brutal-press",
  yellow: "bg-electric-yellow text-ink shadow-brutal brutal-press",
  coral: "bg-coral-punch text-ink shadow-brutal brutal-press",
  dark: "bg-ink text-acid-lime shadow-brutal brutal-press",
  outline: "bg-surface-lowest text-ink shadow-brutal brutal-press",
  ghost: "bg-transparent text-ink hover:text-primary",
  danger: "bg-error text-white shadow-brutal brutal-press",
} as const;

const sizes = {
  sm: "px-2.5 py-1 text-label-sm",
  md: "px-gutter-md py-2 text-label-md",
  lg: "px-gutter-lg py-3 text-label-lg",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return <button className={buttonClasses(variant, size, className)} {...props} />;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}

const badgeTones = {
  lime: "bg-acid-lime text-ink",
  cyan: "bg-cyber-cyan text-ink",
  yellow: "bg-electric-yellow text-ink",
  coral: "bg-coral-punch text-ink",
  neutral: "bg-surface-low text-ink",
  dark: "bg-ink text-acid-lime",
  success: "bg-success text-on-success",
  danger: "bg-error text-white",
} as const;

export type BadgeTone = keyof typeof badgeTones;

export function announcementTone(category: string): BadgeTone {
  switch (category.toUpperCase()) {
    case "INFO":
      return "cyan";
    case "AKADEMIK":
      return "lime";
    case "KAS":
    case "KEUANGAN":
      return "yellow";
    case "URGENT":
      return "coral";
    default:
      return "neutral";
  }
}

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 border-2 border-ink rounded-sm px-2 py-0.5 font-label text-label-sm uppercase",
        badgeTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-gutter-md border-b-2 border-ink pb-gutter-md",
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        {eyebrow ? (
          <span className="font-label text-label-md uppercase text-primary">{eyebrow}</span>
        ) : null}
        <h1 className="font-headline text-headline-lg-mobile text-ink md:text-headline-lg">
          {title}
        </h1>
        {description ? (
          <p className="font-body text-body-sm text-muted max-w-prose">{description}</p>
        ) : null}
      </div>
      {action ? <div className="flex flex-wrap items-center gap-gutter-sm">{action}</div> : null}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label
        htmlFor={htmlFor}
        className="font-label text-label-md uppercase text-ink"
      >
        {label}
      </label>
      {children}
      {hint ? (
        <span className="font-body text-body-sm text-muted">{hint}</span>
      ) : null}
    </div>
  );
}

const controlClasses =
  "w-full px-3 py-2 bg-surface-lowest border-2 border-ink rounded-sm font-body text-body-md text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-0";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(controlClasses, className)} {...props} />;
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(controlClasses, "font-label text-label-md", className)} {...props}>
      {children}
    </select>
  );
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(controlClasses, "min-h-24", className)} {...props} />;
}

export function StatCard({
  label,
  value,
  hint,
  tone = "plain",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "plain" | "lime" | "cyan" | "yellow" | "coral";
}) {
  const tones = {
    plain: "bg-surface-lowest",
    lime: "bg-acid-lime",
    cyan: "bg-cyber-cyan",
    yellow: "bg-electric-yellow",
    coral: "bg-coral-punch",
  } as const;
  return (
    <article
      className={cn(
        "border-2 border-ink rounded-sm shadow-brutal p-gutter-lg flex flex-col justify-between gap-2",
        tones[tone],
      )}
    >
      <span className="font-label text-label-md uppercase text-ink/80">{label}</span>
      <span className="font-display text-headline-lg text-ink tabular text-balance md:text-nowrap w-full break-words">{value}</span>
      {hint ? (
        <span className="font-label text-label-sm text-ink/70 tabular">{hint}</span>
      ) : null}
    </article>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="border-2 border-dashed border-ink rounded-sm p-gutter-xl bg-surface-lowest flex flex-col items-center text-center gap-2">
      <span className="font-headline text-title-lg text-ink">{title}</span>
      {description ? (
        <p className="font-body text-body-sm text-muted max-w-md">{description}</p>
      ) : null}
      {action}
    </div>
  );
}

export function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("material-symbols-outlined leading-none", className)}
    >
      {name}
    </span>
  );
}
