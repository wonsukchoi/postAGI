import type { Metadata } from "next";
import Link from "next/link";
import { getOccupations } from "@/lib/occupations";
import { JsonLd } from "@/components/JsonLd";
import { OccupationList } from "@/components/OccupationList";
import { toOccupationRow } from "@/lib/occupation-row";
import { breadcrumbJsonLd, occupationListJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Occupations",
  description:
    "Browse occupations and see what AI has already replaced, with a status, evidence and sources for each.",
  path: "/occupations",
  image: "/opengraph-image",
});

export default function OccupationsPage() {
  const occupations = getOccupations();
  return (
    <main className="mx-auto w-full max-w-[700px] px-6 pt-6 pb-16">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Occupations", path: "/occupations" },
        ])}
      />
      <JsonLd data={occupationListJsonLd(occupations)} />
      <h1 className="sr-only">Occupations: what has AI already replaced?</h1>
      <OccupationList occupations={occupations.map(toOccupationRow)} />
      <p className="mt-8 text-[15px] text-neutral-600">
        <Link href="/what-jobs-has-ai-replaced" className="underline">
          What jobs has AI already replaced?
        </Link>{" "}
        The count per level, with every occupation on it.{" "}
        <Link href="/jobs-ai-cant-replace" className="underline">
          Which jobs can&apos;t AI replace?
        </Link>
      </p>
    </main>
  );
}
