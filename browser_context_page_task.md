# Playwright Browser / Context / Page Task

Use `browser-context-page-lab.html` to practice and verify **Browser**, **BrowserContext**, **Page**, **Browser lifecycle**, **Context isolation**, **Multiple pages**, **Multiple contexts**, **Creating/closing contexts**, **Creating/closing pages**, and **Incognito-like isolation**.

## Core Concepts to Understand

1. **`Browser` & `Browser lifecycle`**: A `Browser` is an instance of Chromium, Firefox, or WebKit (such as `chromium.launch()`). Its lifecycle covers launching the browser, running tests, and cleanly closing it with `browser.close()` so no stray processes remain.
2. **`BrowserContext` & `Incognito-like isolation`**: A `BrowserContext` is an isolated session environment inside a `Browser` (similar to an incognito window). Each context maintains its own `localStorage`, cookies, and session state.
3. **`Page` & `Multiple pages`**: A `Page` represents a single tab or window within a `BrowserContext`. A context can contain multiple pages, either opened via `context.newPage()` or spawned dynamically by actions like `window.open()` (popups/new tabs).
4. **`Multiple contexts`**: Creating multiple `BrowserContext` instances within a test or suite allows you to test independent sessions side by side without state leakage between them.
5. **`Creating/closing contexts` & `Creating/closing pages`**: Explicitly creating and closing pages (`page.close()`) and contexts (`context.close()`) frees resources and ensures predictable cleanup during manual context management.

## Tester Task Instructions

1. **Serve the HTML App Locally**
   * Start a local server in the folder containing `browser-context-page-lab.html` (for example, `npx http-server -p 3000` or VS Code Live Server) and open `http://localhost:3000/browser-context-page-lab.html`.
   * Verify the page renders controls for counter increment, note saving, state reset, opening a new tab (`#open-popup-btn`), and opening a secondary window (`#open-modal-win-btn`).

2. **Test `Browser` & `Browser lifecycle`**
   * Launch a browser instance manually (e.g., `chromium.launch()`), run checks against it, and call `await browser.close()` in cleanup.
   * Confirm the browser closes cleanly without hanging or leaving background processes.

3. **Test `BrowserContext` & Incognito-Like Isolation (`Multiple contexts`)**
   * Create two independent contexts (`contextA` and `contextB`) from the browser.
   * In `contextA`, click **Increment Counter** (e.g., 2 times) and save a note using `#note-input` and `#add-note-btn`.
   * Open the lab page in `contextB` and verify its counter is still `0` and its notes list is empty (confirming incognito-like isolation across contexts).

4. **Test `Page` & Multiple Pages Inside the Same Context**
   * Open two pages (`page1` and `page2`) inside the **same** `BrowserContext`.
   * Increment the counter or add a note on `page1`, then verify `page2` reflects the updated `localStorage` state (either via live `storage` sync or after `page2.reload()`).

5. **Handle New Tabs & Popups (`Multiple pages`)**
   * On a page, listen for the new page/popup event (`context.waitForEvent('page')` or `page.waitForEvent('popup')`) while clicking **Open External Help Tab** (`#open-popup-btn`) or **Open Secondary Window** (`#open-modal-win-btn`).
   * Assert the newly opened page URL contains `?tab=help` or `?win=secondary` and `#ctx-badge` displays `CHILD / POPUP PAGE`, then close the child page.

6. **Test Creating and Closing Contexts & Pages**
   * Verify `await page.isClosed()` is `false` while open, call `await page.close()`, and assert `await page.isClosed()` becomes `true`.
   * Create a context with pages, call `await context.close()`, and verify the context and its pages are closed cleanly.

7. **Verify State Reset & Compare Built-In Fixtures**
   * Click **Reset Local Counter** (`#reset-state-btn`) and confirm the counter resets to `0` and notes are cleared from `localStorage`.
   * Write a test using Playwright's built-in `{ page, context }` fixtures and compare it with manual `browser.newContext()` / `context.newPage()` management.