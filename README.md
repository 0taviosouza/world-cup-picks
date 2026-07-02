# World Cup Picks

A mobile-first Next.js app for quickly predicting the winner of each FIFA World Cup match happening today.

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Key

The app is built around a small fixtures adapter in `lib/fixturesApi.ts`. By default it uses mock data when no API key is configured.

Create `.env.local`:

```bash
FOOTBALL_API_KEY=your_api_key_here
FOOTBALL_API_HOST=v3.football.api-sports.io
FOOTBALL_API_WORLD_CUP_LEAGUE_ID=1
FOOTBALL_API_WORLD_CUP_SEASON=2026
```

The default live adapter expects the API-Football fixtures response shape.

## Mock vs Live Data

Mock mode is automatic when `FOOTBALL_API_KEY` is missing.

To force mock data even with a key:

```bash
NEXT_PUBLIC_USE_MOCK_FIXTURES=true
```

To use live data, set `FOOTBALL_API_KEY` and leave `NEXT_PUBLIC_USE_MOCK_FIXTURES` unset or set it to `false`.

## Build

```bash
npm run build
```

## Project Structure

- `app/page.tsx` - Main app flow, loading/error/empty states, prediction state.
- `app/api/matches/route.ts` - Server route that protects API credentials.
- `components/MatchCard.tsx` - Swipeable match card.
- `components/PredictionSummary.tsx` - Completed picks summary and edit/reset controls.
- `lib/fixturesApi.ts` - Fixture API adapter and response normalization.
- `lib/storage.ts` - LocalStorage persistence helpers.
- `types/match.ts` - Match and prediction models.
- `data/mockMatches.ts` - Local development fixtures.
