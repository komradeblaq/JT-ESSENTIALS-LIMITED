# JT Essentials Limited — combined professional cart, navigation & COA update

This package supersedes the earlier COA and Order Update ZIP. It is an additive update for the existing GitHub repository used by Cloudflare Workers. Do not replace the repository with this ZIP or delete its existing files; merge the package contents into the repository root.

## Deployment
1. Extract the archive.
2. Upload/merge the six HTML files and the contents of assets/ and coa-documents/branded/ into the matching locations in the existing repository.
3. Commit to the existing production branch. Cloudflare will use the already configured deployment process.
4. Confirm the original products, contact links, client feedback, SEO pages and photos are still present. Open the menu on the homepage and each separate page, check the enabled item, add multiple products, edit kg/bag quantities, check the order form, and view the branded and original COA PDFs.

No changes to Wrangler, build/deploy commands, domain DNS, redirects, SSL, sitemap or robots.txt are included.

## Maintenance
- The original six HTML pages are included with only additional stylesheet/script references. Existing site scripts, styles, product catalogue, assets and original reports remain in the repository unchanged.
- assets/current-navigation.js adds active page/section tracking; assets/premium-experience.css provides new styles.
- assets/order-quantities.js enhances the existing cart and form at runtime; preserves customer fields, storage, recipients and existing source as fallback. Whole bags and positive kg quantities are validated. Listed product rates are shown, but no bag weight is inferred and pricing/delivery are confirmed by JT Essentials.
- assets/coa-branded.js maps 11 supplied JT-branded copies to their already-existing original report paths. Original documents remain available. Keep the original report and add its branded counterpart to coa-documents/branded/; extend the mapping as needed. The original COA registry and viewer are not replaced.
- Groundnut cake is shown as a supplier reference; the original report's client, results and sample identifiers are retained rather than presenting it as a JT batch certificate.
