# Routewise

Routewise is an AI road trip planning application founded by Pavnoor Singh Grewal.
The local site includes the trip planner and The Story, with streamlined
navigation and responsive layouts.

## Run locally

Use Node.js 20.9 or newer and the pinned pnpm version:

```sh
npx pnpm@10.11.0 install --frozen-lockfile
npm run dev
```

Open http://localhost:3000. The Next.js process serves both the website and its
`/api/chat` backend locally; no Vercel deployment is needed.

For AI trip planning, copy `.env.example` to `.env.local`, create a free-tier
[Gemini API key in Google AI Studio](https://aistudio.google.com/app/apikey),
set `GOOGLE_GENERATIVE_AI_API_KEY`, then restart the development server. Without
a provider configured, the pages load but trip generation is unavailable.

The model is accessed over the internet; it does not run offline on your computer.

## Validate

```sh
npm run typecheck
npm run build
```

## Account sign-in

The login and sign-up controls are temporarily hidden from the site. The auth
component and Supabase configuration remain in the codebase for later work.

Routewise uses [Supabase Auth](https://supabase.com/docs/guides/auth) for account
sign-in. The app is configured with project `swtgcrtidmtbrtrdikmv` and its public
publishable key, so email sign-in works without additional Vercel variables.
The Supabase site URL is `https://routewise-rho.vercel.app`, with callback URLs
for that deployment and `http://localhost:3000/auth/callback`. To use a different
Supabase project, set `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` and Vercel.

To activate the other sign-in options:

1. Enable [Google](https://supabase.com/docs/guides/auth/social-login/auth-google)
   and [Apple](https://supabase.com/docs/guides/auth/social-sign-in/auth-apple) in
   Supabase Auth Providers. Each needs its own credentials and provider setup;
   Apple web sign-in requires an Apple Developer account.
2. Enable [phone sign-in](https://supabase.com/docs/guides/auth/phone-login) and
   configure an SMS provider in Supabase. Email code/link sign-in uses the Email
   provider and its email template. Check its rate limits and delivery settings.

The dialog disables providers that are not enabled in Supabase. Trip planning
remains usable without an account. Profile edits update Supabase Auth user
metadata; they do not yet save trip history.

## Deploy on Vercel

Import `pavnoorgrewal/routewise` into your own Vercel account as a new Next.js
project. Use `routewise-pavi7grewal` as the project name if available. Vercel will
assign a free `.vercel.app` address; the exact address is confirmed at deployment.
Use the `codex/pavi7grewal-deployment` source branch when deploying these build fixes.

No custom domain or DNS changes are required for a `.vercel.app` address. The
original `routewise.rehmatsg.com` deployment is independent of this copy.

## AI trip planning

The `/api/chat` endpoint prefers Google's `gemini-3.1-flash-lite` through the direct
Gemini API when `GOOGLE_GENERATIVE_AI_API_KEY` is set. Gemini 3.1 Flash-Lite has a
free tier with rate limits; check [Google's current pricing](https://ai.google.dev/gemini-api/docs/pricing)
and [your quota in AI Studio](https://aistudio.google.com/usage). Google says
free-tier content may be used to improve its products, so avoid entering
sensitive information in trip chats.

If no Gemini key is set, the existing `OPENAI_API_KEY` or Vercel AI Gateway
configuration still uses OpenAI's `gpt-5.4-mini`. Those alternatives may incur
charges. In Vercel, add your chosen key under the project's Environment
Variables and redeploy. Never commit API keys. Page rendering works without an
AI key, but generated trip plans require provider authentication and available
quota.

For direct OpenAI access, create a key in the [OpenAI API dashboard](https://platform.openai.com/api-keys).
For the gateway alternative, see [Vercel's authentication documentation](https://vercel.com/docs/ai-gateway/authentication-and-byok).

## Route maps

Every generated itinerary includes a Google Maps directions link with its stops.
For an interactive map inside the itinerary, enable the Google Maps Embed API in
Google Cloud and set `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` locally and in Vercel.
Google requires a Maps API key and billing account for embeds. Restrict this
browser-visible key to your site's HTTP referrers and the Maps Embed API. Routes
and travel times shown in the AI itinerary are estimates until checked against
the map; live charging-station availability is not connected.
See [Google's Maps Embed API setup](https://developers.google.com/maps/documentation/embed/get-api-key)
for key and billing setup. The external Google Maps link works without it.

Pages: `/`, `/proposal`, and `/chat`.
