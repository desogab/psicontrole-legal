# PsiControle Landing Page

Static multilingual site for **PsiControle**. The landing pages showcase the iPhone app. The privacy policy and terms cover iPhone, Mac, and Android according to feature availability on each platform.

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
| `/sitemap.xml` | Sitemap with `hreflang` alternates for every localized page |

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

Download links use the stable app ID. Portuguese uses the Brazil storefront and English uses the US storefront. The Spanish pages use the international link because availability varies by country, and the Latin American page serves multiple storefronts. Each download button keeps its fallback URL in the HTML so it works without JavaScript.

## Tech

- Static HTML, CSS, and JavaScript only.
- No build step.
- No frameworks.
- No analytics.
- No cookies.
- DigitalOcean App Platform static-site compatible.
- Responsive layout focused on iPhone/iOS presentation.

## Deployment

DigitalOcean App Platform serves `https://psicontrole.app.br` from `main`. The `psicontrole-app` production spec is tracked in [`.do/app.yaml`](.do/app.yaml) and sets `deploy_on_push: true` for `desogab/psicontrole-legal`. GitHub Pages is a legacy fallback for released app versions that still reference it. Use the production domain for new app and store links.

1. Before merging, run `python3 scripts/check_site.py`. It checks the local routes, assets, fragments, language links, sitemap, and the structure and effective dates of the legal pages. Review the meaning of all four translations separately.
2. For legal changes, confirm the final effective date in all eight documents, including the visible date and the `<time datetime>` value. Publish by merging into `main` after explicit operator approval.
3. With `doctl` installed, authenticate locally using `doctl auth init`. Keep credentials in the local CLI configuration. Find the production app and check the deployment triggered by the merge:

   ```sh
   APP_ID=04c03af2-56f7-49ac-87cf-37fcf43ebe34
   doctl apps get "$APP_ID" --format ID,DefaultIngress,ActiveDeployment.ID,InProgressDeployment.ID
   doctl apps list-deployments "$APP_ID" --format ID,Cause,Phase,Created
   ```

   Verify that the deployment is active, that its cause names the `main` commit, and that the published routes respond. Check `/` and each locale's landing page, privacy policy, and terms. When a change adds or updates `robots.txt` or `sitemap.xml`, check those routes too.

4. To refresh the tracked spec, read production with `doctl apps spec get "$APP_ID"` and compare the result with `.do/app.yaml`. Confirm the repository, branch, and `deploy_on_push` setting, and review the export for credentials before committing it. Saving a spec in the DigitalOcean dashboard triggers a deploy, so apply production changes after operator approval.

### Store links and release coordination

- After the `es-419` routes are live, update `Constants.Legal.privacyPolicyURL(locale:)` in `desogab/psicontrole` so `es-419` and Latin American regional locales such as `es-MX` open `/es-419/privacy.html`. Keep `es-ES` on its existing route. Update privacy, support, and marketing in the Spanish (Mexico) App Store localization.
- Before the Android release, compare the privacy policy with the Data safety answers for the submitted build. Account for optional calendar events, exports, and encrypted backups written to user-chosen providers, as well as Play Billing. The Android system backup and device transfer remain disabled. The privacy policy URL for Play Console is `https://psicontrole.app.br/pt-BR/privacy.html`.

## Local Preview

```bash
python3 -m http.server 8080
```

Then open:

```text
http://localhost:8080/
```

## Contact

desogab@icloud.com
<!-- campaign:start -->
## Marketing campaign

The `rotina-sob-controle-v1` campaign includes a recorded app demonstration in `assets/video/{pt-BR,en,es-ES}/`. The website remains static, without third-party video embeds or tracking scripts. Videos use `preload="none"` and require a visitor action to play; each locale includes a transcript and a captions file.

Set real, approved custom product page URLs in `assets/js/config.js` under `CPP_URLS`. Empty or invalid custom URLs fall back to the localized default page. Set `CAMPAIGN_PROVIDER_TOKEN` only to the real provider token from App Store Connect to enable campaign attribution. No tokens or page IDs are invented.

To update the demonstration, replace each locale's `demo.mp4`, `poster.jpg`, and `captions.vtt` together, then align the transcript in the corresponding landing page. Use authorized app recordings with fictional data, preserve the iPhone interface, and review the local preview before committing.

<!-- campaign:end -->
