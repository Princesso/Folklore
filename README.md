# Folklore

A React application that displays a searchable list of friends, each with a unique robot avatar. Friend data comes from [JSONPlaceholder](https://jsonplaceholder.typicode.com/users), and avatars come from [RoboHash](https://robohash.org/).

## Technologies

- React 19
- styled-components
- Vite
- Vitest and Testing Library
- ESLint

## Prerequisites

- Node.js 22.22.2 or later in the 22.x series, 24.15.0 or later in the 24.x series, or 26 and later (`.nvmrc` selects Node.js 24)
- npm

## Getting started

```bash
git clone --branch develop https://github.com/Princesso/Folklore.git
cd Folklore
nvm use
npm ci
npm start
```

Open http://localhost:3000. If you do not use nvm, install a supported Node.js version and skip `nvm use`.

## Scripts

| Command | Description |
| --- | --- |
| `npm start` or `npm run dev` | Start the development server |
| `npm run build` | Build the production site into `build/` |
| `npm run preview` | Preview the production build |
| `npm test` | Run the tests once |
| `npm run lint` | Run ESLint |

## Deployment

Deploy the `build/` directory to any static web host at the root of a domain. GitHub Actions and CircleCI run linting, tests and the production build.

This version no longer provides offline caching. `public/service-worker.js` removes the service worker and caches previously created by Create React App, so keep this file when deploying if users may still have the earlier version.
