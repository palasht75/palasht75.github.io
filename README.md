# Palash Thakur — Portfolio

A static portfolio for [palasht75.github.io](https://palasht75.github.io), built with HTML, CSS, and JavaScript. No build step or runtime package installation is required.

## Preview locally

From the repository root:

```sh
python3 -m http.server 4173
```

Open http://localhost:4173. Use a server so root-relative links work as they do on GitHub Pages.

## Content and structure

The opening introduces Palash's software engineering, technical risk assessment, applied AI, and client delivery experience. Professional work comes first, followed by projects, upstream contributions, talks and community activity, and education. The copy draws on the shared experience across the supplied resumes and retains qualifications on metrics; application-specific material is not part of the site.

The public PDF contains only the two resume pages. It excludes the application cover letter and academic transcript. Update the PDF, time-sensitive details, and visible update date together when revising the content.

## Files to update

- `index.html`: profile, professional experience, projects, original media links, education, and contact details.
- `assets/css/style.css`: responsive layout, light/dark themes, and print styles.
- `assets/js/main.js`: navigation, theme preference, progressive motion, media loading, and email copying.
- `assets/Palash_Thakur_Resume.pdf`: the resume download.
- `assets/images/palash-thakur*.webp`: responsive copies of the supplied photograph; framing is handled in CSS.
- `assets/images/google-cloud-talk.jpg` and `persistent-mentorship.jpg`: the original YouTube thumbnails.
- `assets/images/social-preview.png`: social-sharing preview.
- `assets/fonts/`: self-hosted fonts and their OFL licenses; the current design uses DM Sans.

## Presentation

The original navy, cyan, indigo, and violet palette now frames the content-led layout. Dark is the default theme; a visitor's explicit light/dark preference persists across visits. The experience section gives Nokia's AI work and security work equal visibility.

Motion includes a brief entrance, one-time scroll reveals, a reading-progress bar, and subtle pointer tilt and light on project cards. No continuous animation loop runs while the page is idle. Reduced-motion preferences disable entrance effects, tilt, and smooth scrolling, including if the preference changes during a visit. Content remains visible without animation or JavaScript.

## Media

Both original YouTube videos and all three LinkedIn posts are retained. The public publishers' descriptions were checked when restoring the posts, correcting mismatched captions from the older site.

Video players load after a visitor presses play. LinkedIn embeds load when the visitor expands a post. Direct links to the original content remain available, including without JavaScript. Third-party playback and post availability are controlled by YouTube and LinkedIn. No third-party embeds load during the initial page request.

## Verification

```sh
node --check assets/js/main.js
python3 scripts/check_site.py
```

Check phone, tablet, and desktop layouts; keyboard navigation; theme persistence; expanded professional experience; both video controls; all three original posts; email copying; and the resume download. Check the site without JavaScript and with reduced motion enabled.

The static check validates local links and assets and guards against removing the original media links. Keycloak pull requests and the NLM community listing are linked directly so visitors can inspect the evidence and current status.

## Hosting

The site is ready for GitHub Pages with `.nojekyll`. `/projects/`, `/contact/`, and `/media/` redirect to their home-page sections.
