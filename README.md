# DeadInternet

Send an MSN nudge, change your MySpace Top 8, or build a GeoCities homepage and open it in Internet Explorer 6. DeadInternet puts ten hands-on recreations of early web and desktop software on one pixel-art desktop.

![The DeadInternet desktop with ten exhibits, a taskbar and a purple mountain landscape](docs/museum.jpg)

## Visit the museum

[Open DeadInternet on Cloudflare Pages](https://deadinternet-museum.pages.dev/)

Download [the standalone HTML file](dist/index.html) using GitHub’s **Download raw file** button and open it in your browser. The museum runs offline without an account or installation.

- Click or tap an icon to open an exhibit. **History** explains the period and links to sources. **Experience** takes you back to your session.
- Select the taskbar year or open **Start → Time Machine** and pick a year from 1994 to 2019. The ranges describe the product or interface era featured in each exhibit.
- Drag a title bar to move a window, double-click it to maximize, or resize from the striped corner. Press **Esc** to minimize. At widths up to 650 pixels, one window fills the desktop. Use Close to go back or switch apps on the taskbar.
- Tab through controls and press Enter to activate them. The Start menu also accepts arrow keys. Paint supports the arrow keys to move, Shift for ten-pixel steps and Space to begin or finish a stroke.

## Three things to try

### 1. Make a buddy icon

Open **Paint Classic** and draw a face. Choose **MSN** and click **Use in app**. Your drawing becomes your display picture in **MSN Messenger**. Send Alex a nudge and wait for a reply.

![MSN Messenger with a simulated conversation and a nudge](docs/messenger.jpg)

### 2. Make a homepage

In **GeoCities**, pick a neighborhood, change the colors and write a welcome message. Choose **Visit in IE** to open your page in **Internet Explorer 6**. Refresh the page to watch the visitor counter tick up.

![The GeoCities PageBuilder with a starfield, visitor counter and live preview](docs/geocities.jpg)

### 3. Revisit the family PC

Open **Windows XP** and find the to-do list in My Documents. Try a simulated call in **Skype Classic**, rearrange your **MySpace** profile, or make a Circle in **Google+**. Load your own music into **Winamp** and adjust the eight-band equalizer while browsing **Google Reader**. Press **J** and **K** to move between posts, **S** to star, and **M** to toggle read status.

## What stays on your device

The desktop saves preferences and explored exhibit IDs in local storage under `di.prefs.v1` when available. Choose **Read Me** to reset just your progress. **Start → About / Reset museum** clears the museum’s preferences, visits and welcome tip and reloads the desktop after confirmation. If storage is unavailable, the desktop keeps working in memory. Chats, profiles and posts are temporary. The GeoCities homepage and shared artwork can survive closing an exhibit, but disappear on reload. Use **Save PNG** to keep a drawing.

Sound effects are off by default. Winamp plays browser-supported files locally after you press Play and has a separate mute button. The audio never uploads. Skype uses no microphone or camera. Contacts and sample posts are fictional. The browser exhibit visits local pages only. External reading links open separately. The app includes no analytics or third-party runtime dependencies.

## Build and test

Use Node.js 20 or later. Run the following from the repository root.

```sh
node build.mjs
```

Open `dist/index.html` to see the result. The build combines the JavaScript, CSS and exhibit data into one file. The build also copies the desktop screenshot and ghost icon for sharing and browser tabs. Include the regenerated files with source changes.

The optional end-to-end suite uses Playwright in fresh Chromium contexts at 1280 × 800, 390 × 844 and 320 × 568.

```sh
npm install --no-save playwright
npx playwright install chromium
node test.cjs
```

To use an existing browser, set `BROWSER_CHANNEL` to `chrome` or `BROWSER_PATH` to the Chromium executable. Tests cover the desktop controls, all ten exhibits, shared art, local playback with silent audio, PNG export and saved progress.

## Add an exhibit

1. Add the exhibit metadata, historical context and sources to `src/collection.json`.
2. Draw an icon in `src/icons.js`. Match its name to the exhibit ID.
3. Add a JavaScript module and stylesheet to the file lists in `build.mjs`.
4. Register the exhibit in `src/main.js`. Its handler receives the container, window and metadata. Wrap event handlers and timers in `w.guard` so failures stay within the exhibit. Use the window's `cleanup` callback to release resources on close.
5. Update the exhibit count and tests, then rebuild.

The shared window manager lives in `src/shell.js`. The catalog, history tabs and Time Machine live in `src/museum.js`.

## Deploy to Cloudflare Pages

The live museum uses Direct Upload. Pushing to GitHub alone does not publish an update.

1. Run `node build.mjs` from the repository root.
2. Check that `dist` contains `index.html`, `ghost.svg`, `museum.jpg` and `_headers`. The last file sets the response headers on Cloudflare.
3. In Cloudflare, open **Workers & Pages**, select `deadinternet-museum` and create a production deployment. Upload the `dist` folder, or a ZIP with all four files at the archive root.
4. Open [the live museum](https://deadinternet-museum.pages.dev/) and check the exhibits.

The previous Netlify address is reserved for forwarding visitors. Keep its redirect separate from the Cloudflare files.

---

DeadInternet is an independent museum with original pixel art and selected simulations. It does not run the original programs or connect to their services. Product names and marks belong to their owners.
