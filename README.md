# Fast Flex Movies — starter project

A responsive movie/TV discovery website built with plain HTML, CSS and JavaScript. It uses TMDB for metadata and artwork. A Capacitor wrapper is included for building an Android APK.

## Included
- Responsive dark streaming-style UI
- TMDB-powered trending, popular movies, popular TV, search, genre and year filters
- Detail pages with synopsis, genres, rating and YouTube trailer links
- Local watchlist
- PWA manifest and service worker
- Capacitor Android wrapper configuration
- Licensed playback placeholder: only plays a URL you add and confirm you have rights to distribute

## 1. Get TMDB metadata working
1. Create a TMDB account and request an API key: https://www.themoviedb.org/settings/api
2. Open the website over HTTPS or localhost.
3. Click the gear icon and paste your TMDB **API v3 key**.
4. Save. The catalog loads automatically.

For a quick local test, use a local static server rather than opening `index.html` as a `file://` URL:
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080`.

### Important API-key security
This starter stores the TMDB key in browser localStorage and sends it to TMDB from the browser. That is convenient for a private prototype, but it is **not safe for a public production deployment**: visitors can inspect the key. Before public launch, move TMDB requests behind a small server-side proxy (for example, a serverless function) and keep credentials in server environment variables. Follow TMDB's current attribution and branding rules: https://developer.themoviedb.org/docs/faq

## 2. Licensed streaming
TMDB provides metadata, not full movie files or streaming rights. Do not scrape or embed streams from HDMovie2, MovieBox, unofficial IPTV sites, or other sources without permission.

To connect real playback:
- Obtain written distribution/streaming rights for each title or use verified public-domain/openly licensed films.
- Host or obtain authorized HLS/DASH playback URLs from your licensed provider/CDN.
- Add the authorized URL in Settings, together with a rights/provider note.
- For a real catalog with per-title playback, replace the single demo URL in `app.js` with a server-side title-to-stream mapping. Do not expose private provider tokens in frontend code.
- Add signed URLs, entitlement checks, geo/territory rules, DRM if required by your contracts, and takedown/contact processes as required by the provider and applicable law.

The current prototype only exposes a single optional demo playback URL in Settings. It is not a complete subscription/DRM backend.

## 3. Run as Android APK (Chromebook/Linux or computer)
Install Node.js and Android Studio/Android SDK. Then, from this folder:
```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```
In Android Studio:
1. Wait for Gradle sync.
2. Connect a device or create an emulator.
3. Choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
4. Find the debug APK at `android/app/build/outputs/apk/debug/app-debug.apk`.

For a signed release APK/AAB, create a signing key and use Android Studio's **Build > Generate Signed Bundle / APK**. Never share your signing key.

## 4. Hosting the website
Deploy this folder to any static HTTPS host (for example, Netlify, Cloudflare Pages, or GitHub Pages). For public production use, implement the server-side TMDB proxy first. The APK can point to the same hosted website after you decide to use remote hosting, or bundle the local web assets as currently configured.

## 5. Limitations
- No movie/video files are included.
- No unauthorized streams are scraped or copied.
- Watchlist is local to the current browser/device; it does not sync between users/devices.
- No login, cloud sync, payments, ads, recommendations engine or admin CMS yet.
- The sample APK is not prebuilt; Android build tools are required to compile it.

## 1A. Secure automatic catalog API (recommended for public hosting)
This project now includes `api/tmdb.js`, a Vercel serverless proxy. It keeps your TMDB key on the server instead of exposing it in `app.js` or visitors' browsers.

1. Request/manage credentials at https://www.themoviedb.org/settings/api.
2. Deploy this project to Vercel (import the project folder/repository).
3. In Vercel, open **Project → Settings → Environment Variables**.
4. Add `TMDB_READ_ACCESS_TOKEN` with your Read Access Token (recommended). Alternatively, add `TMDB_API_KEY` with your v3 key. The proxy prefers the Read Access Token if both exist.
5. Redeploy. The website calls `/api/tmdb` automatically; credentials are not entered in the browser Settings panel.

The proxy only permits the read-only TMDB endpoints used by this catalog and caches responses briefly. If you bundle the website into a Capacitor APK, the serverless endpoint will not exist inside the APK; for a connected APK, point the app at your deployed HTTPS API host or load the hosted site. Never ship a private TMDB credential inside the APK.

For a quick local static preview, the proxy is not available through `python3 -m http.server`; run the serverless function using the hosting provider's local development tools or deploy to Vercel.


## TMDB credentials (secure setup)

For deployment, open your hosting provider's Environment Variables settings and add:

- `TMDB_READ_ACCESS_TOKEN` = your TMDB API Read Access Token (recommended)
- OR `TMDB_API_KEY` = your TMDB v3 API key

The serverless function uses the Bearer Read Access Token when available; otherwise it uses the v3 key. Do not paste real credentials into `app.js`, `index.html`, Git, or a public ZIP/APK. After changing environment variables, redeploy the site. The browser UI intentionally does not store TMDB credentials.
