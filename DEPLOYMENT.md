# JT Essentials Limited — deployment and maintenance

This release is a portable static website. It does not require npm, a framework, an API server, a database, or hosting-specific application code. All pages, scripts, stylesheets, photos and PDF reports are in this folder. The existing custom domain remains jtessentialslimited.com.

## Deploy to Cloudflare Pages using GitHub

1. Extract the site ZIP. Commit the extracted files and folders (including hidden files) to the root of the existing GitHub repository. Do not commit the ZIP itself or wrap all the files in a second folder. The repository root must contain index.html, coa-analysis.html, assets/, images/, coa-documents/, CNAME, _headers, and .nojekyll.
2. Sign in to Cloudflare, navigate to Workers & Pages, and create/import a **Pages project** from the GitHub repository.
3. Use these project settings:

| Setting | Value |
| --- | --- |
| Production branch | main (or the actual branch containing the finished site) |
| Framework preset | None |
| Root directory | Repository root (leave blank) |
| Build command | exit 0 |
| Build output directory | . |
| Environment variables | None |

Cloudflare Pages can serve the existing static files as-is; no package installation or source rewrite is required.

4. Deploy and first open your project's temporary pages.dev URL. Test the home page, COA catalogue, PDFs, photos, filtering, cart/order forms, farm tools, consultancy, and mobile menu. Test the WhatsApp destination without sending a test order. Test a non-existent URL to verify the custom 404.
5. Add jtessentialslimited.com under Pages → Custom domains. Set up the domain in Cloudflare DNS, carefully preserving every existing Google-verification, email/MX, SPF, DKIM, TXT, and other necessary DNS record from Namecheap. Change Namecheap nameservers to the two assigned by Cloudflare only after completing the checks and confirming the DNS import. Follow Cloudflare's custom-domain validation steps and remove any conflicting old GitHub hosting records at the correct point during the switch.
6. Configure www.jtessentialslimited.com to redirect to https://jtessentialslimited.com using Cloudflare's dashboard (preserve the path and query string). Keep the GitHub Pages deployment available until the new domain and HTTPS work from real networks. Verify both the apex and www, including testing on the affected Lagos ISP, and only then disconnect the old hosting.

Cloudflare Pages may redirect .html URLs to their extensionless counterparts automatically. Existing links work on both GitHub Pages and Cloudflare Pages; no URL rewrite in the source is needed.

Official documentation:
- https://developers.cloudflare.com/pages/framework-guides/deploy-anything/
- https://developers.cloudflare.com/pages/configuration/build-configuration/
- https://developers.cloudflare.com/pages/configuration/serving-pages/
- https://developers.cloudflare.com/pages/configuration/custom-domains/

## Direct upload alternative

Cloudflare Pages also supports a Direct Upload project. Use Git integration if you want automatic deployment on GitHub pushes. The same extracted site files work without changing their code. Do not create a Direct Upload project if you plan to use Git integration for this same project.

## Local preview

Double-click index.html to open the basic offline site, or serve the extracted folder using a local static HTTP server (e.g. Python's `python -m http.server 8000`, then visit http://localhost:8000). The PDF viewer and external WhatsApp links work best over a web server. Mobile and desktop testing should be repeated on the Cloudflare preview before the domain is switched.

## Routine updates

- Change product names/prices/photos in the data-only file assets/products.js.
- Add approved reports to coa-documents/ and update the data-only registry assets/coa-documents.js. The COA catalogue automatically updates, including its search, availability labels, report counts, source metadata, View PDF, and Download PDF links.
- Use unique, lowercase, hyphen-separated filenames with the original file extension. Do not change PDF content or report qualifications.
- Keep the catalogue's existing product key the same when changing presentation labels. Use the original product keys in the document registry.
- Push changes to GitHub; a connected Cloudflare Pages project redeploys automatically. No rebuilding the COA page or migrating hosting is needed.

The existing CNAME and .nojekyll support GitHub Pages. Cloudflare automatically interprets _headers and provides basic response headers and revalidation for document updates. The project does not hardcode a pages.dev hostname or rely on GitHub-specific APIs. No domain or DNS change has been performed inside this release.
