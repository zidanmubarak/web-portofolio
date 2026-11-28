"use client";

import * as React from "react";
import NextImage from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { ProjectInput } from "@/lib/cms/project-schema";
import type { ProjectFormOptions } from "@/lib/cms/project-form-options";
import type { CmsProjectCopy } from "@/lib/cms/types";
import { TagInput } from "@/components/admin/tag-input";
import {
  Checkbox,
  Field,
  Panel,
  Select,
  StudioButton,
  TextArea,
  TextInput,
} from "@/components/admin/form";
import { deleteProjectAction, saveProjectAction } from "./actions";

type Locale = "en" | "id";

const LINK_LABELS: { key: keyof ProjectInput["links"]; label: string }[] = [
  { key: "live", label: "Live site" },
  { key: "repo", label: "Repository" },
  { key: "hfModel", label: "Hugging Face model" },
  { key: "hfSpace", label: "Hugging Face space" },
  { key: "pypi", label: "PyPI" },
  { key: "docs", label: "Docs" },
  { key: "publication", label: "Publication" },
];

export function ProjectEditor({
  initial,
  options,
}: {
  initial: ProjectInput;
  options: ProjectFormOptions;
}) {
  const router = useRouter();
  const [state, setState] = React.useState<ProjectInput>(initial);
  const [locale, setLocale] = React.useState<Locale>("en");
  const [pending, setPending] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [message, setMessage] = React.useState<
    { kind: "ok" | "error"; text: string } | null
  >(null);

  const update = <K extends keyof ProjectInput>(
    key: K,
    value: ProjectInput[K]
  ) => setState((current) => ({ ...current, [key]: value }));

  const copy = locale === "en" ? state.content_en : state.content_id;
  const updateCopy = (
    key: keyof CmsProjectCopy,
    value: string | string[] | { caption: string; label: string }
  ) =>
    setState((current) => ({
      ...current,
      [locale === "en" ? "content_en" : "content_id"]: {
        ...(locale === "en" ? current.content_en : current.content_id),
        [key]: value,
      } as CmsProjectCopy,
    }));

  const updateLink = (key: keyof ProjectInput["links"], value: string) =>
    setState((current) => ({
      ...current,
      links: { ...current.links, [key]: value },
    }));

  const updateImage = (patch: Partial<ProjectInput["image"]>) =>
    setState((current) => ({
      ...current,
      image: { ...current.image, ...patch },
    }));

  const onSave = async () => {
    setPending(true);
    setMessage(null);
    const payload: ProjectInput = {
      ...state,
      stack: state.stack.map((item) => item.trim()).filter(Boolean),
      sources: state.sources.map((item) => item.trim()).filter(Boolean),
      content_en: {
        ...state.content_en,
        highlights: state.content_en.highlights
          .map((item) => item.trim())
          .filter(Boolean),
      },
      content_id: {
        ...state.content_id,
        highlights: state.content_id.highlights
          .map((item) => item.trim())
          .filter(Boolean),
      },
    };
    const result = await saveProjectAction(payload);
    setPending(false);
    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    setMessage({ kind: "ok", text: "Saved. The public cache will refresh." });
    if (!state.id && result.id) {
      router.replace(`/admin/projects/${result.id}`);
    }
    router.refresh();
  };

  const onDelete = async () => {
    if (!state.id) return;
    if (!window.confirm(`Delete ${state.content_en.title || state.slug}? This cannot be undone.`)) {
      return;
    }
    setPending(true);
    const result = await deleteProjectAction(state.id);
    setPending(false);
    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    router.replace("/admin/projects");
    router.refresh();
  };

  const onUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage(null);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-");
      const objectPath = `projects/${Date.now()}-${safeName}`;
      const supabase = createClient();
      const { error } = await supabase.storage
        .from("media")
        .upload(objectPath, file, {
          cacheControl: "31536000",
          contentType: file.type,
          upsert: false,
        });
      if (error) throw error;

      const { data } = supabase.storage.from("media").getPublicUrl(objectPath);
      const dimensions = await readImageDimensions(file);

      updateImage({
        path: data.publicUrl,
        width: dimensions.width,
        height: dimensions.height,
        status: "available",
      });
      setMessage({ kind: "ok", text: "Image uploaded." });
    } catch (error) {
      setMessage({
        kind: "error",
        text: error instanceof Error ? error.message : "Upload failed.",
      });
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="pb-24">
      <div className="sticky top-[68px] lg:top-0 z-30 -mx-5 mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-5 py-3 md:-mx-8 md:px-8">
        <div>
          <p className="u-label text-ink-muted">
            {state.id ? "Edit project" : "New project"}
          </p>
          <h1 className="u-display mt-1 text-heading text-ink">
            {state.content_en.title || state.slug || "Untitled"}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {state.id && state.slug ? (
            <a
              href={`/work/${state.slug}`}
              target="_blank"
              rel="noreferrer"
              className="u-label mr-2 text-ink-muted hover:text-ink"
            >
              Preview ↗
            </a>
          ) : null}
          {message ? (
            <p
              role="status"
              className={
                message.kind === "error"
                  ? "u-label mr-2 text-accent"
                  : "u-label mr-2 text-ink-muted"
              }
            >
              {message.text}
            </p>
          ) : null}
          {state.id ? (
            <StudioButton variant="danger" type="button" onClick={onDelete}>
              Delete
            </StudioButton>
          ) : null}
          <StudioButton type="button" onClick={onSave} disabled={pending}>
            {pending ? "Saving…" : "Save project"}
          </StudioButton>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Panel
            title="Story"
            description="English is the primary locale. Switch to Indonesian after the English copy is final; both are stored in the same row."
          >
            <div className="mb-5 flex gap-2">
              {(["en", "id"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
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
                  const target = locale === "en" ? "id" : "en";
                  setState((current) => ({
                    ...current,
                    [target === "id" ? "content_id" : "content_en"]: {
                      ...(locale === "en"
                        ? current.content_en
                        : current.content_id),
                    },
                  }));
                  setLocale(target);
                }}
                className="u-label ml-auto min-h-[34px] border border-line px-3 text-ink-muted hover:text-ink"
              >
                {locale === "en" ? "Copy EN → ID" : "Copy ID → EN"}
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Title" htmlFor="project-title">
                <TextInput
                  id="project-title"
                  value={copy.title}
                  onChange={(event) => updateCopy("title", event.target.value)}
                />
              </Field>
              <Field label="Category label" htmlFor="project-category-label">
                <TextInput
                  id="project-category-label"
                  value={copy.categoryLabel ?? ""}
                  onChange={(event) =>
                    updateCopy("categoryLabel", event.target.value)
                  }
                />
              </Field>
              <Field label="Role" htmlFor="project-role">
                <TextInput
                  id="project-role"
                  value={copy.role ?? ""}
                  onChange={(event) => updateCopy("role", event.target.value)}
                />
              </Field>
              <Field label="Team / context" htmlFor="project-team">
                <TextInput
                  id="project-team"
                  value={copy.team ?? ""}
                  onChange={(event) => updateCopy("team", event.target.value)}
                />
              </Field>
            </div>

            <Field label="Summary" htmlFor="project-summary" className="mt-4">
              <TextArea
                id="project-summary"
                rows={3}
                value={copy.summary ?? ""}
                onChange={(event) => updateCopy("summary", event.target.value)}
              />
            </Field>

            <Field
              label="Result line"
              htmlFor="project-result"
              hint="One measured result, shown under the title."
              className="mt-4"
            >
              <TextInput
                id="project-result"
                value={copy.resultLine ?? ""}
                onChange={(event) =>
                  updateCopy("resultLine", event.target.value)
                }
              />
            </Field>

            <Field
              label="Description"
              htmlFor="project-description"
              className="mt-4"
            >
              <TextArea
                id="project-description"
                rows={5}
                value={copy.description ?? ""}
                onChange={(event) =>
                  updateCopy("description", event.target.value)
                }
              />
            </Field>

            <Field
              label="Highlights"
              htmlFor="project-highlights"
              hint="One per line. These appear on the project page."
              className="mt-4"
            >
              <TextArea
                id="project-highlights"
                rows={6}
                value={(copy.highlights ?? []).join("\n")}
                onChange={(event) =>
                  updateCopy("highlights", event.target.value.split("\n"))
                }
              />
            </Field>

            <Field
              label="Image alt text"
              htmlFor="project-image-alt"
              className="mt-4"
            >
              <TextInput
                id="project-image-alt"
                value={copy.imageAlt ?? ""}
                onChange={(event) =>
                  updateCopy("imageAlt", event.target.value)
                }
              />
            </Field>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Figure label" htmlFor="project-figure-label">
                <TextInput
                  id="project-figure-label"
                  value={copy.figure?.label ?? ""}
                  onChange={(event) =>
                    updateCopy("figure", {
                      label: event.target.value,
                      caption: copy.figure?.caption ?? "",
                    })
                  }
                />
              </Field>
              <Field label="Figure caption" htmlFor="project-figure-caption">
                <TextInput
                  id="project-figure-caption"
                  value={copy.figure?.caption ?? ""}
                  onChange={(event) =>
                    updateCopy("figure", {
                      label: copy.figure?.label ?? "",
                      caption: event.target.value,
                    })
                  }
                />
              </Field>
            </div>
          </Panel>

          <Panel
            title="Shared details"
            description="These values are language-neutral: they structure the card, the index and the case-study handoff."
          >
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="URL slug" htmlFor="project-slug">
                <TextInput
                  id="project-slug"
                  value={state.slug}
                  onChange={(event) =>
                    update("slug", event.target.value.toLowerCase())
                  }
                />
              </Field>
              <Field label="Year" htmlFor="project-year">
                <TextInput
                  id="project-year"
                  value={state.year}
                  onChange={(event) => update("year", event.target.value)}
                />
              </Field>
              <Field label="Period" htmlFor="project-period">
                <TextInput
                  id="project-period"
                  value={state.period ?? ""}
                  onChange={(event) => update("period", event.target.value)}
                />
              </Field>
              <Field label="Category" htmlFor="project-category">
                <Select
                  id="project-category"
                  value={state.category}
                  onChange={(event) =>
                    update("category", event.target.value as ProjectInput["category"])
                  }
                >
                  <option value="ai-ml">Machine learning</option>
                  <option value="web">Web application</option>
                  <option value="data">Data science</option>
                  <option value="research">Research</option>
                </Select>
              </Field>
              <Field label="Sort order" htmlFor="project-order">
                <TextInput
                  id="project-order"
                  type="number"
                  min={0}
                  value={state.sort_order}
                  onChange={(event) =>
                    update("sort_order", Number(event.target.value) || 0)
                  }
                />
              </Field>
              <Field label="Case study page" htmlFor="project-case">
                <Select
                  id="project-case"
                  value={state.case_study ?? ""}
                  onChange={(event) => update("case_study", event.target.value)}
                >
                  <option value="">No case-study page</option>
                  {options.caseStudyOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <Field
              label="Stack"
              hint="Pick an existing tool or type a new one."
              className="mt-4"
            >
              <TagInput
                value={state.stack}
                onChange={(next) => update("stack", next)}
                options={options.stackOptions}
                placeholder="Add a tool…"
              />
            </Field>

            <details className="mt-4 border border-line p-3">
              <summary className="u-label cursor-pointer text-ink-muted">
                Advanced · provenance
              </summary>
              <p className="mt-2 text-[12px] text-ink-muted">
                Source ids point at the Sources registry. They are internal
                audit data and are not shown on the public project page.
              </p>
              <Field
                label="Source ids"
                htmlFor="project-sources"
                className="mt-3"
              >
                <TextArea
                  id="project-sources"
                  rows={3}
                  value={state.sources.join("\n")}
                  onChange={(event) =>
                    update("sources", event.target.value.split("\n"))
                  }
                />
              </Field>
            </details>
          </Panel>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <Panel title="Publishing">
            <div className="space-y-2">
              <Checkbox
                label="Published"
                checked={state.published}
                onChange={(event) => update("published", event.target.checked)}
              />
              <Checkbox
                label="Selected Work"
                checked={state.selected}
                onChange={(event) => update("selected", event.target.checked)}
              />
              <Checkbox
                label="Featured"
                checked={state.featured}
                onChange={(event) => update("featured", event.target.checked)}
              />
            </div>
          </Panel>

          <Panel
            title="Cover image"
            description="Uploads go to the public `media` bucket. Use a real capture or a designed cover; never a fake screenshot."
          >
            {state.image.path ? (
              <NextImage
                src={state.image.path}
                alt=""
                width={state.image.width ?? 1200}
                height={state.image.height ?? 700}
                unoptimized
                className="mb-4 h-auto w-full border border-line object-cover"
              />
            ) : (
              <div className="mb-4 flex aspect-[16/10] items-center justify-center border border-dashed border-line text-[11px] text-ink-muted">
                No image
              </div>
            )}

            <label
              htmlFor="project-image-file"
              className="u-label flex min-h-[40px] cursor-pointer items-center justify-center border border-line px-3 text-ink-muted transition-colors duration-micro hover:border-line-strong hover:text-ink"
            >
              {uploading ? "Uploading…" : "Upload image"}
            </label>
            <input
              id="project-image-file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
              onChange={onUpload}
              disabled={uploading}
              className="sr-only"
            />

            <Field label="Path or URL" htmlFor="project-image-path" className="mt-4">
              <TextInput
                id="project-image-path"
                value={state.image.path ?? ""}
                onChange={(event) => updateImage({ path: event.target.value })}
              />
            </Field>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Field label="Width" htmlFor="project-image-width">
                <TextInput
                  id="project-image-width"
                  type="number"
                  min={1}
                  value={state.image.width ?? ""}
                  onChange={(event) =>
                    updateImage({
                      width: Number(event.target.value) || undefined,
                    })
                  }
                />
              </Field>
              <Field label="Height" htmlFor="project-image-height">
                <TextInput
                  id="project-image-height"
                  type="number"
                  min={1}
                  value={state.image.height ?? ""}
                  onChange={(event) =>
                    updateImage({
                      height: Number(event.target.value) || undefined,
                    })
                  }
                />
              </Field>
            </div>

            <Field label="Status" htmlFor="project-image-status" className="mt-4">
              <Select
                id="project-image-status"
                value={state.image.status}
                onChange={(event) =>
                  updateImage({
                    status: event.target.value as ProjectInput["image"]["status"],
                  })
                }
              >
                <option value="available">Available</option>
                <option value="generated">Generated visual</option>
                <option value="needs-capture">Needs capture</option>
                <option value="missing">Missing</option>
              </Select>
            </Field>

            <Field label="Aspect" htmlFor="project-image-aspect" className="mt-4">
              <TextInput
                id="project-image-aspect"
                value={state.image.aspect ?? "16/10"}
                onChange={(event) => updateImage({ aspect: event.target.value })}
              />
            </Field>
          </Panel>

          <Panel title="Links">
            <div className="space-y-3">
              {LINK_LABELS.map(({ key, label }) => (
                <Field key={key} label={label} htmlFor={`project-link-${key}`}>
                  <TextInput
                    id={`project-link-${key}`}
                    value={state.links[key] ?? ""}
                    onChange={(event) => updateLink(key, event.target.value)}
                  />
                </Field>
              ))}
            </div>
          </Panel>

          <Panel title="Verification · internal">
            <p className="mb-3 text-[12px] text-ink-muted">
              This is an audit note for you. It is not rendered on the public
              site.
            </p>
            <Checkbox
              label="Verified against a source"
              checked={state.verification.verified}
              onChange={(event) =>
                update("verification", {
                  ...state.verification,
                  verified: event.target.checked,
                })
              }
            />
            <Field label="Note" htmlFor="project-verification-note" className="mt-3">
              <TextArea
                id="project-verification-note"
                rows={3}
                value={state.verification.note ?? ""}
                onChange={(event) =>
                  update("verification", {
                    ...state.verification,
                    note: event.target.value,
                  })
                }
              />
            </Field>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function readImageDimensions(file: File) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      reject(new Error("Could not read the image dimensions."));
      URL.revokeObjectURL(url);
    };
    image.src = url;
  });
}
