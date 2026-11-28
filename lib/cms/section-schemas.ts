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
  fields?: FieldSchema[];
  itemFields?: FieldSchema[];
  itemLabelKeys?: string[];
  addLabel?: string;
  newItem?: Record<string, unknown>;
};

export type SectionSchema =
  | {
      kind: "object";
      label: string;
      description: string;
      fields: FieldSchema[];
    }
  | {
      kind: "array";
      label: string;
      description: string;
      itemFields: FieldSchema[];
      itemLabelKeys: string[];
      addLabel: string;
      newItem: Record<string, unknown>;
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

const lines = (key: string, label: string, hint = "One item per line."): FieldSchema => ({
  key,
  label,
  kind: "lines",
  hint,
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
  options: { value: string; label: string }[]
): FieldSchema => ({ key, label, kind: "select", options });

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

const verification = object("verification", "Verification", [
  bool("verified", "Verified"),
  lines("sources", "Source ids"),
  area("note", "Note", 3),
]);

const period = object("period", "Period", [
  text("start", "Start", "YYYY-MM or YYYY"),
  text("end", "End", "Empty when ongoing"),
  bool("current", "Current"),
  text("label", "Display label", "May 2026 - Jul 2026"),
]);

const sources = lines("sources", "Source ids");

export const SECTION_SCHEMAS = {
  profile: {
    kind: "object",
    label: "Profile",
    description:
      "Identity, positioning, location, availability and the numbers that may appear in the hero odometer.",
    fields: [
      text("name", "Full name"),
      text("preferredName", "Preferred name"),
      text("handle", "Handle"),
      text("role", "Role"),
      text("roleShort", "Short role"),
      text("email", "Email"),
      lines("headline", "Headline", "One line per display line."),
      area("oneLiner", "One-liner", 3),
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
        "Metrics",
        [
          text("id", "Id"),
          number("value", "Value"),
          number("decimals", "Decimals"),
          text("prefix", "Prefix"),
          text("suffix", "Suffix"),
          text("label", "Label"),
          text("context", "Context"),
          bool("hero", "Show in hero"),
          lines("sourceIds", "Source ids"),
          bool("verified", "Verified"),
        ],
        ["label", "id"],
        {
          id: "metric",
          value: 0,
          label: "",
          sourceIds: [],
          verified: true,
        },
        "Add metric"
      ),
      sources,
    ],
  },

  links: {
    kind: "array",
    label: "Links",
    description:
      "Public contact points. The first primary links are the ones a recruiter should use.",
    itemFields: [
      text("id", "Id"),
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
      sources,
    ],
    itemLabelKeys: ["label", "id"],
    addLabel: "Add link",
    newItem: {
      id: "link",
      label: "",
      href: "",
      icon: "document",
      primary: false,
      sources: [],
    },
  },

  services: {
    kind: "array",
    label: "Services",
    description:
      "Four work areas, numbered as the section index. Each proof entry should point at a real project or role id.",
    itemFields: [
      text("index", "Index"),
      text("id", "Id"),
      text("title", "Title"),
      text("tagline", "Tagline"),
      area("description", "Description", 4),
      lines("capabilities", "Capabilities"),
      lines("proof", "Proof ids"),
      sources,
    ],
    itemLabelKeys: ["title", "id"],
    addLabel: "Add service",
    newItem: {
      index: "05",
      id: "service",
      title: "",
      tagline: "",
      description: "",
      capabilities: [],
      proof: [],
      sources: [],
    },
  },

  experience: {
    kind: "array",
    label: "Experience",
    description:
      "Reverse chronological. The record accordion reads role, organisation, period, summary and highlights.",
    itemFields: [
      text("index", "Index"),
      text("id", "Id"),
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
      lines("tags", "Tags"),
      text("link", "Link"),
      sources,
      verification,
    ],
    itemLabelKeys: ["role", "organisation"],
    addLabel: "Add experience",
    newItem: {
      index: "06",
      id: "experience",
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
      sources: [],
      verification: { verified: true, sources: [] },
    },
  },

  education: {
    kind: "array",
    label: "Education",
    description: "The Record list keeps one degree entry, with thesis and grade.",
    itemFields: [
      text("index", "Index"),
      text("id", "Id"),
      text("institution", "Institution"),
      text("institutionShort", "Short institution"),
      text("degree", "Degree"),
      text("field", "Field"),
      text("location", "Location"),
      period,
      object("grade", "Grade", [text("label", "Label"), text("value", "Value")]),
      area("thesis", "Thesis", 3),
      lines("notes", "Notes"),
      sources,
      verification,
    ],
    itemLabelKeys: ["institutionShort", "institution"],
    addLabel: "Add education",
    newItem: {
      index: "02",
      id: "education",
      institution: "",
      institutionShort: "",
      degree: "",
      field: "",
      location: "",
      period: { start: "", end: "", current: false, label: "" },
      notes: [],
      sources: [],
      verification: { verified: true, sources: [] },
    },
  },

  certifications: {
    kind: "array",
    label: "Certifications",
    description:
      "Certifications, awards and publications. Certificate scans can point at `/certificates/…` or a Storage URL.",
    itemFields: [
      text("index", "Index"),
      text("id", "Id"),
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
      lines("skills", "Skills"),
      sources,
      verification,
    ],
    itemLabelKeys: ["title", "id"],
    addLabel: "Add credential",
    newItem: {
      index: "06",
      id: "credential",
      kind: "certification",
      title: "",
      issuer: "",
      date: "",
      displayDate: "",
      sources: [],
      verification: { verified: true, sources: [] },
    },
  },

  stack: {
    kind: "object",
    label: "Stack",
    description:
      "Tools grouped by category. `slug` is the simple-icons slug; `evidence` points at a project or role id.",
    fields: [
      array(
        "categories",
        "Categories",
        [text("id", "Id"), text("index", "Index"), text("label", "Label")],
        ["label", "id"],
        { id: "tools", index: "06", label: "" },
        "Add category"
      ),
      array(
        "items",
        "Tools",
        [
          text("id", "Id"),
          text("name", "Name"),
          text("slug", "simple-icons slug"),
          bool("primary", "Primary"),
          select("category", "Category", [
            { value: "ml", label: "ML" },
            { value: "data", label: "Data" },
            { value: "web", label: "Web" },
            { value: "deployment", label: "Deployment" },
            { value: "tools", label: "Tools" },
          ]),
          lines("evidence", "Evidence ids"),
          area("note", "Note", 2),
        ],
        ["name", "id"],
        {
          id: "tool",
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
} satisfies Record<string, SectionSchema>;
