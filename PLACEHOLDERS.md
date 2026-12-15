# Placeholders and open configuration

Everything listed here must be resolved before the site goes live. Placeholder texts in the code use
the marker `[[PLATZHALTER: …]]` so they can be found with a text search.

## Configuration (environment variables)

| Variable                    | Used for                                                                        | Without it                                                                        |
| --------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_DOCS_BASE_URL` | Base URL of the nine credential PDFs and the CV (`/<file name>`)                | The "pdf" entries in the credentials table are rendered as disabled items.        |
| `NEXT_PUBLIC_CV_FILE`       | File name of the CV in the same storage, e.g. `Lebenslauf-Steven-Cleveland.pdf` | The CV button in the profile and the CV tile in the contact section are disabled. |
| `NEXT_PUBLIC_SITE_URL`      | Canonical URLs, hreflang, `sitemap.xml`, `robots.txt`                           | Falls back to `http://localhost:3000`.                                            |

The CV (web version without private details) lies as `Lebenslauf-Steven-Cleveland.pdf` in the document
storage next to the credential PDFs, and `NEXT_PUBLIC_CV_FILE` is set in the hosting project for all
environments. Public variables are inlined at build time, so the button works from the next build on.

## Placeholder texts

None. A disabled "pdf" entry in the credentials table shows the same note as the CV button: "Das PDF
wird noch bereitgestellt." / "The PDF will be available soon."

## Content to confirm

| Where                                                                | What to check                                                                                                                                  |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Reference quotes (`practice.voices`)                                 | The German quotes are taken word for word from the employment references; the English ones are translations. Read both once before going live. |
| Agent flow labels (`projects.agentFlow`)                             | The German steps follow the approved draft; the card heading, the badge and the English steps were added during implementation. Confirm them.  |
| Screenshot of this application (`src/assets/projects/bewerbung.png`) | A real capture of the first world (production build, 1440 × 900). Capture it again once the first world changes, so it matches the live page.  |

Confirmed (2026-12-15): the gallery button "details", the dialog bar `details/<case>.md` and the portal
indicator "Welt n → m · …" / "World n → m · …" stay as implemented.

## Image sources

| Image                             | Source                                                                                                                                                                                                          |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/assets/projects/touren.webp` | The applicant's own public repository (`Taris87/dispo-assistent`, `docs/images/planung-fahrzeug.webp`), unchanged. Shows test data only. Map data © OpenStreetMap contributors (ODbL), credited on the picture. |

## Legal pages

Imprint and privacy policy: have both texts checked before going live. The privacy policy is a factual draft limited to Vercel hosting.
