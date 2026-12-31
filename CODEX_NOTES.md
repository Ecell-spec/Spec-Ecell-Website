# Homepage integration

Apply after merging the assets branch. Use the existing hero container and class. This decorative, silent video has a 1280 × 720 first-frame poster. On reduced motion, present the poster and pause playback. In production test the MP4 and WebM on the target devices. The MP4 is the smaller of these two encodes.

```html
<video class="hero-video-el" poster="videos/hero-poster.jpg" width="1280" height="720" autoplay loop muted playsinline preload="metadata" disablepictureinpicture aria-hidden="true">
  <source src="videos/hero-small.mp4" type="video/mp4">
  <source src="videos/hero.webm" type="video/webm">
</video>
```

Register once in the public entry point after deploying under HTTPS (localhost works). The service worker caches an offline navigation fallback and a small list of public static assets. Attendance, authentication, remote images, registration data and submissions require connectivity. Increase the cache version when replacing precached files.

```js
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(console.warn));
```

## Image integration

Keep existing alt text, classes and loading behavior on each img. Use intrinsic dimensions from this inventory. Where the layout uses flex or grid, size the picture wrapper to match the current image box before applying sitewide. Prefer the smallest acceptable derivative per image. WebP was encoded losslessly. AVIF is a perceptual encode. The PNG counterparts in optimized/ preserve decoded pixels.

| Original | Width | Height | Original bytes | WebP bytes | AVIF bytes |
|---|---:|---:|---:|---:|---:|
| contact-idea-box.jpg | 664 | 928 | 111673 | 339282 | 90057 |
| ecell-logo-white.png | 1254 | 1254 | 610042 | 302524 | 73077 |
| ecell-logo.png | 501 | 498 | 138270 | 74376 | 21973 |
| ecell-watermark.png | 1254 | 1254 | 665739 | 364696 | 88800 |
| spec-college-logo.png | 2000 | 2000 | 191345 | 32658 | 45763 |

```html
<picture>
  <source type="image/avif" srcset="images/optimized/contact-idea-box.avif">
  <source type="image/webp" srcset="images/optimized/contact-idea-box.webp">
  <img class="ct-box-img" src="images/contact-idea-box.jpg" width="664" height="928" alt="SPEC E-Cell Idea Box" loading="lazy" decoding="async">
</picture>
```

## Public accessibility and SEO audit

Headless Chrome and axe-core examined the rendered home, contact, team, blog, events, about and achievements routes. The same scan covered admin sign-in, the scanner entry and the offline page. These were desktop snapshots without staff credentials or camera hardware. Passing a snapshot does not establish WCAG AA conformance.

1. **High — contrast.** Home and contact each reported two failures including the live banner (#liveBanner > div). Events reported eight including the timeline navigation label. Achievements reported one on .achp-burgundy. Give text a stable contrasting background during transitions. Choose at least 4.5:1 for ordinary text and 3:1 for large text. Check again on dark/light boundaries.
2. **High — keyboard navigation.** Replace the public app-root div with a main landmark, give it tabindex="-1" and add a visible-on-focus skip link. Move focus to the new heading on route navigation. The team preview uses a role=button ancestor around a close button and profile links. Give the open action its own native button and keep the detail controls as siblings.
3. **High — motion.** Offer a keyboard-accessible pause control for continuous hero/marquee motion. Honor reduced motion in JavaScript scroll and animation loops too. Confirm content remains visible when animations are disabled.
4. **SEO — URL resolution.** Rendered titles and h1s are present on the routes sampled. About, Team, Events, Blog and Achievements emit clean path canonicals despite hash navigation. Verify each clean URL serves the matching content on a direct request with the deployed hosting configuration before listing it. Contact currently canonicalizes to the homepage. Keep the sitemap limited to confirmed public document URLs. Staff and offline pages use noindex.
5. **Follow-up coverage.** Test mobile zoom, keyboard modal return focus, a populated event and article detail, scanner camera permissions and staff-only screens with authorized fixtures. Home content and contrast can change as Firestore data arrives.

## Per-event registration destination

Admin saves an optional normalized registrationSheetUrl on each events document. The Google backend must resolve this field from the trusted event ID for both registration and attendance. Never accept a destination from participant or scanner input, and never fall back to a shared workbook. A missing or inaccessible workbook must report a setup error once the integration is enabled. Each workbook must grant the organizer account edit access while remaining restricted. Saving a URL does not initialize or connect that workbook yet.

## Registration server bridge

Deploy integration/bridge.gs together with integration/registrations.gs only after configuring a dedicated server gateway. Store REGISTRATION_BRIDGE_SECRET on the gateway and in Apps Script properties. Keep it out of public JavaScript. Set PROOF_FOLDER_ID to a restricted Drive folder accessible to the organizer. The gateway must load events by ID from Firestore, verify staff identity for attendance, rate-limit registrations and validate fields. Generate QR PNGs on the gateway with payload event ID plus pass UUID and call sendPass with the matching row and pass. The scanner submits those two identifiers to the staff gateway. The homepage submits registration and proof to the gateway and uses the returned pass. Do not switch either client until the gateway is deployed and tested.

## Staging website verification

The standalone loopback page in staging-gateway/preview.html uses a local operator token and a persistent event-to-sheet mapping. It accepts the dedicated staging workbook only. The scan control reads QR images, including camera captures on supported phones. The original event is staging-qr-test. The separate staging-website-test uses a new tab in the same workbook.

For a new Apps Script version, combine integration/bridge.gs, integration/registrations.gs and integration/staging-resources.gs in Code.gs, retain the existing manifest and script properties, and update the existing staging deployment. The new template includes the inline QR only. Do not deploy to production.

Install dependencies in staging-gateway and run node staging-gateway/test-website.cjs with Chrome installed. The default test uses simulated Google services. The optional --verify-existing mode requires STAGING_REGISTRATION_BRIDGE_SECRET in the server environment and checks the existing staging passes by decoding images and issuing repeat scans. It does not submit new registrations or send mail.

### Staging Admin route

The staging gateway serves /admin.html from the Admin document head and its staging controls. It omits the production Admin scripts, blocks external browser API requests, and uses only the private staging workbook. The selected event ID controls the saved workbook, registration tab, QR namespace, attendance row, and printable tab. The Google bridge allowlists the workbook and event IDs. The regular production Admin page is outside this route.

Set the gateway environment values STAGING_SHEET_URL, STAGING_REGISTRATION_BRIDGE_URL, STAGING_REGISTRATION_BRIDGE_SECRET, STAGING_OPERATOR_TOKEN and STAGING_CONFIG_PATH before starting node staging-gateway/local.cjs. Use private storage for the configuration file and keep the bridge secret out of the browser. The staging-only operator token is entered in the local page. Run node staging-gateway/test-website.cjs for a simulated test. The --live-website --admin option creates real staging records and sends email to both approved test addresses when the staging-admin-test event is empty.
