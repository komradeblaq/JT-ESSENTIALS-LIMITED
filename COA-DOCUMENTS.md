# COA documents

The catalogue shares the existing 31-product list in assets/products.js. The approved registry, assets/coa-documents.js, maps existing product keys to original files in coa-documents/. This is the only document data file that needs updating when reports are added; the search, filters, document viewer, and download logic do not need rewriting.

## Included reports

- MAIZE: two supplied PDF versions, same lab reference DN/J12/553. The version with stated limits records moisture of 12.34% against the 11.0% maximum and recommends further drying. Both copies are retained, with the qualification surfaced in the catalogue.
- SOYA MEAL: three-page supplied soybean meal analysis report, including reference-range qualifications.
- FULL FAT SOYA: one report.
- GROUNDNUT CAKE: one Bayero University Kano proximate analysis report, naming El Umar Global Ventures as client. JT Essentials confirmed permission to include it. Source client, date and batch are unchanged.
- PALM KERNEL CAKE: one report.
- LYSINE: two supplied PDF versions, same laboratory reference DN/J12/556; these are not two different confirmed batches.
- METHIONINE: one report.
- TOXIN BLINDER: one toxin binder report. The COA page uses the correct display spelling “TOXIN BINDER”, and retains the original catalogue product key for compatibility.
- DCP: one report.

Materials without uploaded analysis reports retain a product-specific WhatsApp request action.

## How to add a report

1. Copy the approved original to the coa-documents/ folder, using a unique descriptive filename.
2. In assets/coa-documents.js find the exact existing product key or add a key using the existing data structure. Add the source filename, title, date and lab reference. Use a batch field only if the document actually states a batch. Optional note and warning fields preserve meaningful report caveats.
3. Commit both the original file and the data registry. Test the Cloudflare preview and the View PDF and Download PDF links.

The PDFs are supplied documents, not independently verified certifications. Never infer conformity, invent nutrient values, or represent these sample-specific results as guaranteed specifications for every inventory batch.
