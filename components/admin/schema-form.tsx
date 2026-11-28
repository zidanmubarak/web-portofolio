"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type {
  FieldSchema,
  SectionSchema,
} from "@/lib/cms/section-schemas";
import {
  Checkbox,
  Field,
  Select,
  StudioButton,
  TextArea,
  TextInput,
} from "./form";
import { TagInput, type TagOption } from "./tag-input";

type JsonRecord = Record<string, unknown>;
type Suggestions = Record<string, TagOption[]>;

export function SchemaForm({
  schema,
  value,
  onChange,
  suggestions = {},
}: {
  schema: SectionSchema;
  value: unknown;
  onChange: (value: unknown) => void;
  suggestions?: Suggestions;
}) {
  if (schema.kind === "object") {
    const record = isRecord(value) ? value : {};
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {(schema.fields ?? []).map((field) => (
          <div
            key={field.key}
            className={cn(
              "min-w-0",
              (field.kind === "textarea" ||
                field.kind === "lines" ||
                field.kind === "array" ||
                field.kind === "object") &&
                "md:col-span-2"
            )}
          >
            <FieldEditor
              field={field}
              value={record[field.key]}
              suggestions={suggestions}
              onChange={(next) =>
                onChange({ ...record, [field.key]: next })
              }
            />
          </div>
        ))}
      </div>
    );
  }

  const items = Array.isArray(value) ? value : [];
  return (
    <ArrayEditor
      field={{
        key: "items",
        label: schema.label,
        kind: "array",
        itemFields: schema.itemFields ?? [],
        itemLabelKeys: schema.itemLabelKeys,
        addLabel: schema.addLabel,
        newItem: schema.newItem,
      }}
      value={items}
      suggestions={suggestions}
      onChange={(next) => onChange(next)}
      root
    />
  );
}

