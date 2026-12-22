# AI Gym: Fitness App Demo

A front-end demo of a fitness app, built with Next.js 16, React 19, TypeScript and Tailwind CSS.

**Live demo:** [fitness-coach.durgeshdsinha.workers.dev](https://fitness-coach.durgeshdsinha.workers.dev/)

There is no backend. Everything runs in the browser, and nothing you enter is saved or sent.

## What works

- **Nutrition planner:** estimates daily calories with the Mifflin-St Jeor formula and splits them into protein, carbs and fat. Targets never go below 1200 kcal.
- **Heart rate zones:** calculates zones from the Tanaka and Karvonen formulas.
- **Exercise list:** target muscles, joint angle ranges and form cues.
- **Demo coach:** a few prepared answers. It checks for warning signs such as chest pain first.

## What is sample data

- **Pose tracker:** the camera only shows your video. Reps, angle and accuracy are sample values.
- **Heart rate:** simulated. No watch is connected.
- **Leaderboard, levels and badges:** invented.

This is not medical advice.

## Rep counting library

`packages/` holds tested TypeScript code that counts reps and checks form from body landmarks. It is not connected to the web app yet.

| Folder | What it does |
|---|---|
| `packages/cv` | Joint angles and rep counters for squats, push-ups and Romanian deadlifts |
| `packages/core` | Workout sessions and a Bluetooth heart rate parser |
| `packages/ai` | Rule-based feedback and safety checks |
| `packages/types` | Shared types |
| `packages/pose-engine` | Small standalone rep counter |

## Run it locally

You need Node.js 22 or later and pnpm 12.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Then open http://localhost:3000.

```bash
pnpm -r build      # build everything
pnpm -r typecheck  # check types in the packages
pnpm test          # run the tests
```

Cloudflare Workers serves the static export in `apps/web/out`. To build it, run `next build` in `apps/web` with `STATIC_EXPORT=1`.

## Docs

`docs/` contains early design notes and prompts. They describe plans, including parts that were never built or have since been removed.

## License

[MIT](./LICENSE)
