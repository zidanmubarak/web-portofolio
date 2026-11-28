import { z } from "zod";

const localizedCopy = z.object({
  title: z.string().min(1, "Title is required").max(140),
  categoryLabel: z.string().max(80).default(""),
  role: z.string().max(180).default(""),
  team: z.string().max(240).default(""),
  summary: z.string().max(600).default(""),
  resultLine: z.string().max(240).default(""),
  description: z.string().max(2400).default(""),
  highlights: z.array(z.string().max(600)).max(24).default([]),
  imageAlt: z.string().max(400).default(""),
  figure: z
    .object({
      caption: z.string().max(600).default(""),
      label: z.string().max(160).default(""),
    })
    .optional(),
});

const links = z
  .object({
    live: z.string().max(600).optional(),
    repo: z.string().max(600).optional(),
    hfModel: z.string().max(600).optional(),
    hfSpace: z.string().max(600).optional(),
    pypi: z.string().max(600).optional(),
    docs: z.string().max(600).optional(),
    publication: z.string().max(600).optional(),
  })
  .default({});

const image = z
  .object({
    path: z.string().max(1000).optional(),
    width: z.number().int().positive().max(20000).optional(),
    height: z.number().int().positive().max(20000).optional(),
    status: z
      .enum(["available", "needs-capture", "generated", "missing"])
      .default("missing"),
    aspect: z.string().max(20).default("16/10"),
    note: z.string().max(600).optional(),
  })
  .default({ status: "missing", aspect: "16/10" });

export const projectInputSchema = z.object({
  id: z.string().min(1).optional(),
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(90)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  sort_order: z.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(true),
  selected: z.boolean().default(true),
  featured: z.boolean().default(false),
  year: z.string().max(20).default(""),
  period: z.string().max(80).optional(),
  category: z.enum(["ai-ml", "web", "data", "research"]),
  stack: z.array(z.string().max(80)).max(40).default([]),
  links,
  image,
  content_en: localizedCopy,
  content_id: localizedCopy,
  case_study: z.string().max(120).optional(),
  sources: z.array(z.string().max(120)).max(40).default([]),
  verification: z
    .object({
      verified: z.boolean().default(true),
      sources: z.array(z.string()).default([]),
      note: z.string().max(1000).optional(),
    })
    .default({ verified: true, sources: [] }),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;

export function emptyProjectInput(): ProjectInput {
  return {
    slug: "",
    sort_order: 0,
    published: true,
    selected: true,
    featured: false,
    year: new Date().getFullYear().toString(),
    period: "",
    category: "ai-ml",
    stack: [],
    links: {},
    image: { status: "missing", aspect: "16/10" },
    content_en: {
      title: "",
      categoryLabel: "",
      role: "",
      team: "",
      summary: "",
      resultLine: "",
      description: "",
      highlights: [],
      imageAlt: "",
    },
    content_id: {
      title: "",
      categoryLabel: "",
      role: "",
      team: "",
      summary: "",
      resultLine: "",
      description: "",
      highlights: [],
      imageAlt: "",
    },
    case_study: "",
    sources: [],
    verification: { verified: true, sources: [] },
  };
}
