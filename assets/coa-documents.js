/* COA document registry — data only. Add approved source files and metadata here.
 * Keep laboratory references distinct from batch numbers. Preserve report caveats.
 * No application code changes or build process required.
 */
const coaDocuments = {
  "MAIZE": [
    {
      "title": "Laboratory analysis — with limits",
      "file": "coa-documents/maize-with-limits.pdf",
      "date": "22 December 2026",
      "reference": "DN/J12/553",
      "issuer": "Diversay laboratory analysis report",
      "note": "The report lists 12.34% moisture against an 11.0% maximum and recommends further drying. Review the original report; the result is not an all-parameter pass.",
      "warning": true
    },
    {
      "title": "Laboratory analysis — alternate copy",
      "file": "coa-documents/maize-report-2.pdf",
      "date": "22 December 2026",
      "reference": "DN/J12/553",
      "issuer": "Diversay laboratory analysis report",
      "note": "Same laboratory reference and reported sample values as the version with limits. Refer to that version for the moisture qualification."
    }
  ],
  "SOYA MEAL": [
    {
      "title": "Soybean meal analysis report",
      "file": "coa-documents/soya-meal-analysis.pdf",
      "date": "17 March 2026",
      "reference": "SBM (B) 12122025.nir",
      "issuer": "JT Essentials Limited — supplied NIR analysis report",
      "pages": 3,
      "note": "The report includes results and reference ranges, with some amino-acid results marked OUT. Review all three pages.",
      "warning": true
    }
  ],
  "FULL FAT SOYA": [
    {
      "title": "Laboratory analysis report",
      "file": "coa-documents/full-fat-soya.pdf",
      "date": "22 December 2026",
      "reference": "DN/J12/555",
      "issuer": "Diversay laboratory analysis report"
    }
  ],
  "PALM KERNEL CAKE": [
    {
      "title": "Laboratory analysis report",
      "file": "coa-documents/palm-kernel-cake.pdf",
      "date": "22 December 2026",
      "reference": "DN/J12/554",
      "issuer": "Diversay laboratory analysis report"
    }
  ],
  "LYSINE": [
    {
      "title": "Laboratory analysis — copy 1",
      "file": "coa-documents/lysine-report-1.pdf",
      "date": "22 December 2026",
      "reference": "DN/J12/556",
      "issuer": "Diversay laboratory analysis report",
      "note": "The document reports sample composition; a lysine-specific assay is not listed."
    },
    {
      "title": "Laboratory analysis — copy 2",
      "file": "coa-documents/lysine-report-2.pdf",
      "date": "22 December 2026",
      "reference": "DN/J12/556",
      "issuer": "Diversay laboratory analysis report",
      "note": "Same laboratory reference and reported values as copy 1."
    }
  ],
  "METHIONINE": [
    {
      "title": "Laboratory analysis report",
      "file": "coa-documents/methionine.pdf",
      "date": "22 December 2026",
      "reference": "DN/J12/557",
      "issuer": "Diversay laboratory analysis report",
      "note": "The document reports sample composition; a methionine-specific assay is not listed."
    }
  ],
  "TOXIN BLINDER": [
    {
      "title": "Laboratory analysis report",
      "file": "coa-documents/toxin-binder.pdf",
      "date": "22 December 2026",
      "reference": "DN/J12/558",
      "issuer": "Diversay laboratory analysis report",
      "note": "The document reports moisture and ash; toxin-binding efficacy is not tested in the listed results."
    }
  ],
  "DCP": [
    {
      "title": "Laboratory analysis report",
      "file": "coa-documents/dcp.pdf",
      "date": "22 December 2026",
      "reference": "DN/J12/559",
      "issuer": "Diversay laboratory analysis report"
    }
  ],
  "GROUNDNUT CAKE": [
    {
      "title": "Proximate analysis report",
      "file": "coa-documents/groundnut-cake-reference.pdf",
      "date": "23 September 2026",
      "batch": "EPB-4A8 2017-12275",
      "issuer": "Bayero University Kano, Department of Biochemistry",
      "note": "The original report names El Umar Global Ventures as the client. Results relate to the identified sample and batch."
    }
  ]
};
