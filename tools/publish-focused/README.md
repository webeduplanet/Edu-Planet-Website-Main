# EduPlanet website sources and release preparation

The Grade RR–12 website is at the repository root. Its durable editing sources are in `reviewed-source/`. The 20–21 October UX and SEO improvements are prepared locally; no deployment is implied by editing or rebuilding these files.

## Editing

Edit the page sources, `shared-footer.html`, styles and scripts in `reviewed-source/`. Admissions content is also kept in `enrolment-source/body.html`; update the matching Admissions page when changing that fragment. `enrolment-source/fee-dialogs.html` is the shared fee dialog, including the scholarship-form link, injected into every page. Core navigation/video behaviour lives in the root `assets/js/main.js`.

Build with Python 3 and Pillow installed:

```text
python3 tools/publish-focused/prepare_review_branch.py
python3 tools/publish-focused/check_site.py
node --test tools/fee-enquiry-integration/popup.test.cjs
```

The default build prepares production metadata, distinct descriptions, canonical URLs, School/WebSite/WebPage and breadcrumb structured data, a sitemap, robots.txt and a helpful 404 page. School details live in `reviewed-source/site-identity.json`; only verified details and profiles should be added. It does not publish anything. For a separate private review deployment, use `--preview` on both Python commands; that mode excludes the review from indexing. Rebuild without `--preview` before public deployment. The check is also run by the existing GitHub Pages workflow.

For a local preview, serve this complete checkout directly:

```text
python3 -B tools/publish-focused/serve_preview.py
```

The helper checks pages and local assets before starting, binds only to `127.0.0.1:8001`, and sends `Cache-Control: no-store`. It always serves the repository containing the helper; do not use a partial or disposable `/tmp` copy, whose missing styles, fonts, scripts or media can leave the page unstyled. Stop the server before starting another on the same port. Nothing is published by this command.

Do not run the historical `tools/build_pages.py`; it generates an older website. The latest owner edit, “Select your child’s phase”, is retained on Academics.

## Parent actions

- Every Apply now link opens the existing school Google application form directly.
- View fees opens the current page’s grade-fee popup. There is no contact gate. Only the selected grade is remembered in session storage; no contact details are stored there. Its WhatsApp action includes the selected grade and 2027 intake in the prepared enquiry; clearing the grade restores the general enquiry.
- Full benefits remain visible on Admissions. The fee popup leads with tuition and separates the monthly inclusions charge, complete monthly total and registration. Click the inclusions amount for grade-specific estimated benefits. Additional arrangements links to the optional Grade 4–12 stationery offer and PDF checklists. Aftercare is free for Grades RR–1 and R650/month for Grades 2–12.
- The homepage banner offers Book a school visit alongside View fees; phase exploration remains available below. Booking links open the owner-supplied Google Calendar booking page in a new tab. They work directly in HTML, including without JavaScript; `VISIT_CALENDAR_URL` stores the same link. Parents choose a time and complete their booking on Google Calendar. Phone, WhatsApp and email remain available for help.
- Step 1 and the Admissions FAQ download the owner-supplied application PDF from `assets/docs/application-form.pdf`. The exact supplied file is copied unchanged and downloaded as `EduPlanet-Application-Form.pdf`; no Google sign-in is needed. `APPLICATION_PDF_URL` stores the same local asset path.
- Register interest opens the supplied Google sponsorship form in a new tab. No scholarship contact details are collected or emailed by this website. Response collection and any email notifications are managed in the Google Form. `SCHOLARSHIP_FORM_URL` stores the link.

The application status and late-application notice are manually editable in `enrolment-config.json`. The current notice says 2027 applications are still open, with late applications considered case by case, subject to grade availability. The stationery pre-order deadline is separate.

## Hosting preparation

