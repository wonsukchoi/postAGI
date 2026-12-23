import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOccupation, getOccupations, getRelatedOccupations } from "@/lib/occupations";
import type { Occupation } from "@/lib/schema";
import { ConfidenceDots } from "@/components/ConfidenceDots";
import { StatusBadge } from "@/components/StatusBadge";
import { StatusSpectrum } from "@/components/StatusSpectrum";
import { JsonLd } from "@/components/JsonLd";
import { TableOfContents, type TocItem } from "@/components/TableOfContents";
import { breadcrumbJsonLd, occupationJsonLd } from "@/lib/jsonld";
import { REPO_URL, MAINTAINER } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { taskSourceName } from "@/lib/sources";

export const dynamicParams = false;

export function generateStaticParams() {
  return getOccupations().map((o) => ({ slug: o.slug }));
}

export async function generateMetadata(
  props: PageProps<"/occupations/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const occ = getOccupation(slug);
  if (!occ) return {};
  return pageMetadata({
    title: `${occ.title}: has AI replaced it?`,
    description: occ.metaDescription ?? occ.summary,
    path: `/occupations/${occ.slug}`,
    type: "article",
  });
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0 border-r border-neutral-200 px-3 py-4 last:border-r-0 sm:px-5">
      <dt className="text-xs text-neutral-600">{label}</dt>
      <dd className="mt-1.5 text-xl leading-tight sm:text-[26px]">{value}</dd>
    </div>
  );
}

