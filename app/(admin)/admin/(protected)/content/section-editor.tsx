"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { CmsSection } from "@/lib/cms/types";
import type { SectionSchema } from "@/lib/cms/section-schemas";
import { SchemaForm } from "@/components/admin/schema-form";
import type { TagOption } from "@/components/admin/tag-input";
import { StudioButton, TextArea } from "@/components/admin/form";
import { saveSectionAction } from "./actions";

type Locale = "en" | "id";

export function SectionEditor({
  section,
  schema,
  initialEn,
  initialId,
  updatedAt,
  suggestions = {},
}: {
  section: CmsSection;
  schema: SectionSchema;
  initialEn: unknown;
  initialId: unknown;
  updatedAt: string | null;
  suggestions?: Record<string, TagOption[]>;
}) {
  const router = useRouter();
  const [dataEn, setDataEn] = React.useState<unknown>(initialEn);
  const [dataId, setDataId] = React.useState<unknown>(initialId);
  const [locale, setLocale] = React.useState<Locale>("en");
  const [mode, setMode] = React.useState<"form" | "json">(
    schema.advancedOnly ? "json" : "form"
  );
  const [jsonText, setJsonText] = React.useState(() =>
    JSON.stringify(initialEn, null, 2)
  );
  const [jsonError, setJsonError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();
  const [message, setMessage] = React.useState<
    { kind: "ok" | "error"; text: string } | null
  >(null);

  const current = locale === "en" ? dataEn : dataId;
  const setCurrent = (value: unknown) => {
    if (locale === "en") setDataEn(value);
    else setDataId(value);
  };

  const switchLocale = (next: Locale) => {
    setLocale(next);
    setJsonError(null);
    setJsonText(JSON.stringify(next === "en" ? dataEn : dataId, null, 2));
  };

  const showJson = () => {
    setJsonText(JSON.stringify(current, null, 2));
    setJsonError(null);
    setMode("json");
  };

  const onJsonChange = (text: string) => {
    setJsonText(text);
    try {
      const parsed = JSON.parse(text);
      setCurrent(parsed);
      setJsonError(null);
    } catch (error) {
      setJsonError(
        error instanceof Error ? error.message : "That is not valid JSON."
      );
    }
  };

  const onSave = () => {
    if (jsonError) return;
    setMessage(null);
    startTransition(async () => {
      const result = await saveSectionAction({
        section,
        dataEn,
        dataId,
      });
      if (!result.ok) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setMessage({ kind: "ok", text: "Saved. The public cache will refresh." });
      router.refresh();
    });
  };

  return (
    <div>
      <div className="sticky top-[68px] lg:top-0 z-30 -mx-5 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-5 py-3 md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-2">
          {(["en", "id"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => switchLocale(code)}
              className={
                locale === code
                  ? "u-label min-h-[34px] border border-accent bg-accent px-3 text-accent-ink"
                  : "u-label min-h-[34px] border border-line px-3 text-ink-muted hover:text-ink"
              }
            >
              {code === "en" ? "English" : "Indonesian"}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const copy = JSON.parse(
                JSON.stringify(locale === "en" ? dataEn : dataId)
              );
              const nextLocale: Locale = locale === "en" ? "id" : "en";
              if (locale === "en") setDataId(copy);
              else setDataEn(copy);
              setLocale(nextLocale);
              setJsonError(null);
              setJsonText(JSON.stringify(copy, null, 2));
            }}
            className="u-label min-h-[34px] border border-line px-3 text-ink-muted hover:text-ink"
          >
            {locale === "en" ? "Copy EN → ID" : "Copy ID → EN"}
          </button>
          <button
            type="button"
            onClick={() => (mode === "json" ? setMode("form") : showJson())}
            className={
              schema.advancedOnly
                ? "hidden"
                : "u-label min-h-[34px] border border-line px-3 text-ink-muted hover:text-ink"
            }
          >
            {mode === "json" ? "Visual editor" : "Advanced JSON"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {message ? (
            <p
              role="status"
              className={
                message.kind === "error"
                  ? "u-label text-accent"
                  : "u-label text-ink-muted"
              }
            >
              {message.text}
            </p>
          ) : null}
          <StudioButton type="button" onClick={onSave} disabled={pending}>
            {pending ? "Saving…" : "Save section"}
          </StudioButton>
        </div>
      </div>

      <div className="mb-6 max-w-[76ch]">
        <p className="text-small text-ink-muted">{schema.description}</p>
        <p className="u-label mt-2 text-ink-muted">
          {updatedAt
            ? `Last saved ${new Date(updatedAt).toLocaleString("en-GB")}`
            : "Currently served from the static fallback"}
        </p>
      </div>

      {mode === "json" ? (
        <>
          <p className="mb-2 max-w-[72ch] text-small text-ink-muted">
            Edit the raw JSON for this section. The shape is validated only at
            the top level; the public site will show an error if a required
            field is removed.
          </p>
          <TextArea
            value={jsonText}
            onChange={(event) => onJsonChange(event.target.value)}
            rows={28}
            spellCheck={false}
            className="font-mono text-[12px] leading-relaxed"
          />
          {jsonError ? (
            <p role="alert" className="mt-2 text-small text-accent">
              {jsonError}
            </p>
          ) : null}
        </>
      ) : (
        <SchemaForm
          schema={schema}
          value={current}
          onChange={setCurrent}
          suggestions={suggestions}
        />
      )}
    </div>
  );
}
