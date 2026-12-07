# Ernest Sheldon — IT Help Desk & Network Support Portfolio

Live GitHub Pages site: **https://ernestsheldon.github.io/it-portfolio/**

## Overview

A zero-build-step, multi-page static HTML/CSS/vanilla JS portfolio designed in a **Dark NOC / Terminal Ops** theme (with a Dark/Light toggle and print-ready resume) to showcase hands-on IT Help Desk, System Administration, and Network Troubleshooting skills.

### Pages Included
- **`index.html`** — Command-center homepage with interactive hero terminal (`help`, `whoami`, `skills`, `labs`, `osi`, `ping`, `github`), balanced 4-card core competencies grid, featured labs, interactive OSI quick explorer, GitHub & TechLife highlights, and certifications/study track.
- **`labs.html`** — Filterable home lab & simulator case studies (Active Directory in VMware, Cisco Packet Tracer & Wireshark analysis, Linux CLI diagnostics, and **TechLife 3D CompTIA A+ & Network+ Simulator**) with custom inline SVG architecture diagrams, tabbed walkthroughs, copyable commands, and tickets practiced.
- **`runbooks.html`** — Full 7-layer OSI Diagnostic Workbench (with Linux/Windows CLI toggle) + an interactive Tier-1 Help Desk Ticket Simulator covering 4 realistic incidents.
- **`study-lab.html`** — Interactive Learning & Readiness Lab with CompTIA A+ drills, Network+ port flashcards & subnetting quizzes, Help Desk Mock Interview trainer, GED Prep Studio (Math, RLA, Science, Social Studies), and persistent Career Readiness Checklist.
- **`resume.html`** — ATS-friendly, print-optimized resume (`Print / Save as PDF` via `@media print`).

## Customizing Your Personal Info

Edit **`js/config.js`** to update your contact details or certifications in one place:
- `email`: Add your email address to automatically display Email buttons on the homepage and resume.
- `linkedinUrl`: Add your LinkedIn URL to automatically display LinkedIn links.
- `certifications`: Update exam statuses or add newly earned certifications.

## Preview Locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in your browser. All asset and navigation paths are relative (`./...`), so the site works identically both locally and on GitHub Pages (`/it-portfolio/`).
