# Assignment 1.2 — Notes and short answers

## Rendering strategies

| Strategy | HTML produced | Use case |
| --- | --- | --- |
| **CSR** (client-side rendering) | An almost empty shell; React renders in the browser after the JS bundle loads. | A dashboard behind a login where SEO does not matter, such as this lab's `/profile` area. |
| **SSR** (server-side rendering) | Fresh HTML per request, then React hydrates it in the browser. | A product page or news article that must be indexed by search engines and show content immediately. |
| **SSG** (static site generation) | HTML generated once at build time, then optionally hydrated. | Documentation, a marketing site, or a blog where content changes on deploys rather than per request. |

**Why this lab is CSR:** Vite serves `index.html` with an empty `<div id="root">`; React Router swaps components in the browser using the History API. There is no server render step.

## What hydration is

Hydration is the process where React takes server-rendered or statically generated HTML and attaches event handlers and component state to it, instead of throwing the HTML away and re-rendering from scratch. `hydrateRoot` expects the first client render to match the server HTML. A mismatch (for example, rendering `Date.now()` or `Math.random()` on both sides) produces a hydration warning and React has to repair the DOM.

This lab is CSR-only, so it uses `createRoot`, not `hydrateRoot`. An SSR/SSG version of the same routes would render on the server first, then hydrate.

## When Context is the wrong tool

Context is a dependency-injection mechanism for low-frequency global values (theme, current user, locale). It is the wrong tool when:

- **The value changes frequently.** Every consumer re-renders when the context value changes, even if it only reads one field. A store with selectors (for example Zustand or Redux) avoids that.
- **It is used as a data-fetching cache.** Context has no caching, deduplication, retries, or invalidation. A data library (TanStack Query, SWR) or route loaders should own server state.
- **Only one or two children need it.** Passing props is simpler and keeps the data flow visible; context adds indirection.
- **It replaces local state.** If a value is used by one component, `useState` in that component is clearer.

Rule of thumb: context for *broadcast*, props for *composition*, a state/data library for *frequent or server state*.

## Part D — StrictMode and effect cleanup

`useViewportWidth` adds a `resize` listener and returns a cleanup that removes it. In development, `<StrictMode>` intentionally runs effects as **mount → cleanup → mount**. On the first mount the listener is added, the simulated cleanup removes it, and the second mount adds it again.

The visible lesson: the listener count stays at **one**. Without the cleanup function, StrictMode would leave **two** listeners attached, which is exactly the kind of leak that happens in production when a component unmounts without cleanup. StrictMode makes the bug obvious in development instead of letting it accumulate silently.

The same pattern applies to timers, subscriptions, WebSocket connections, and fetch requests with an `AbortController`.

## Bonus — data router loader

`src/router.jsx` uses `createBrowserRouter` and `src/data/users.js` exports `userDetailLoader`:

```js
export async function userDetailLoader({ params }) {
  await wait(250);
  const user = getUserById(params.id);
  if (!user) {
    throw new Response('We could not find a user with that id.', {
      status: 404,
      statusText: 'User not found',
    });
  }
  return user;
}
```

`UserDetail` reads the resolved user with `useLoaderData()` and the raw id with `useParams()`. While the delayed loader is pending, `useNavigation()` in `Layout` shows a progress bar. An unknown id throws a `Response`, which renders the nearest `errorElement` (`RouteError`). This is the bonus part of the assignment.

## Auth stub limits

`AuthContext.login(email)` waits briefly to simulate a request, then stores `{ id, name, email }` in memory. It is intentionally not persisted, so refreshing signs the user out. The `TODO Unit 2` comment marks where `POST /auth/login` will replace the stub. No password is collected or stored.

## Persisted search

`useLocalStorage('frontend-lab.users-search', '')` keeps the Users search box across reloads. The initializer is lazy and guarded with `try/catch` so blocked storage (private mode, restricted iframe) falls back to the initial value, and writes never crash the page.
