import * as Sentry from "@sentry/nextjs";

// Browser error reports go to the self-hosted GlitchTip (project "postagi"), which speaks the
// Sentry protocol. The DSN is a public client key, so it lives in code (owner decision
// 2026-11-29). The site is a static export (output: "export"), so there is no server side to
// instrument: this is the only init. Errors only: no tracing, no session replay, no
// source-map upload. NEXT_PUBLIC_BUILD_SHA is set by scripts/deploy.sh; without it (a local
// build) no release is reported.
Sentry.init({
  dsn: "https://02de38526685461f80258898a81cbab9@errors.wonsukchoi.com/30",
  enabled: process.env.NODE_ENV === "production",
  environment: "production",
  release: process.env.NEXT_PUBLIC_BUILD_SHA || undefined,
  tracesSampleRate: 0,
  sendDefaultPii: false,
});
