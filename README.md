# Regex → NFA Visualizer

See the **Nondeterministic Finite Automaton (NFA)** behind any regular expression using **Thompson's construction**—a classic algorithm from automata theory. Type a regex, get the graph, and test strings in real time.

## Deploy on Vercel (quick)

1. **Push** this folder to a GitHub repo (or use Vercel CLI: `npx vercel` from the project root).
2. On [vercel.com](https://vercel.com) → **Add New** → **Project** → import the repo.
3. Leave defaults (Framework: Next.js, Build: `npm run build`) → **Deploy**.

No env vars or extra config needed. The app uses static export and works as a static site.

## What’s in the repo

```
regex-nfa-visualizer/
├── src/
│   ├── app/
│   │   ├── layout.tsx      # Root layout and fonts
│   │   ├── page.tsx        # Main UI: regex input, test string, NFA graph
│   │   └── globals.css     # Tailwind and theme variables
│   ├── components/
│   │   └── NFAGraph.tsx    # SVG NFA graph component
│   └── lib/
│       └── nfa.ts          # Regex parser + Thompson NFA + matcher
├── public/                  # Static assets (empty by default)
├── package.json
├── next.config.js           # output: 'export' for static export
├── tailwind.config.ts
├── tsconfig.json
├── postcss.config.js
└── .gitignore
```

## Run locally

```bash
cd regex-nfa-visualizer
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build for production (static export)

```bash
npm run build
```

This writes a static site to the `out/` folder (no Node server needed).

## Deploy on Vercel

### Option A: Deploy with Vercel CLI

1. Install the CLI (one time):

   ```bash
   npm i -g vercel
   ```

2. From the project root:

   ```bash
   cd regex-nfa-visualizer
   vercel
   ```

3. Follow the prompts (link to your Vercel account, confirm project name and settings). Vercel will detect Next.js and use the correct build command and output.

### Option B: Deploy from GitHub

1. Push this project to a GitHub repository.

2. Go to [vercel.com](https://vercel.com) → **Add New** → **Project**.

3. Import the repo. Vercel will auto-detect:
   - **Framework:** Next.js  
   - **Build Command:** `npm run build` or `next build`  
   - **Output Directory:** (leave default; for `output: 'export'` the export is still handled by the build)

4. Click **Deploy**. Your site will be live at `https://<project-name>.vercel.app`.

### Settings that matter

- **Root Directory:** Leave as `.` (or set to `regex-nfa-visualizer` if the repo root is the parent folder).
- **Build Command:** `npm run build` (default).
- **Install Command:** `npm install` (default).
- No environment variables are required for the app to run.

After deployment, every push to the main branch can trigger an automatic redeploy if you enabled that in the Vercel project.

## Supported regex syntax

| Symbol | Meaning |
|--------|--------|
| `a` | Literal character |
| `.` | Any character |
| `\|` | Alternation (or) |
| `*` | Zero or more |
| `+` | One or more |
| `?` | Zero or one |
| `(...)` | Grouping |
| `\d` | Digit (0–9) |
| `\x` | Escaped character (e.g. `\*`, `\.`) |

Example: `(a|b)*abb` matches strings that end with `abb` after any number of `a`’s and `b`’s.

## Tech stack

- **Next.js 14** (App Router), **React 18**, **TypeScript**
- **Tailwind CSS** for styling
- **Static export** (`output: 'export'`) so the app can be hosted on Vercel (or any static host) without a server.
