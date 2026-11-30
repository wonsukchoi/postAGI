import { z } from "zod";

export const STATUSES = ["replaced", "partial", "augmented", "not-yet"] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<Status, string> = {
  replaced: "Replaced",
  partial: "Partially replaced",
  augmented: "Augmented",
  "not-yet": "Not yet",
};

/** One-line definitions. Shown on /methodology. Keep in sync with CONTRIBUTING.md. */
export const STATUS_DEFINITION: Record<Status, string> = {
  replaced:
    "AI performs the core work of this occupation end to end, and employers have stopped hiring humans for it at meaningful scale.",
  partial:
    "AI performs a large share of the tasks, and demand for human workers has measurably fallen, but humans still do part of the job.",
  augmented:
    "AI is in common use, but it mainly makes human workers faster. Headcount has not fallen because of it.",
  "not-yet":
    "AI does none of the core work in everyday practice, or does it only in small pilots.",
};

export const CONFIDENCE = ["low", "medium", "high"] as const;
export type Confidence = (typeof CONFIDENCE)[number];

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

/** How well the cited sources support the status. Shown on /methodology. */
export const CONFIDENCE_DEFINITION: Record<Confidence, string> = {
  low: "The evidence is thin, mixed, or comes mostly from the companies involved. The status could reasonably be argued the other way.",
  medium:
    "Several independent sources point the same way, but each covers only a slice of the occupation, or a gap remains.",
  high: "Strong, consistent evidence from independent sources that cover the occupation as a whole.",
};

/**
 * Source and tool links render as <a href>. Plain z.url() also accepts javascript: and data:
 * URLs, and the site CSP allows inline script, so only http(s) is allowed.
 */
const httpUrl = z.url({ protocol: /^https?$/ });

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be lowercase kebab-case");

export const SourceSchema = z.object({
  title: z.string().min(1),
  url: httpUrl,
});

export const AiToolSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  url: httpUrl,
  /**
   * Optional logo, a file in public/tools/ (e.g. "/tools/fin.png").
   * Without one, the page shows a letter badge. See CONTRIBUTING.md.
   */
  logo: z
    .string()
    .regex(
      /^\/tools\/[a-z0-9-]+\.(svg|png|webp)$/,
      'logo must look like "/tools/<name>.svg" (svg, png or webp)',
    )
    .optional(),
});

export const TaskSchema = z.object({
  task: z.string().min(1),
  status: z.enum(STATUSES),
  tool: z.string().optional(),
  sourceUrl: httpUrl.optional(),
});

export const OccupationSchema = z.object({
  /** Must equal the file name without `.json`. */
  slug,
  title: z.string().min(1),
  sector: z.string().min(1),
  status: z.enum(STATUSES),
  summary: z.string().min(1).max(200),
  /**
   * Search snippet and link-preview text, 50 to 160 characters. Falls back to `summary`
   * when missing. Keep it a faithful short version of the summary, with the same claims.
   */
  metaDescription: z.string().min(50).max(160).optional(),
  /** 0-100, or null when unknown. */
  tasksAutomatedPct: z.number().min(0).max(100).nullable(),
  /** Four-digit year, or null when unknown. */
  yearReplaced: z.number().int().min(1950).max(2100).nullable(),
  confidence: z.enum(CONFIDENCE),
  /** YYYY-MM-DD */
  updatedAt: z.iso.date(),
  /** true = placeholder or unverified. The page shows a draft banner. */
  draft: z.boolean().default(false),
  aiTools: z.array(AiToolSchema),
  tasks: z.array(TaskSchema),
  /** Plain-text prose. Separate paragraphs with a blank line. */
  evidence: z.string().min(1),
  /** Every occupation needs at least one source. */
  sources: z.array(SourceSchema).min(1),
  /** Slugs of related occupations. Shown as links at the bottom of the page. Each must exist. */
  related: z.array(slug).optional(),
});

export type Occupation = z.infer<typeof OccupationSchema>;
