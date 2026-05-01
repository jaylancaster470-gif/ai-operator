This is the Voice Command OS dashboard for Community Wealth Builders.

It gives CWB a home base for voice agents instead of leaving them as free-floating demos: one command console, agent housing, routing lanes, metrics, activity history, and rollout phases.

## Dashboard Modules

- Command console for typed or browser-dictated voice commands
- Voice agent housing for Neighborhood Guide, Chain Office Operator, and Investment Sensei
- Routing fabric for community intake, operations, and strategic investment lanes
- Metrics for response speed, trust, and successful handoffs
- Activity feed showing command routing history
- Deployment phases for turning the prototype into a live OS

## Source Map

- `src/app/page.tsx` contains the interactive dashboard shell.
- `src/app/voice-command-os-data.ts` contains typed dashboard data.
- `src/app/globals.css` contains global theme tokens and shared animations.

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open `http://localhost:3000` with your browser to see the dashboard.

## Next Build Targets

- Add authentication and client/workspace selection.
- Persist commands and activity events to Supabase.
- Connect `/api/voice` to real transcription and command execution.
- Add role-aware permissions and audit exports for operational use.
