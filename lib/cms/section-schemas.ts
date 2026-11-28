export type FieldKind =
  | "text"
  | "textarea"
  | "number"
  | "checkbox"
  | "select"
  | "lines"
  | "object"
  | "array";

export type FieldSchema = {
  key: string;
  label: string;
  kind: FieldKind;
  hint?: string;
  placeholder?: string;
  rows?: number;
  options?: { value: string; label: string }[];
  /** Render a tag input with suggestions instead of a plain textarea. */
  combo?: boolean;
  fields?: FieldSchema[];
  itemFields?: FieldSchema[];
  itemLabelKeys?: string[];
  addLabel?: string;
  newItem?: Record<string, unknown>;
};

export type SectionSchema = {
  kind: "object" | "array";
  label: string;
  description: string;
  /** JSON-only sections (case studies, provenance) keep the visual form out. */
  advancedOnly?: boolean;
  fields?: FieldSchema[];
  itemFields?: FieldSchema[];
  itemLabelKeys?: string[];
  addLabel?: string;
  newItem?: Record<string, unknown>;
};

const text = (key: string, label: string, hint?: string): FieldSchema => ({
  key,
  label,
  kind: "text",
  hint,
});

const area = (key: string, label: string, rows = 4, hint?: string): FieldSchema => ({
  key,
  label,
  kind: "textarea",
  rows,
  hint,
});

const lines = (
  key: string,
  label: string,
  hint = "One item per line.",
  combo = false
): FieldSchema => ({
  key,
  label,
  kind: "lines",
  hint,
  combo,
});

const number = (key: string, label: string, hint?: string): FieldSchema => ({
  key,
  label,
  kind: "number",
  hint,
});

const bool = (key: string, label: string): FieldSchema => ({
  key,
  label,
  kind: "checkbox",
});

const select = (
  key: string,
  label: string,
  options: { value: string; label: string }[],
  hint?: string
): FieldSchema => ({ key, label, kind: "select", options, hint });

const object = (
  key: string,
  label: string,
  fields: FieldSchema[]
): FieldSchema => ({ key, label, kind: "object", fields });

const array = (
  key: string,
  label: string,
  itemFields: FieldSchema[],
  itemLabelKeys: string[],
  newItem: Record<string, unknown>,
  addLabel = "Add item"
): FieldSchema => ({
  key,
  label,
  kind: "array",
  itemFields,
  itemLabelKeys,
  newItem,
  addLabel,
});

const period = object("period", "Period", [
  text("start", "Start", "YYYY-MM or YYYY"),
  text("end", "End", "Empty when ongoing"),
  bool("current", "Current"),
  text("label", "Display label", "May 2026 - Jul 2026"),
]);

