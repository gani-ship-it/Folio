<div align="center">

# FOLIO // RESUME.SYS

**Build a resume that moves your career forward.**

A free, local-first A4 resume builder pairing a bold **Brutalist web interface** with clean, recruiter-ready templates, IndexedDB draft recovery, and **Playwright-powered PDF export**.

[![React 19](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TypeScript-18221D?style=for-the-badge)](./frontend/package.json)
[![Tailwind CSS v4](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-168653?style=for-the-badge)](./frontend/src/index.css)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%2B%20Pydantic-18221D?style=for-the-badge)](./backend/app/main.py)
[![Playwright PDF](https://img.shields.io/badge/PDF%20Engine-Playwright%20Chromium-168653?style=for-the-badge)](./backend/app/pdf/service.py)

[Features](#features) • [Templates](#resume-templates) • [Getting Started](#getting-started) • [API](#api-endpoints) • [Verification](#verification--tests) • [Roadmap](#roadmap)

<br />

![Folio Resume Builder — Dark Brutalist Hero & Live Specimen](./docs/assets/hero-preview.png)

<sub>*Dark theme landing view showing the live A4 `Modern` template specimen, word-by-word headline reveal, and `Manrope` + `Inter` typography.*</sub>

</div>

---

## Why Folio?

Most resume builders force sign-ups up front or lock PDF downloads behind last-minute paywalls. **Folio** keeps the core experience completely free, private, and fast:

| Principle | How It Works |
| :--- | :--- |
| **Zero Mandatory Sign-Up** | Start drafting immediately as a guest—no account or credit card required. |
| **Free A4 PDF Downloads** | Export selectable, hyperlink-preserving PDFs with zero watermarks or export gates. |
| **Local-First Persistence** | Drafts and cropped photos are autosaved in browser **IndexedDB** and survive refreshes. |
| **Non-Destructive Switching** | Your career data lives in a template-independent model—switching layouts never wipes hidden fields or photos. |
| **Brutalist UI, Clean Resumes** | Bold `2px`–`3px` borders, `#168653` emerald accents, light/dark themes, and hire-ready white A4 documents. |

---

## Features

### 1. Landing Experience & Template Gallery (`/`, `/templates`)
- **Interactive Hero Specimen:** Switch live between `Classic`, `Modern`, `Minimal`, `Professional`, and `Technical` right inside the `A4 / 210×297MM` hero frame.
- **Brutalist Motion System:** Word-by-word masked headline reveals (`WordReveal`), scroll-triggered `Fade-in + Slide-up` (`Reveal`), staggered template card entrances, magnetic cursor-follow buttons (`Magnetic`), subtle drifting architectural grid + parallax hero layers, infinite workflow marquee, navbar scroll progress rule, and smooth route transitions (respecting `prefers-reduced-motion`).
- **Filterable Gallery:** Filter templates by `All (5)`, `ATS-friendly`, `Supports photo`, `Single-column`, or `Two-column`, and inspect full-sheet specs in a modal before editing.

### 2. Guided Step Editor (`/editor`)
- **Configuration-Driven 9/10-Step Flow:** `Personal Information` → `Professional Summary` → `Education` → `Work Experience` → `Projects` → `Skills` → `Certifications` → `Languages` → `Additional Information` *(when supported)* → `Final Review`.
- **Template-Aware Fields:** Profile photo upload appears only for photo-supported templates (`Professional`) and stays hidden on no-photo formats while keeping any uploaded photo intact.
- **1:1 Square Canvas Photo Cropper:** Client-side HTML5 `<canvas>` cropper supporting `JPG`, `PNG`, and `WebP` (up to `2 MB`) with zoom and X/Y pan sliders.
- **Autosave & JSON Backup:** Live `Saving locally…` → `Saved locally` status, refresh draft recovery, sample data fill, confirmation-gated draft reset, and JSON backup export/import.

### 3. Headless Chromium A4 PDF Export
- **True Text PDFs (Not Screenshots):** Backend FastAPI renders HTML/CSS templates via Playwright Chromium with embedded `@fontsource` `Manrope` & `Inter` `.woff2` fonts.
- **Clickable Links & Page Breaks:** Preserves `mailto:` and `https://` hyperlink annotations and handles multi-page breaks cleanly without trailing blank pages.
- **In-Browser Final PDF Preview:** Inspect the exact backend-generated A4 PDF inside a preview modal before downloading.

---

## Resume Templates

| Template | Category | Layout | Photo Support | ATS-Friendly | Highlights |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Classic** | Traditional | Single-column | No photo | Yes | Rule dividers, right-aligned dates, compact 2-col skills/info footer |
| **Modern** | Contemporary | Single-column | No photo by default | Yes | Emerald left-accent header, summary box, skill pills |
| **Minimal** | Typography | Single-column | No photo | Yes | Swiss left-label grid with restrained whitespace |
| **Professional** | Executive | Two-column | Optional (`1:1` crop) | Editorial | Sidebar for photo, contact, skills, certifications, and languages |
| **Technical** | Technical | Single-column | No photo | Yes | Centered header, categorized competencies, `Tools:` project tags, cert years |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Zustand, Lucide Icons, `@fontsource/manrope`, `@fontsource/inter` |
| **Local Storage** | Browser IndexedDB (`folio_resume_builder_db`), JSON backup export/import |
| **Backend** | Python 3.14, FastAPI, Pydantic v2, Uvicorn |
| **PDF & QA** | Playwright (Chromium), `pytest`, `httpx`, `pypdf` |

---

## Getting Started

### Prerequisites
- **Node.js** `20+` (verified with `v24.19.0`)
- **Python** `3.11+` (verified with `3.14.7`)
- **Playwright Chromium** (`playwright install chromium`)

### 1. Install Dependencies

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
python -m pip install -r requirements.txt
python -m playwright install chromium
```

### 2. Start Development Servers (Two Terminals)

**Terminal 1 — FastAPI PDF Backend (`http://127.0.0.1:8000`):**
```bash
cd backend
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**Terminal 2 — Vite React Frontend (`http://localhost:5173`):**
```bash
cd frontend
npm run dev -- --port 5173
```

> **Windows PowerShell note:** If `npm` is blocked by execution policy (`npm.ps1 cannot be loaded`), use `npm.cmd run dev -- --port 5173` instead.

Open **`http://localhost:5173/`** in your browser. Vite proxies `/api/*` requests directly to `http://127.0.0.1:8000`.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health and version status |
| `POST` | `/api/pdf/preview` | Validates resume JSON and returns inline A4 PDF (`Content-Disposition: inline`) |
| `POST` | `/api/pdf/download` | Validates resume JSON and returns downloadable A4 PDF (`Content-Disposition: attachment`) |

---

## Project Structure

<details>
<summary>Expand repository layout</summary>

```text
resume_builder/
├── docs/
│   └── assets/
│       └── hero-preview.png     # Dark theme hero screenshot used in README
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── editor/          # Step forms, 1:1 photo cropper, PDF preview modal
│   │   │   ├── layout/          # Sticky Brutalist navbar + scroll progress & footer
│   │   │   ├── templates/       # Template cards, modal, live A4 HTML/CSS renderer
│   │   │   └── ui/              # Button, Badge, Modal, Reveal, WordReveal, Magnetic
│   │   ├── data/                # Template configs & sample resume datasets
│   │   ├── pages/               # Landing, Templates Gallery, Resume Editor, Info pages
│   │   ├── services/            # IndexedDB storage & PDF API client
│   │   ├── store/               # Zustand stores (resume draft, theme, selection)
│   │   ├── styles/              # Light/dark CSS design tokens
│   │   └── types/               # TypeScript definitions for resume & templates
│   ├── package.json
│   └── vite.config.ts           # Dev proxy (/api -> http://127.0.0.1:8000)
│
├── backend/
│   ├── app/
│   │   ├── api/pdf.py           # /api/pdf/preview and /api/pdf/download routes
│   │   ├── core/config.py       # CORS, paths, payload size limits
│   │   ├── pdf/service.py       # Persistent Playwright Chromium PDF generator
│   │   ├── schemas/resume.py    # Pydantic v2 validation & photo data-URL checks
│   │   ├── templates/renderer.py# A4 HTML/CSS renderers & embedded font loader
│   │   └── main.py              # FastAPI app & /api/health endpoint
│   ├── tests/
│   │   └── test_pdf_export.py   # Pytest suite (A4 bounds, text extraction, links, XSS)
│   └── requirements.txt
│
└── Resume_Builder_Requirements.md
```

</details>

---

## Verification & Tests

- **Backend PDF & ATS Test Suite (`10 passed`):**
  ```bash
  cd backend
  pytest -v
  ```
  Verifies `/api/health`, all 5 templates (`classic`, `modern`, `minimal`, `professional`, `technical`), A4 dimensions, selectable text extraction via `pypdf`, clickable `/URI` hyperlink annotations, multi-page breaks without trailing blank pages, photo validation, and HTML escaping.

- **Frontend TypeScript & Production Build:**
  ```bash
  cd frontend
  npm run build
  ```

---

## Roadmap

- [x] **Stage 1:** Brutalist design system, responsive landing page, light/dark themes, 5-template gallery
- [x] **Stage 2:** 9/10-step editor, IndexedDB autosave, `1:1` photo cropper, non-destructive template switching
- [x] **Stage 3:** FastAPI + Playwright Chromium A4 PDF preview & free download
- [ ] **Stage 4:** Optional Firebase Auth, Cloud Firestore sync, and safe guest-to-account migration
- [ ] **Stage 5:** Post-download feedback prompt and optional backend AI writing assistance
- [ ] **Stage 6:** Full cross-viewport browser QA, rate limiting, and deployment configuration

---

<div align="center">
<sub>Built against the specifications in <a href="./Resume_Builder_Requirements.md">Resume_Builder_Requirements.md</a>.</sub>
</div>
