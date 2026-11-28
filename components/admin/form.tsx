import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const INPUT =
  "min-h-[40px] w-full border border-line bg-surface-elevated px-3 py-2 text-small text-ink outline-none transition-colors duration-micro placeholder:text-ink-muted focus-visible:border-accent";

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
    <div className={cn("min-w-0", className)}>
      <label htmlFor={htmlFor} className="u-label block text-ink-muted">
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1 text-[11px] text-ink-muted">{hint}</p> : null}
    </div>
  );
}

export function TextInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(INPUT, "mt-2", className)} />;
}

export function TextArea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(INPUT, "mt-2 min-h-[96px] resize-y", className)}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={cn(INPUT, "mt-2", className)}>
      {children}
    </select>
  );
}

export function Checkbox({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label
      className={cn(
        "flex min-h-[40px] cursor-pointer items-center gap-3 border border-line px-3 py-2 text-small text-ink",
        className
      )}
    >
      <input
        {...props}
        type="checkbox"
        className="h-4 w-4 accent-[var(--accent)]"
      />
      {label}
    </label>
  );
}

export function StudioButton({
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger";
}) {
  return (
    <button
      {...props}
      className={cn(
        "u-label inline-flex min-h-[40px] items-center justify-center gap-2 px-4 py-2 transition-colors duration-micro disabled:cursor-wait disabled:opacity-60",
        variant === "primary" &&
          "border border-accent bg-accent text-accent-ink hover:bg-accent-hover",
        variant === "ghost" &&
          "border border-line text-ink-muted hover:border-line-strong hover:text-ink",
        variant === "danger" &&
          "border border-line text-ink-muted hover:border-accent hover:text-accent",
        className
      )}
    />
  );
}

export function Panel({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border border-line", className)}>
      <header className="border-b border-line px-4 py-3">
        <h2 className="u-label text-ink">{title}</h2>
        {description ? (
          <p className="mt-2 max-w-[60ch] text-[12px] text-ink-muted">
            {description}
          </p>
        ) : null}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}