export const SECTION_SCHEMAS = {
  profile: {
    kind: "object",
    label: "Profile",
    description:
      "Identity, positioning, biography, location, availability, languages and the numbers shown in About.",
    fields: [
      text("name", "Full name"),
      text("preferredName", "Preferred name"),
      text("handle", "Handle"),
      text("role", "Role"),
      text("roleShort", "Short role"),
      text("email", "Email"),
      lines("headline", "Headline", "One line per display line."),
      area("oneLiner", "One-liner", 3, "The lead sentence under About."),
      lines("about", "About paragraphs", "One paragraph per line."),
      object("location", "Location", [
        text("city", "City"),
        text("region", "Region"),
        text("country", "Country"),
        text("countryCode", "Country code"),
        text("timezone", "IANA timezone"),
        text("timezoneLabel", "Timezone label"),
        object("coordinates", "Coordinates", [
          number("lat", "Latitude"),
          number("lng", "Longitude"),
        ]),
      ]),
      object("availability", "Availability", [
        bool("open", "Open to work"),
        text("label", "Label"),
        lines("kinds", "Kinds"),
      ]),
      array(
        "languages",
        "Languages",
        [
          text("language", "Language"),
          text("level", "Level"),
          area("note", "Note", 2),
        ],
        ["language"],
        { language: "", level: "" },
        "Add language"
      ),
      array(
        "metrics",
        "Numbers",
        [
          number("value", "Value"),
          number("decimals", "Decimals"),
          text("prefix", "Prefix"),
          text("suffix", "Suffix"),
          text("label", "Label"),
          text("context", "Context"),
          bool("hero", "Show in hero"),
        ],
        ["label", "value"],
        { value: 0, label: "" },
        "Add number"
      ),
    ],
  },

  links: {
    kind: "array",
    label: "Links",
    description:
      "Public contact points. Primary links are the ones a recruiter should use.",
    itemFields: [
      text("label", "Label"),
      text("href", "URL", "mailto:… is allowed"),
      text("handle", "Handle"),
      select("icon", "Icon", [
        { value: "linkedin", label: "LinkedIn" },
        { value: "github", label: "GitHub" },
        { value: "huggingface", label: "Hugging Face" },
        { value: "mail", label: "Email" },
        { value: "pypi", label: "PyPI" },
        { value: "document", label: "Document" },
      ]),
      bool("primary", "Primary"),
      text("description", "Description"),
    ],
    itemLabelKeys: ["label"],
    addLabel: "Add link",
    newItem: {
      label: "",
      href: "",
      icon: "document",
      primary: false,
    },
  },

  services: {
    kind: "array",
    label: "Services",
    description:
      "The four work areas. Proof picks a real project or role from the site.",
    itemFields: [
      text("title", "Title"),
      text("tagline", "Tagline"),
      area("description", "Description", 4),
      lines("capabilities", "Capabilities"),
      lines("proof", "Proof", "Pick projects or roles.", true),
    ],
    itemLabelKeys: ["title"],
    addLabel: "Add service",
    newItem: {
      title: "",
      tagline: "",
      description: "",
      capabilities: [],
      proof: [],
    },
  },

  experience: {
    kind: "array",
    label: "Experience",
    description:
      "Reverse chronological. The Record accordion reads role, organisation, period, summary and highlights.",
    itemFields: [
      text("role", "Role"),
      text("organisation", "Organisation"),
      text("organisationNote", "Organisation note"),
      select("type", "Type", [
        { value: "internship", label: "Internship" },
        { value: "part-time", label: "Part-time" },
        { value: "scholarship", label: "Scholarship" },
        { value: "award", label: "Award" },
        { value: "freelance", label: "Freelance" },
      ]),
      text("typeLabel", "Type label"),
      text("location", "Location"),
      select("arrangement", "Arrangement", [
        { value: "on-site", label: "On-site" },
        { value: "remote", label: "Remote" },
      ]),
      period,
      area("summary", "Summary", 3),
      lines("highlights", "Highlights"),
      lines("tags", "Tags", "Pick an existing tag or type a new one.", true),
      text("link", "Link"),
    ],
    itemLabelKeys: ["role", "organisation"],
    addLabel: "Add experience",
    newItem: {
      role: "",
      organisation: "",
      type: "internship",
      typeLabel: "Internship",
      location: "",
      arrangement: "on-site",
      period: { start: "", end: "", current: false, label: "" },
      summary: "",
      highlights: [],
      tags: [],
    },
  },

  education: {
    kind: "array",
    label: "Education",
    description: "The degree entry, grade, thesis and notes.",
    itemFields: [
      text("institution", "Institution"),
      text("institutionShort", "Short institution"),
      text("degree", "Degree"),
      text("field", "Field"),
      text("location", "Location"),
      period,
      object("grade", "Grade", [text("label", "Label"), text("value", "Value")]),
      area("thesis", "Thesis", 3),
      lines("notes", "Notes"),
    ],
    itemLabelKeys: ["institutionShort", "institution"],
    addLabel: "Add education",
    newItem: {
      institution: "",
      institutionShort: "",
      degree: "",
      field: "",
      location: "",
      period: { start: "", end: "", current: false, label: "" },
      notes: [],
    },
  },

  certifications: {
    kind: "array",
    label: "Certifications",
    description:
      "Certifications, awards and publications. The image is the scan shown on hover.",
    itemFields: [
      select("kind", "Kind", [
        { value: "certification", label: "Certification" },
        { value: "award", label: "Award" },
        { value: "publication", label: "Publication" },
      ]),
      text("title", "Title"),
      text("issuer", "Issuer"),
      text("date", "Sort date", "YYYY-MM or YYYY-MM-DD"),
      text("displayDate", "Display date"),
      text("level", "Level"),
      text("validUntil", "Valid until"),
      text("credentialId", "Credential id"),
      text("url", "URL"),
      object("image", "Certificate image", [
        text("src", "Source"),
        number("width", "Width"),
        number("height", "Height"),
      ]),
      area("summary", "Summary", 3),
      lines("skills", "Skills", "Pick an existing tag or type a new one.", true),
    ],
    itemLabelKeys: ["title"],
    addLabel: "Add credential",
    newItem: {
      kind: "certification",
      title: "",
      issuer: "",
      date: "",
      displayDate: "",
      skills: [],
    },
  },

  stack: {
    kind: "object",
    label: "Stack",
    description:
      "Tools grouped by category. `slug` is the simple-icons slug; evidence points at a project or role.",
    fields: [
      array(
        "categories",
        "Categories",
        [text("label", "Label")],
        ["label"],
        { label: "" },
        "Add category"
      ),
      array(
        "items",
        "Tools",
        [
          text("name", "Name"),
          text("slug", "simple-icons slug"),
          bool("primary", "Primary"),
          select("category", "Category", [
            { value: "ml", label: "Machine learning" },
            { value: "data", label: "Data" },
            { value: "web", label: "Web" },
            { value: "deployment", label: "Deployment" },
            { value: "tools", label: "Tools" },
          ]),
          lines("evidence", "Evidence", "Pick projects or roles.", true),
          area("note", "Note", 2),
        ],
        ["name"],
        {
          name: "",
          slug: "",
          primary: false,
          category: "tools",
          evidence: [],
        },
        "Add tool"
      ),
    ],
  },

  case_studies: {
    kind: "object",
    label: "Case studies",
    description:
      "Long-form blocks for the Jawi case study. This stays in Advanced JSON because the block model is deep; leave it alone unless you are changing the story.",
    advancedOnly: true,
    fields: [],
  },

  sources: {
    kind: "object",
    label: "Sources",
    description:
      "Provenance registry: where each fact came from. Not shown on the public site except the CV link and the case-study source list.",
    advancedOnly: true,
    fields: [],
  },
} satisfies Record<string, SectionSchema>;
