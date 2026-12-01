# Reading List

A small SvelteKit app for keeping track of books by title and author. Add and edit books, move them between **To read**, **Reading**, and **Finished**, or remove them from the shelf.

## Run locally

Node.js 22.17 or newer is required.

```sh
npm ci
npm run dev -- --open
```

The first visit seeds three fictional books. Reading data is stored in the browser's local storage and is not sent anywhere. Removing the last book saves an empty list, so the starter books stay gone on later visits. Clearing the site's browser data starts the app fresh.

## Production build

```sh
npm run build
npm run preview
```

The static site is written to `build/`.

## Checks

The following checks were run:

```sh
npm run check
npm run test:e2e
npm run build
```

- `npm run check` reported no errors or warnings.
- The Playwright browser test passed. It covers first-use seeding, adding a book, reload persistence, editing, changing status, removing every book, and keeping the empty list after another reload.
- The production build completed successfully.

Playwright needs a Chromium browser. To install its managed browser, run:

```sh
npx playwright install chromium
```

To use an existing Chrome or Chromium executable instead, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its path when running `npm run test:e2e`.
