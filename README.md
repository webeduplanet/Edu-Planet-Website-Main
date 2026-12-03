# EduPlanet Independent School website

The Grade R–12 website is at the repository root, with Foundation, Intermediate, Senior and FET phase pages. UX, consistency and SEO improvements from the 20–21 October 2026 reviews are prepared locally for review.

## Local preview

Build the private review with `python3 tools/publish-focused/prepare_review_branch.py --preview`, then serve the repository with a static server, for example:

```text
python3 -m http.server 8001 --bind 127.0.0.1
```

Open `http://127.0.0.1:8001/`.

## Current experience

- Direct Google application links and shared View fees access.
- Careers page for teaching and administration applications, with a Google Form and a CV email address.
- Ungated 2027 grade-fee popup with a fixed title/close control and Apply action.
- Tuition-led 2027 fee popup with clickable grade-specific inclusions, an optional stationery offer and prominent scholarship interest. Aftercare is free for Grades R–1 and R650/month for Grades 2–12.
- Direct Google Calendar booking links for school visits, with phone, WhatsApp and email available for help.
- Concise phase-specific copy, consistent names/actions/footer and mobile refinements.
- Poster-first mobile hero and a quiet desktop background video; no visible video control.
- Distinct metadata, canonical URLs, school structured data, sitemap and public search-indexing settings.
- Facilities and uniform guidance, 23 recovered old school routes, old application-PDF recovery and a helpful 404 page.
- Local PDF drafts and intermediate files excluded from published uploads.

No live deployment has been performed as part of this implementation.

## Editing and checks

See [source and release instructions](tools/publish-focused/README.md). Edit the durable sources in `tools/publish-focused/reviewed-source/`, then rebuild. The historical `tools/build_pages.py` generates an older website and must not be used for this version.

```text
python3 tools/publish-focused/prepare_review_branch.py
python3 tools/publish-focused/check_site.py
node --test tools/fee-enquiry-integration/popup.test.cjs
```

The generator requires Python 3 and Pillow. `--preview` produces explicitly non-indexable private-review files; the default prepares public-release files. Neither command publishes the website.

## External connections

Fees collect no contact details. Scholarship interest links directly to the supplied sponsorship Google Form; the former website email popup has been removed. Google Form access, responses and notifications are controlled by its owner. The Meta Pixel sends a PageView event on each page. The owner-supplied application PDF is linked from Admissions. The supplied school-visit booking calendar is connected. Google Form editing, verified evidence and a live deployment check remain separate owner/account tasks.
