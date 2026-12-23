# Khoai Logic Web

Vietnamese report interface for the Khoai Logic verification system, built with Next.js App Router, TypeScript, Tailwind CSS, and TanStack Query.

## Run locally

```sh
cp .env.example .env.local
pnpm install
pnpm dev
```

Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` to the API origin. It defaults to `http://localhost:8000`. Restart the Next.js server after changing it. Open `http://localhost:3000`.

The app uses `POST /api/v1/verify`, `GET /api/v1/jobs`, `GET /api/v1/jobs/{id}`, and `POST /api/v1/jobs/{id}/vote`. Next.js rewrites proxy these requests through the frontend origin so the browser does not need cross-origin access. The home page shows recent API jobs and falls back to recently created jobs saved in localStorage when the list request fails. The detail page polls until the job is completed, failed, or rejected. Completed reports show source-linked reference criteria and positive and negative comparison cases when available, and anonymous feedback about the analysis. Copy JSON retains these top-level reference fields. The browser keeps a random voter UUID in localStorage and sends it with detail and vote requests. The API must have automatic dispatch enabled (`REQUIRE_RUNNER_APPROVAL=false`) if jobs should run without operator approval.

## Structure

- `src/app`: home and job detail pages, layout, global styles.
- `src/components/ui`: reusable visual primitives.
- `src/components/home`: claim submission form.
- `src/components/job`: report sections and Lean source viewer.
- `src/lib`: API client, formatting, TanStack Query provider.
- `src/types`: API job and result contract.
