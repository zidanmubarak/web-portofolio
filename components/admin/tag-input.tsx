"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type TagOption = { value: string; label: string };

/**
 * Chip input with clickable suggestions. Values remain free text, so a new tag
 * can still be typed; existing tags are one click away.
 */
export function TagInput({
  value,
  onChange,
  options = [],
  placeholder = "Type and press Enter",
  className,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  options?: TagOption[];
  placeholder?: string;
  className?: string;
}) {
  const [draft, setDraft] = React.useState("");
  const inputId = React.useId();

  const labelFor = (tag: string) =>
    options.find((option) => option.value === tag)?.label ?? tag;

  const add = (raw: string) => {
    const tag = raw.trim();
    if (!tag) return;
    if (!value.includes(tag)) onChange([...value, tag]);
    setDraft("");
  };

  const remove = (tag: string) => {
    onChange(value.filter((entry) => entry !== tag));
  };

  const visibleOptions = options
    .filter((option) => !value.includes(option.value))
    .filter((option) =>
      draft
        ? option.label.toLowerCase().includes(draft.toLowerCase()) ||
          option.value.toLowerCase().includes(draft.toLowerCase())
        : true
    )
    .slice(0, 10);

  return (
    <div className={cn("mt-2 border border-line bg-surface-elevated p-2", className)}>
      <div className="flex flex-wrap items-center gap-2">
        {value.map((tag) => (
          <span
            key={tag}
            className="u-label inline-flex min-h-[30px] items-center gap-2 border border-line-strong bg-surface px-2 text-ink"
          >
            {labelFor(tag)}
            <button
              type="button"
              onClick={() => remove(tag)}
              className="text-ink-muted hover:text-accent"
              aria-label={`Remove ${labelFor(tag)}`}
            >
              ×
            </button>
          </span>
        ))}
        <label htmlFor={inputId} className="sr-only">
          Add tag
        </label>
        <input
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              add(draft);
            }
            if (event.key === "Backspace" && draft === "" && value.length > 0) {
              remove(value[value.length - 1]);
            }
          }}
          onBlur={() => add(draft)}
          placeholder={placeholder}
          className="min-h-[34px] min-w-[180px] flex-1 bg-transparent px-1 text-small text-ink outline-none placeholder:text-ink-muted"
        />
      </div>

      {visibleOptions.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1 border-t border-line pt-2">
          <span className="u-label mr-1 self-center text-ink-muted">Pick:</span>
          {visibleOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => add(option.value)}
              className="u-label min-h-[28px] border border-line px-2 text-ink-muted transition-colors duration-micro hover:border-line-strong hover:text-ink"
            >
              + {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