const TOC: TocItem[] = [
  { id: "tools", label: "AI tools" },
  { id: "tasks", label: "Task breakdown" },
  { id: "evidence", label: "Evidence" },
  { id: "more", label: "More occupations" },
  { id: "references", label: "References" },
];

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="flex scroll-mt-8 flex-col gap-3">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default async function OccupationPage(
  props: PageProps<"/occupations/[slug]">,
) {
  const { slug } = await props.params;
  const occ: Occupation | undefined = getOccupation(slug);
  if (!occ) notFound();

  const paragraphs = occ.evidence.split(/\n\s*\n/);
  const related = getRelatedOccupations(occ.slug);

  return (
    <main className="relative mx-auto flex w-full max-w-[700px] flex-col gap-8 px-6 pt-8 pb-16">
      <TableOfContents items={TOC} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Occupations", path: "/occupations" },
          { name: occ.title, path: `/occupations/${occ.slug}` },
        ])}
      />
      {/* Drafts hold unverified placeholder claims, so they stay out of the Article data. */}
      {!occ.draft && <JsonLd data={occupationJsonLd(occ)} />}
      <div className="flex flex-col gap-3">
        <Link href="/occupations" className="text-sm text-neutral-600 hover:text-neutral-900">
          ← All occupations
        </Link>
        <h1 className="text-[28px] font-semibold">{occ.title}</h1>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-600">
          <span>{occ.sources.length} sources</span>
          <span>Updated {occ.updatedAt}</span>
          <span>Sector: {occ.sector}</span>
          <span>
            Maintained by{" "}
            <a href={MAINTAINER.url} rel="author" className="underline underline-offset-2 hover:text-neutral-900">
              {MAINTAINER.name}
            </a>
          </span>
        </div>
        <p className="text-[17px] leading-normal text-neutral-800">{occ.summary}</p>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={occ.status} />
        </div>
        {occ.draft && (
          <p
            role="note"
            className="rounded-lg border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm text-neutral-700"
          >
            Draft: this page holds placeholder content and has not been verified.
          </p>
        )}
      </div>

      <StatusSpectrum status={occ.status} />

      <dl className="grid grid-cols-3 rounded-xl border border-neutral-200">
        <Stat
          label="Tasks automated"
          value={occ.tasksAutomatedPct === null ? "Unknown" : `${occ.tasksAutomatedPct}%`}
        />
        <Stat
          label="Year replaced"
          value={occ.yearReplaced === null ? "Unknown" : String(occ.yearReplaced)}
        />
        <Stat label="Confidence" value={<ConfidenceDots level={occ.confidence} />} />
      </dl>

      <Section id="tools" title="AI tools doing this job">
        {occ.aiTools.length === 0 ? (
          <p className="text-sm text-neutral-600">None listed yet.</p>
        ) : (
          <ul className="flex flex-col overflow-hidden rounded-xl border border-neutral-200">
            {occ.aiTools.map((t) => (
              <li key={t.name} className="border-b border-neutral-100 last:border-b-0">
                <a
                  href={t.url}
                  className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-900"
                >
                  {t.logo ? (
                    <Image
                      src={t.logo}
                      alt=""
                      width={32}
                      height={32}
                      unoptimized
                      className="size-8 shrink-0 rounded-lg object-contain"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-sm font-semibold text-white"
                    >
                      {(t.name.match(/[A-Za-z0-9]/)?.[0] ?? "?").toUpperCase()}
                    </span>
                  )}
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[15px] font-medium">{t.name}</span>
                    <span className="text-[13px] text-neutral-600">{t.description}</span>
                  </span>
                  <span className="text-[13px] text-neutral-600">source ↗</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section id="tasks" title="Task breakdown">
        {/* On phones the four columns ran off the screen and hid the tool and source,
            so each task is stacked there. The roles keep the table semantics that
            `display: flex` would drop. */}
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table role="table" className="w-full border-collapse text-sm max-sm:block sm:min-w-[420px]">
            <thead role="rowgroup" className="max-sm:sr-only">
              <tr role="row" className="text-left text-neutral-600">
                <th role="columnheader" className="border-b border-neutral-200 px-4 py-3 font-medium">Task</th>
                <th role="columnheader" className="border-b border-neutral-200 px-4 py-3 font-medium">Status</th>
                <th role="columnheader" className="border-b border-neutral-200 px-4 py-3 font-medium">Tool</th>
                <th role="columnheader" className="border-b border-neutral-200 px-4 py-3 font-medium">Source</th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="max-sm:block">
              {occ.tasks.map((t) => (
                <tr
                  key={t.task}
                  role="row"
                  className="max-sm:flex max-sm:flex-col max-sm:items-start max-sm:gap-2 max-sm:border-b max-sm:border-neutral-100 max-sm:p-4 max-sm:last:border-b-0"
                >
                  <td role="cell" className="border-neutral-100 sm:border-b sm:px-4 sm:py-3">
                    {t.task}
                  </td>
                  <td role="cell" className="border-neutral-100 sm:border-b sm:px-4 sm:py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td role="cell" className={`border-neutral-100 sm:border-b sm:px-4 sm:py-3 ${t.tool ? "" : "max-sm:hidden"}`}>
                    <span aria-hidden="true" className="text-neutral-600 sm:hidden">Tool: </span>
                    {t.tool ?? "-"}
                  </td>
                  <td role="cell" className={`border-neutral-100 sm:border-b sm:px-4 sm:py-3 ${t.sourceUrl ? "" : "max-sm:hidden"}`}>
                    <span aria-hidden="true" className="text-neutral-600 sm:hidden">Source: </span>
                    {t.sourceUrl ? (
                      <a href={t.sourceUrl} className="underline">
                        {taskSourceName(occ, t.sourceUrl)}
                        <span aria-hidden="true"> ↗</span>
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link href="/methodology" className="text-[13px] text-neutral-600 hover:text-neutral-900">
          How we rate →
        </Link>
      </Section>

      <Section id="evidence" title="Evidence">
        {paragraphs.map((p, i) => (
          <p key={i} className="text-[15px] leading-relaxed text-neutral-800">
            {p}
          </p>
        ))}
      </Section>

      <Section id="more" title="More occupations">
        <ul className="flex flex-col gap-2">
          {related.map((r) => (
            <li key={r.slug} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <Link href={`/occupations/${r.slug}`} className="underline">
                {r.title}
              </Link>
              <span className="text-neutral-600">{r.sector}</span>
              <StatusBadge status={r.status} />
            </li>
          ))}
        </ul>
        <Link href="/occupations" className="text-[13px] text-neutral-600 hover:text-neutral-900">
          All occupations →
        </Link>
      </Section>

      <Section id="references" title="References">
        <ul className="flex flex-col gap-2.5">
          {occ.sources.map((s) => (
            <li key={s.url + s.title}>
              <a href={s.url} className="text-sm underline">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
        <a
          href={`${REPO_URL}/blob/main/content/occupations/${occ.slug}.json`}
          className="text-sm text-neutral-600 hover:text-neutral-900"
        >
          Suggest a correction on GitHub →
        </a>
      </Section>
    </main>
  );
}
