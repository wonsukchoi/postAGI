import type { Metadata } from "next";
import Link from "next/link";
import { getOccupations, groupByStatus } from "@/lib/occupations";
import { CONFIDENCE_LABEL, STATUS_DEFINITION, STATUS_LABEL } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

const TITLE = "Which jobs can't AI replace?";
const PATH = "/jobs-ai-cant-replace";

export function generateMetadata(): Metadata {
  const groups = groupByStatus(getOccupations());
  return pageMetadata({
    title: TITLE,
    description: `No one can promise a job is AI-proof. postAGI rates ${groups["not-yet"].length} occupations as not yet replaced, with the evidence and sources for each.`,
    path: PATH,
    image: "/opengraph-image",
  });
}

export default function JobsAiCantReplacePage() {
  const groups = groupByStatus(getOccupations());
  const notYet = groups["not-yet"];
  const updated = [...notYet, ...groups.augmented].map((o) => o.updatedAt).sort().at(-1);

  return (
    <main className="mx-auto flex w-full max-w-[700px] flex-col gap-8 px-6 pt-8 pb-16">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: TITLE, path: PATH },
        ])}
      />
      <div className="flex flex-col gap-3">
        <Link href="/" className="text-sm text-neutral-600 hover:text-neutral-900">
          ← postAGI
        </Link>
        <h1 className="text-[28px] font-semibold">{TITLE}</h1>
        <p className="text-[17px] leading-normal text-neutral-800">
          No one can promise that AI will never do a job. What can be checked is what has happened so far: postAGI rates{" "}
          {notYet.length} occupations as &ldquo;{STATUS_LABEL["not-yet"]}&rdquo;, which means: {STATUS_DEFINITION["not-yet"]} It is not a
          forecast, and it covers only the occupations postAGI tracks.
        </p>
        <p className="text-[13px] text-neutral-600">Ratings last updated {updated}</p>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">
          Jobs AI has not replaced yet ({notYet.length})
        </h2>
        <ul className="flex flex-col gap-3">
          {notYet.map((o) => (
            <li key={o.slug} className="flex flex-col gap-0.5">
              <Link href={`/occupations/${o.slug}`} className="text-[15px] underline">
                {o.title}
              </Link>
              <span className="text-sm leading-normal text-neutral-700">
                {o.summary} Confidence: {CONFIDENCE_LABEL[o.confidence]}.
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">What about jobs that already use AI?</h2>
        <p className="text-[15px] leading-relaxed text-neutral-800">
          {STATUS_LABEL.augmented} means: {STATUS_DEFINITION.augmented} Jobs with that rating:
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {groups.augmented.map((o) => (
            <li key={o.slug}>
              <Link href={`/occupations/${o.slug}`} className="text-[15px] underline">
                {o.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Is any job safe from AI forever?</h2>
        <p className="text-[15px] leading-relaxed text-neutral-800">
          That cannot be known. A rating changes when the evidence changes, so check the date and the sources on each
          occupation page.
        </p>
        <Link href="/what-jobs-has-ai-replaced" className="text-sm text-neutral-600 underline">
          What jobs has AI already replaced?
        </Link>
        <Link href="/methodology" className="text-sm text-neutral-600 underline">
          How we rate
        </Link>
      </section>
    </main>
  );
}
