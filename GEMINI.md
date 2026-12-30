# Trends (facenote) — Gemini Rules

- **Think out of the box always:** Proactively catch root causes, edge cases, and UX friction (e.g., cross-site cookies in embedded webviews, auth-gated routes, loading states, real session identity) instead of applying minimal surface-level patches.
- **Brand:** This app is **Trends** (`TR` badge). Do not impersonate Facebook or other brands.
- **Security:** Never hardcode secrets or reuse exposed credentials. Use HMAC-signed state tokens, `httpOnly` session cookies, and server-side checks.
- **UI/UX:** Mobile-first responsive (`< 1024px` bottom nav, `>= 1024px` persistent sidebar), native dark mode via CSS variables, smooth page/tab transitions, and skeleton loaders.
- **TypeScript:** Keep strict typing (no `any`). Verify with `npx tsc --noEmit` before deploying.