`vercel.json` includes 27 permanent redirects: 23 old school routes, two former sitemap addresses, `/index.html` to the canonical homepage, and the specific old 2024 application PDF to the current school-hosted PDF. The old Grade 8–9 GET page now leads to Senior Phase. Facilities and uniform guidance use existing approved information; Important Documents leads to the application/downloads section. Old routes are normalised without trailing slashes. The redirect destinations and fragments have been checked locally; Vercel routing itself needs a deployed preview/production check. The Python preview server and GitHub Pages do not apply `vercel.json` redirects. No blanket catch-all redirect is used.

Reports, tools, original source media and local `output/` and `tmp/` drafts are excluded from both publishing paths. The custom 404 page should retain an actual 404 status when the host serves a missing address.

## Still needed from the school or account owner

1. Edit the Google Form: ensure Grade RR is included in the grade choices; review its title, duplicate contact questions, academic-support wording, optional marketing questions, second page and confirmation. Website access alone does not grant editor access to that form.
2. The current application PDF and booking calendar have both been supplied and connected. Keep these destinations current in the source configuration and matching HTML links.
3. Confirm aftercare hours and availability, phase entry requirements, document checklist, subject combinations and examination-board details before publishing additional specifics.
4. Supply approved current results, staff credentials, parent testimonials and relevant reels before adding new evidence or claims.
5. Confirm the sponsorship Google Form’s parent access/sign-in requirements, response destination and desired notifications. Verification stopped at Google sign-in; no form was submitted.
6. The Meta Pixel measures page views on the school website. Measuring completed applications and appointments requires separate setup on the external form and booking services.
7. Supply approved parent quotations before restoring or redirecting `/parent-testimonials/`. That one legacy page intentionally remains unresolved; no quotes or ratings have been invented.
8. Review this local version, publish through the authorised Git/hosting workflow, then test the actual domain. The live site's older application action and indexing settings remain unchanged until deployment.

## Before pushing this release

Commit the generated root pages, search files, Vercel configuration and all changed/new source/check files together. The local changes have not been committed or pushed by this implementation. The existing GitHub Pages workflow checks the generated public files before uploading. Vercel serves the production domain; verify its connected repository/branch in the hosting dashboard, then confirm the real domain receives this release. After publication, test the permanent redirects, page indexing settings and sitemap, then submit the sitemap in Search Console. Search Console exports and Google Business Profile work remain account-side tasks.


## Parent referral programme

The homepage leads with the R1,000 fee credit and shows two short referral steps, with the qualifying conditions in one compact note; the shared fee popup explains attribution inside the referral disclosure without requiring a second popup. Admissions Step 1 includes a visible referral instruction beside the application actions. The footer links directly to the homepage programme. The reward is a school-fee credit after the referred learner successfully completes three paid months, provided the referring family's account is in good standing. These are the owner-supplied conditions; the website adds no expiry, automatic entitlement, referral cap or per-learner multiplier.

Referral attribution is collected as an optional short-answer question on the existing Google application form: **Who referred you to EduPlanet?** Help: “If a current parent referred you, enter their name and mobile number. Otherwise leave blank.” Google Forms stores that answer alongside the applicant's other responses. There is no separate referral registration, website contact database, payment integration or automated credit. The school confirms the referring parent’s identity. Name plus mobile number helps the school distinguish parents with similar names.

**Owner to complete:** the school owner will add the referral question manually. The local website copy previews the intended flow, but does not add a question to the external application form. Before launch, complete and verify the setup in `../parent-referrals/README.md`. Keep the current application destination; do not replace the application with a second lead form.

This programme is prepared in the local preview. No hosting deployment or parent announcement has been made.

The homepage and shared referral popup offer Share on WhatsApp and Copy message directly, with no name/mobile fields or registration step. A generic invitation includes approved school information, the application link and a request for the applicant to identify the referring parent. The WhatsApp share link has no fixed recipient so the parent can choose whom to send it to; existing school-contact WhatsApp buttons retain +27 69 668 3171. The same message can be copied with a confirmation or selected manually if clipboard access fails. WhatsApp sharing and the selectable message also work without JavaScript. Copying or opening WhatsApp does not record a referral or send a message automatically; attribution is recorded when the applicant submits the application.

WhatsApp's documented message-only share format: https://faq.whatsapp.com/425247423114725/ .
