import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { REPO_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description:
    "What postAGI collects when you visit: page statistics and error reports. No accounts, no forms, no advertising.",
  path: "/privacy",
  image: "/opengraph-image",
});

const textClass = "text-[17px] leading-normal text-neutral-800";
const headingClass = "mt-4 text-[22px] font-semibold";
const linkClass = "underline underline-offset-2";

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex w-full max-w-[700px] flex-col gap-4 px-6 pt-8 pb-16">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy", path: "/privacy" },
        ])}
      />
      <h1 className="text-[28px] font-semibold">Privacy</h1>
      <p className={textClass}>
        postAGI has no accounts, no forms and no advertising. We do not ask for
        your name or email address.
      </p>

      <h2 className={headingClass}>Visit statistics</h2>
      <p className={textClass}>
        We count visits with Umami, which we run on our own server in Germany
        and which sets no cookies.
      </p>
      <p className={textClass}>
        We also use Google Analytics (Google LLC, United States). It is set to
        deny analytics and advertising storage, so it does not set cookies, but
        your browser still sends Google information about the visit, such as the
        page address, browser details and your IP address. See{" "}
        <a href="https://policies.google.com/technologies/partner-sites" className={linkClass}>
          how Google uses information from sites that use its services
        </a>
        .
      </p>

      <h2 className={headingClass}>Error reports</h2>
      <p className={textClass}>
        If a page breaks in your browser, a technical error report (the error,
        the page address and browser details) goes to our own server in Germany
        so we can fix it.
      </p>

      <h2 className={headingClass}>Hosting</h2>
      <p className={textClass}>
        The site is served by Cloudflare (a United States company with a
        worldwide network), which processes your IP address and request details
        to deliver and protect it.
      </p>

      <h2 className={headingClass}>Your choices and questions</h2>
      <p className={textClass}>
        A content blocker stops the statistics and error reports, and the site
        still works. For a privacy question, open an issue in the{" "}
        <a href={`${REPO_URL}/issues`} className={linkClass}>
          project repository
        </a>
        . Issues are public, so do not include personal details.
      </p>
      <p className="text-[15px] text-neutral-600">Last updated: 7 December 2026</p>
    </main>
  );
}
