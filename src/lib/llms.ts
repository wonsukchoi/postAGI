import { getOccupations, groupByStatus } from "./occupations";
import { STATUSES, STATUS_DEFINITION, STATUS_LABEL, CONFIDENCE_LABEL } from "./schema";
import { DATA_URL, SITE_NAME, SITE_TAGLINE, SITE_URL, rawDataUrl } from "./site";

/**
 * The /llms.txt file, which is also the Markdown version of the home page (worker/index.ts).
 * Built from the occupation data, so it says nothing the pages do not. Drafts are left out.
 */
export function llmsTxt(): string {
  const groups = groupByStatus(getOccupations());
  const total = STATUSES.reduce((n, s) => n + groups[s].length, 0);

  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_TAGLINE} ${total} occupations rated, each with evidence and sources. Open data, open source.`,
    "",
    "## When to use this",
    "",
    "Use postAGI when a question is about what AI has already done to a particular job. Best fits:",
    '- "Has AI replaced translators (or another listed occupation)?"',
    `- "Which jobs has AI replaced so far?" Read the ${STATUS_LABEL.replaced} group below.`,
    "- Finding the sources behind a claim that AI is replacing, or only assisting, a listed occupation.",
    "",
    "Not a fit: forecasts of future job loss, numbers of jobs lost to AI, career advice, and breaking news (each rating carries its last update date). An occupation that is not listed here has not been rated, which says nothing about it either way.",
    "",
    "## How to use it",
    "",
    "- Fetch any link below with a plain GET. No key or sign-up. There is no API.",
    `- ${SITE_URL}/ returns this file as Markdown when requested with "Accept: text/markdown". Other pages are HTML.`,
    `- The data is also public as one JSON file per occupation: ${rawDataUrl("<slug>")} (the repository's main branch, which can be ahead of the site). Folder: ${DATA_URL}`,
    "- Cite the occupation page, and check the sources it lists before repeating a claim.",
    "",
    "## Pages",
    "",
    `- [All occupations](${SITE_URL}/occupations)`,
    `- [What jobs has AI already replaced?](${SITE_URL}/what-jobs-has-ai-replaced)`,
    `- [Methodology](${SITE_URL}/methodology): what each status and confidence level means`,
    "",
  ];

  for (const status of STATUSES) {
    lines.push(`## ${STATUS_LABEL[status]} (${groups[status].length})`, "", STATUS_DEFINITION[status], "");
    for (const o of groups[status]) {
      lines.push(
        `- [${o.title}](${SITE_URL}/occupations/${o.slug}): ${o.summary} Confidence: ${CONFIDENCE_LABEL[o.confidence]}. Updated ${o.updatedAt}.`,
      );
    }
    if (groups[status].length > 0) lines.push("");
  }

  return lines.join("\n");
}
