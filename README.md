# PsiControle Landing Page

Static multilingual landing and legal site for **PsiControle**, a native iPhone and Mac app for organizing patients, schedules, recurring appointments, reminders, finances, Siri/Shortcuts workflows, and optional Calendar integration.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Redirects to the saved/browser language (Portuguese by default) |
| `/pt-BR/` | Portuguese landing page |
| `/en/` | English landing page |
| `/es-ES/` | Spanish (Spain) landing page |
| `/es-419/` | Latin American Spanish landing page |
| `/pt-BR/privacy.html` | Portuguese Privacy Policy |
| `/pt-BR/terms.html` | Portuguese Terms of Use |
| `/en/privacy.html` | English Privacy Policy |
| `/en/terms.html` | English Terms of Use |
| `/es-ES/privacy.html` | Spanish (Spain) Privacy Policy |
| `/es-ES/terms.html` | Spanish (Spain) Terms of Use |
| `/es-419/privacy.html` | Latin American Spanish Privacy Policy |
| `/es-419/terms.html` | Latin American Spanish Terms of Use |
| `/sitemap.xml` | Sitemap with `hreflang` alternates for every page |

## App Store Link

Set the localized download URLs in one place:

```js
// assets/js/config.js
window.PSICONTROLE_CONFIG = {
  APP_STORE_URL_EN: "https://apps.apple.com/us/app/id6772772414",
  APP_STORE_URL_PT_BR: "https://apps.apple.com/br/app/id6772772414",
  APP_STORE_URL_ES_ES: "https://apps.apple.com/app/id6772772414",
  APP_STORE_URL_ES_419: "https://apps.apple.com/app/id6772772414"
};
```

Download links use the stable app ID rather than a title that can change. Portuguese uses the Brazil storefront, English uses the US storefront, and both Spanish versions (`es-ES`, `es-419`) use the international link because the Spain storefront currently returns a missing page. App availability still depends on the visitor’s App Store account region. Each download button has the same URL in its HTML so it remains usable without JavaScript. The script selects the configured URL from the current page language.

## Tech

- Static HTML, CSS, and JavaScript only.
- No build step.
- No frameworks.
- No analytics.
- No cookies.
- DigitalOcean App Platform static-site compatible.
- Responsive layout focused on iPhone/iOS presentation.

## Deployment

- Production: `https://psicontrole.app.br`
- Hosting: DigitalOcean App Platform
- Source: automatic deployments from the `main` branch
- GitHub Pages is a legacy fallback, not the production environment. Do not use
  its URLs in the app or App Store metadata, and do not disable it while a
  released app version still references those URLs.

## Local Preview

```bash
python3 -m http.server 8080
```

Then open:

```text
http://localhost:8080/
```

## Contact

contato@desouza.dev.br
<!-- campaign:start -->
## Marketing campaign

The `rotina-sob-controle-v1` campaign includes a recorded app demonstration in `assets/video/{pt-BR,en,es-ES}/`. The website remains static, without third-party video embeds or tracking scripts. Videos use `preload="none"` and require a visitor action to play; each locale includes a transcript and a captions file.

Set real, approved custom product page URLs in `assets/js/config.js` under `CPP_URLS`. Empty or invalid custom URLs fall back to the localized default page. Set `CAMPAIGN_PROVIDER_TOKEN` only to the real provider token from App Store Connect to enable campaign attribution. No tokens or page IDs are invented.

To update the demonstration, replace each locale's `demo.mp4`, `poster.jpg`, and `captions.vtt` together, then align the transcript in the corresponding landing page. Use authorized app recordings with fictional data, preserve the iPhone interface, and review the local preview before committing.

Pushing `feature/static-website` updates the review branch. Merging its pull request into `main` triggers the existing DigitalOcean deployment.
<!-- campaign:end -->
