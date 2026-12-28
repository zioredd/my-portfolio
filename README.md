# Zior Ezedin's portfolio

A cross-section of a software stack. You scroll down through four layers (surface, services, data, models), and each
project sits at the depth where its hard problem was, rebuilt as a small machine that runs in the browser.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # the logic behind every machine
npm run lint
npm run build
```

## Where things are

| Path | What |
|---|---|
| `src/content/` | All facts and copy about the work: `work.js`, `years.js`, `layers.js`, `site.js`. Start here to change text or add a project |
| `src/machines/` | The interactive pieces. Each has its logic in a plain JS file with no React in it, and a component that draws it |
| `src/sections/`, `src/pages/` | Home page sections and routes |
| `src/ui/` | Header, buttons, page transition, layer boundaries, lazy loader for machines |
| `src/lib/` | Language switch, scroll progress, canvas and motion helpers |

## What is real

- **The name in the hero** is a neural network with 4,281 weights. `name-net/net.js` trains it with Adam in a web worker,
  and `name-net/renderer.js` evaluates it for each pixel in a WebGL2 shader. Without WebGL2 the name is plain text.
- **Star Ride** searches a real grid index, checked in the tests against looking at every driver.
- **MOSES** rewrites are checked against the full truth table after every step.
- **Testing the models** fits real least-squares polynomials and scores them on held-out points.
- **PayConfirm, Artopia and Baltena** run the real rules on sample data. No bank or payment provider is contacted.

## Adding a project

Add an entry to `src/content/work.js`, then its slug to a layer in `src/content/layers.js`. Copy is written as
`{ en, am }` pairs next to where it's used.

The contact form sends through EmailJS. `vercel.json` sends every address to the app so deep links work.
