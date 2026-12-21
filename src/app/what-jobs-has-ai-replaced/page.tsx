import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { getOccupations, groupByStatus } from "@/lib/occupations";
import { STATUSES, STATUS_DEFINITION, STATUS_LABEL } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { StatusBadge } from "@/components/StatusBadge";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

/** Studies of the whole job market, each read on STUDIES_CHECKED. Recheck the text against the link before editing. */
const STUDIES_CHECKED = "2026-12-14";
const STUDIES = [
  {
    source: "The Budget Lab at Yale, AI labor market tracker (updated December 1, 2026)",
    url: "https://budgetlab.yale.edu/research/tracking-impact-ai-labor-market",
    finding:
      "Its US data do not yet show the mix of occupations shifting in a way that clearly follows AI, and measures of AI use show no link to changes in employment or unemployment.",
  },
  {
    source: "Stanford Digital Economy Lab, Canaries in the Coal Mine? (August 2026)",
    url: "https://digitaleconomy.stanford.edu/app/uploads/2026/08/Canaries_August2026.pdf",
    finding:
      "US payroll records to June 2026 show no broad, economy-wide job loss. Workers aged 22 to 25 in AI-exposed occupations are the exception: their employment is 19% below where it would be if it had matched that of peers in less exposed work. The authors call this descriptive, not proof that AI caused it.",
  },
  {
    source: "Harvard Business School Working Knowledge, on a working paper by Chen, Srinivasan and Zakerinia (February 2026)",
    url: "https://www.library.hbs.edu/working-knowledge/enhance-or-eliminate-how-ai-will-likely-change-these-jobs",
    finding:
      "After ChatGPT launched, US job postings fell 13% for occupations heavy in structured, repetitive tasks and rose 20% for more analytical, technical or creative ones (postings through March 2025).",
  },
];

export function generateMetadata(): Metadata {
  const groups = groupByStatus(getOccupations().filter((o) => !o.draft));
  const total = STATUSES.reduce((n, s) => n + groups[s].length, 0);
  const replaced = groups.replaced.length;
  return pageMetadata({
    title: "What jobs has AI already replaced?",
    description: `Jobs postAGI rates fully replaced by AI: ${replaced === 0 ? "none" : replaced}. Rated partially replaced: ${groups.partial.length}. Evidence and sources for ${total} occupations.`,
    path: "/what-jobs-has-ai-replaced",
    image: "/opengraph-image",
  });
}

export default function WhatJobsHasAiReplacedPage() {
  const all = getOccupations().filter((o) => !o.draft);
  const groups = groupByStatus(all);
  const total = all.length;
  const replaced = groups.replaced.length;
  const updated = all.map((o) => o.updatedAt).sort().at(-1);

  return (
    <main className="mx-auto flex w-full max-w-[700px] flex-col gap-8 px-6 pt-8 pb-16">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "What jobs has AI already replaced?", path: "/what-jobs-has-ai-replaced" },
        ])}
      />
      <div className="flex flex-col gap-3">
        <Link href="/" className="text-sm text-neutral-600 hover:text-neutral-900">
          ← postAGI
        </Link>
        <h1 className="text-[28px] font-semibold">What jobs has AI already replaced?</h1>
        <p className="text-[17px] leading-normal text-neutral-800">
          postAGI rates {total} occupations.{" "}
          {replaced === 0
            ? `None is rated ${STATUS_LABEL.replaced}.`
            : `${replaced} ${replaced === 1 ? "is" : "are"} rated ${STATUS_LABEL.replaced}.`}{" "}
          By level: {groups.partial.length} {STATUS_LABEL.partial}, {groups.augmented.length} {STATUS_LABEL.augmented} and{" "}
          {groups["not-yet"].length} {STATUS_LABEL["not-yet"]}. This is a list of the occupations postAGI tracks, not of every
          job, and each rating links to its evidence and sources.
        </p>
        {groups.partial.length > 0 && (
          <p className="text-[15px] leading-relaxed text-neutral-800">
            The closest to replaced {groups.partial.length === 1 ? "is the one job" : "are the jobs"} rated{" "}
            {STATUS_LABEL.partial}:{" "}
            {groups.partial.map((o, i) => (
              <Fragment key={o.slug}>
                {i > 0 && ", "}
                <Link href={`/occupations/${o.slug}`} className="underline">
                  {o.title}
                </Link>
              </Fragment>
            ))}
            .
          </p>
        )}
        <p className="text-[13px] text-neutral-600">Ratings last updated {updated}</p>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">How many jobs has AI replaced?</h2>
        <p className="text-[15px] leading-relaxed text-neutral-800">
          {replaced === 0
            ? `No tracked occupation meets the bar for ${STATUS_LABEL.replaced}. `
            : `${replaced} tracked ${replaced === 1 ? "occupation meets" : "occupations meet"} the bar for ${STATUS_LABEL.replaced}. `}
          {STATUS_LABEL.replaced} means: {STATUS_DEFINITION.replaced} It needs the strongest evidence of the four levels, and
          postAGI counts occupations, not individual workers: this page gives no number of lost jobs.
        </p>
        <Link href="/methodology" className="text-[13px] text-neutral-600 hover:text-neutral-900">
          How we rate →
        </Link>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">What do studies of the whole job market show?</h2>
        <ul className="flex flex-col gap-3">
          {STUDIES.map((s) => (
            <li key={s.url} className="flex flex-col gap-0.5">
              <span className="text-[15px] leading-relaxed text-neutral-800">{s.finding}</span>
              <a href={s.url} className="text-sm text-neutral-600 underline">
                {s.source}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-[13px] text-neutral-600">
          These studies measure groups of jobs, so they do not change any single rating. Sources checked {STUDIES_CHECKED}.
        </p>
      </section>

      {STATUSES.map((status) => (
        <section key={status} id={status} className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-base font-semibold">
              {STATUS_LABEL[status]} ({groups[status].length})
            </h2>
            <StatusBadge status={status} />
          </div>
          <p className="text-[15px] leading-relaxed text-neutral-600">{STATUS_DEFINITION[status]}</p>
          {groups[status].length === 0 ? (
            <p className="text-[15px] text-neutral-800">No tracked occupation has this rating yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {groups[status].map((o) => (
                <li key={o.slug} className="flex flex-col gap-0.5">
                  <Link href={`/occupations/${o.slug}`} className="text-[15px] underline">
                    {o.title}
                  </Link>
                  <span className="text-sm leading-normal text-neutral-700">{o.summary}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <Link href="/jobs-ai-cant-replace" className="text-sm text-neutral-600 hover:text-neutral-900">
        Which jobs can&apos;t AI replace? →
      </Link>
      <Link href="/occupations" className="text-sm text-neutral-600 hover:text-neutral-900">
        All occupations →
      </Link>
    </main>
  );
}
