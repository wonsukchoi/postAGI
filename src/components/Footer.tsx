import Link from "next/link";
import { DATA_URL, REPO_URL, SITE_NAME } from "@/lib/site";

const linkClass = "py-2 text-neutral-600 hover:text-neutral-900";

export function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 px-6 py-6 text-sm text-neutral-600 sm:px-10">
      <span>
        © {new Date().getFullYear()} {SITE_NAME}
      </span>
      <span className="flex flex-wrap gap-x-6">
        <Link href="/methodology" className={linkClass}>
          Methodology
        </Link>
        <Link href="/privacy" className={linkClass}>
          Privacy
        </Link>
        <a
          href={REPO_URL}
          data-umami-event="click-github-footer"
          className={linkClass}
        >
          GitHub
        </a>
        <a
          href={DATA_URL}
          data-umami-event="click-data-json"
          className={linkClass}
        >
          Data (JSON)
        </a>
        <a
          href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
          data-umami-event="click-contribute"
          className={linkClass}
        >
          Contribute
        </a>
        <a href={`${REPO_URL}/blob/main/LICENSE`} className={linkClass}>
          License
        </a>
      </span>
    </footer>
  );
}