function FieldEditor({
  field,
  value,
  onChange,
  suggestions,
}: {
  field: FieldSchema;
  value: unknown;
  onChange: (value: unknown) => void;
  suggestions: Suggestions;
}) {
  const id = React.useId();

  if (field.kind === "checkbox") {
    return (
      <Checkbox
        label={field.label}
        checked={Boolean(value)}
        onChange={(event) => onChange(event.target.checked)}
      />
    );
  }

  if (field.kind === "object") {
    const record = isRecord(value) ? value : {};
    return (
      <fieldset className="border border-line p-3">
        <legend className="u-label px-1 text-ink-muted">{field.label}</legend>
        <div className="grid gap-4 md:grid-cols-2">
          {(field.fields ?? []).map((child) => (
            <FieldEditor
              key={child.key}
              field={child}
              value={record[child.key]}
              suggestions={suggestions}
              onChange={(next) =>
                onChange({ ...record, [child.key]: next })
              }
            />
          ))}
        </div>
      </fieldset>
    );
  }

  if (field.kind === "array") {
    const items = Array.isArray(value) ? value : [];
    return (
      <ArrayEditor
        field={field}
        value={items}
        suggestions={suggestions}
        onChange={(next) => onChange(next)}
      />
    );
  }

  if (field.kind === "lines") {
    const list = Array.isArray(value) ? value : [];

    if (field.combo) {
      return (
        <Field label={field.label} htmlFor={id} hint={field.hint}>
          <TagInput
            value={list.map((item) => String(item))}
            onChange={(next) => onChange(next)}
            options={suggestions[field.key] ?? []}
          />
        </Field>
      );
    }

    return (
      <Field label={field.label} htmlFor={id} hint={field.hint}>
        <TextArea
          id={id}
          rows={field.rows ?? 4}
          value={list.map((item) => String(item)).join("\n")}
          onChange={(event) => onChange(event.target.value.split("\n"))}
        />
      </Field>
    );
  }

  if (field.kind === "textarea") {
    return (
      <Field label={field.label} htmlFor={id} hint={field.hint}>
        <TextArea
          id={id}
          rows={field.rows ?? 4}
          value={stringValue(value)}
          onChange={(event) => onChange(event.target.value)}
        />
      </Field>
    );
  }

  if (field.kind === "number") {
    return (
      <Field label={field.label} htmlFor={id} hint={field.hint}>
        <TextInput
          id={id}
          type="number"
          step="any"
          value={value === undefined || value === null ? "" : String(value)}
          onChange={(event) =>
            onChange(
              event.target.value === "" ? undefined : Number(event.target.value)
            )
          }
        />
      </Field>
    );
  }

  if (field.kind === "select") {
    return (
      <Field label={field.label} htmlFor={id} hint={field.hint}>
        <Select
          id={id}
          value={stringValue(value)}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">—</option>
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </Field>
    );
  }

  return (
    <Field label={field.label} htmlFor={id} hint={field.hint}>
      <TextInput
        id={id}
        value={stringValue(value)}
        placeholder={field.placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

function ArrayEditor({
  field,
  value,
  onChange,
  suggestions,
  root = false,
}: {
  field: FieldSchema;
  value: unknown[];
  onChange: (value: unknown[]) => void;
  suggestions: Suggestions;
  root?: boolean;
}) {
  const add = () => {
    const next = isRecord(field.newItem)
      ? { ...field.newItem }
      : {};
    if (!("id" in next) || !next.id) {
      const seed = String(
        next.label ?? next.title ?? next.name ?? next.role ?? "item"
      );
      const base = slugify(seed) || "item";
      let candidate = base;
      let suffix = 2;
      const used = new Set(
        value
          .map((entry) => (isRecord(entry) ? entry.id : undefined))
          .filter((id): id is string => typeof id === "string")
      );
      while (used.has(candidate)) {
        candidate = `${base}-${suffix}`;
        suffix += 1;
      }
      next.id = candidate;
    }
    if (!("index" in next) || !next.index) {
      next.index = String(value.length + 1).padStart(2, "0");
    }
    onChange([...value, next]);
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className={cn("space-y-3", !root && "border border-line p-3")}>
      {!root ? (
        <p className="u-label text-ink-muted">{field.label}</p>
      ) : null}

      {value.map((item, index) => {
        const record = isRecord(item) ? item : {};
        const title =
          field.itemLabelKeys
            ?.map((key) => record[key])
            .find((entry) => typeof entry === "string" && entry.trim()) ??
          `Item ${index + 1}`;

        return (
          <details
            key={`${String(record.id ?? "item")}-${index}`}
            className="group border border-line bg-surface"
            open={value.length <= 2}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2">
              <span className="u-label text-ink">
                {String(title)}
                <span className="ml-2 text-ink-muted">#{index + 1}</span>
              </span>
              <span className="u-label text-ink-muted group-open:hidden">
                Open
              </span>
              <span className="u-label hidden text-ink-muted group-open:inline">
                Close
              </span>
            </summary>

            <div className="border-t border-line p-3">
              <div className="grid gap-4 md:grid-cols-2">
                {(field.itemFields ?? []).map((child) => (
                  <FieldEditor
                    key={child.key}
                    field={child}
                    value={record[child.key]}
                    suggestions={suggestions}
                    onChange={(next) =>
                      onChange(
                        value.map((entry, entryIndex) =>
                          entryIndex === index
                            ? { ...record, [child.key]: next }
                            : entry
                        )
                      )
                    }
                  />
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
                <StudioButton
                  type="button"
                  variant="ghost"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                >
                  Move up
                </StudioButton>
                <StudioButton
                  type="button"
                  variant="ghost"
                  onClick={() => move(index, 1)}
                  disabled={index === value.length - 1}
                >
                  Move down
                </StudioButton>
                <StudioButton
                  type="button"
                  variant="danger"
                  onClick={() =>
                    onChange(value.filter((_, entryIndex) => entryIndex !== index))
                  }
                >
                  Remove
                </StudioButton>
              </div>
            </div>
          </details>
        );
      })}

      <StudioButton type="button" variant="ghost" onClick={add}>
        {field.addLabel ?? "Add item"} +
      </StudioButton>
    </div>
  );
}

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string {
  if (value === undefined || value === null) return "";
  return String(value);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
