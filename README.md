# Folio — Resume Builder

> **Free, local-first A4 resume builder with a Brutalist web interface, live multi-template preview, and Playwright-powered PDF export.**

[![React 19](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TypeScript-18221D?style=for-the-badge)](./frontend/package.json)
[![Tailwind CSS v4](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-168653?style=for-the-badge)](./frontend/src/index.css)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%2B%20Pydantic-18221D?style=for-the-badge)](./backend/app/main.py)
[![Playwright PDF](https://img.shields.io/badge/PDF%20Engine-Playwright%20Chromium-168653?style=for-the-badge)](./backend/app/pdf/service.py)

---

## Overview

**Folio** helps students, fresh graduates, experienced professionals, and career changers create, preview, and download clean A4 resumes as PDFs—without mandatory registration, watermarks, or hidden download paywalls.

### Core Principles

- **Free Core & PDF Export:** Create resumes and download A4 PDFs with selectable text and clickable hyperlinks at zero cost.
- **Guest-First Privacy:** Drafts and cropped profile photos stay locally in the browser via **IndexedDB**, with automatic recovery after page refreshes.
- **Non-Destructive Template Switching:** Resume data is stored in a template-independent model. Switching templates never deletes hidden fields or uploaded photos.
- **Brutalism Design System:** Bold `Manrope` uppercase display headings paired with `Inter` body text, sharp `0px` corners, `2px`–`3px` borders, hard offset shadows, emerald green (`#168653`) accents, and full light/dark theme support.

---

## Features Implemented (Stages 1–3)

### 1. Landing Page & Template Gallery
- **Interactive Hero Specimen:** Switch live between all 5 templates inside an A4 preview frame (`210×297mm`).
- **Brutalist Motion System:** Word-by-word masked headline reveals (`WordReveal`), scroll-triggered `Fade-in + Slide-up` (`Reveal`), staggered template card entrances, magnetic hover buttons (`Magnetic`), subtle hero parallax & animated grid backdrop, infinite workflow marquee, navbar scroll progress bar, and smooth route transitions (with automatic `prefers-reduced-motion` support).
- **Filterable Gallery (`/templates`):** Filter templates by `All (5)`, `ATS-friendly`, `Supports photo`, `Single-column`, or `Two-column`, and inspect full-sheet specifications in a modal before starting.
- **Light & Dark Themes:** Persistent theme preference across all routes (`/`, `/templates`, `/editor`, `/about`, `/contact`, `/privacy`, `/terms`).

### 2. Configuration-Driven Step Editor (`/editor`)
- **Guided 9/10-Step Workflow:** `Personal Information`, `Professional Summary`, `Education`, `Work Experience`, `Projects`, `Skills`, `Certifications`, `Languages`, `Additional Information` (when supported), and `Final Review`.
- **Template-Dependent Fields:** Profile photo upload appears only for photo-supported templates (`Professional`) and is hidden on no-photo templates while preserving any uploaded image in state.
- **1:1 Square Photo Cropper:** Client-side HTML5 Canvas cropper supporting `JPG`, `PNG`, and `WebP` (max `2 MB`) with zoom and horizontal/vertical pan controls.
- **IndexedDB Autosave & JSON Backup:** Real-time `Saving locally…` → `Saved locally` indicator, browser refresh recovery, one-click sample data fill, confirmation-gated draft deletion, and JSON backup export/import.

### 3. Backend A4 PDF Export
- **Headless Chromium Rendering:** FastAPI generates crisp A4 PDFs using Playwright Chromium (not rasterized screenshots), embedding local `@fontsource` `Manrope` and `Inter` `.woff2` fonts.
- **Selectable Text & Clickable Links:** Email (`mailto:`) and website/LinkedIn (`https://`) links remain clickable PDF annotations.
- **Final PDF Preview Modal:** Inspect the exact backend-rendered A4 PDF in-browser before downloading.

---

## Resume Templates

| Template | Category | Layout | Photo Support | ATS-Friendly | Key Highlights |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Classic** | Traditional | Single-column | No photo | Yes | Crisp rule dividers, right-aligned dates, compact 2-col footer |
| **Modern** | Contemporary | Single-column | No photo by default | Yes | Emerald left-accent header, summary callout box, skill pills |
| **Minimal** | Typography | Single-column | No photo | Yes | Swiss left-label grid with generous whitespace |
| **Professional** | Executive | Two-column | Optional (`1:1` crop) | Editorial | Structured sidebar for photo, contact, skills, and credentials |
| **Technical** | Technical | Single-column | No photo | Yes | Centered header, categorized competencies, `Tools:` project tags, cert years |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Zustand, Lucide Icons, `@fontsource/manrope`, `@fontsource/inter` |
| **Local Persistence** | Browser IndexedDB (`folio_resume_builder_db`), JSON backup export/import |
| **Backend** | Python 3.14, FastAPI, Pydantic v2, Uvicorn |
| **PDF Engine & Testing** | Playwright (Chromium), `pytest`, `httpx`, `pypdf` |

---

## Project Structure

```text
resume_builder/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── editor/          # Step forms, 1:1 photo cropper, PDF preview modal
│   │   │   ├── layout/          # Sticky Brutalist navbar + scroll progress & footer
│   │   │   ├── templates/       # Template cards, modal, live A4 HTML/CSS renderer
│   │   │   └── ui/              # Button, Badge, Modal, Reveal, WordReveal, Magnetic
│   │   ├── data/                # Template configs & realistic sample resume schemas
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
│   │   ├── api/pdf.py           # POST /api/pdf/preview and /api/pdf/download
│   │   ├── core/config.py       # CORS, paths, payload limits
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

---

## Getting Started

### Prerequisites
- **Node.js** `20+` (verified with `v24.19.0`)
- **Python** `3.11+` (verified with `3.14.7`)
- **Playwright Chromium** (installed via `playwright install chromium`, or cached Chromium/Edge on Windows)

### 1. Install Dependencies

**Frontend:**
```bash
cd frontend
npm install
```

**Backend:**
```bash
cd backend
python -m pip install -r requirements.txt
python -m playwright install chromium
```

### 2. Run Locally (Two Terminals)

**Terminal 1 — FastAPI PDF Backend (`http://127.0.0.1:8000`):**
```bash
cd backend
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**Terminal 2 — Vite Frontend (`http://localhost:5173`):**
```bash
cd frontend
npm run dev -- --port 5173
```

> **Windows PowerShell note:** If `npm` is blocked by execution policy (`npm.ps1 cannot be loaded`), run `npm.cmd run dev -- --port 5173` instead.

Open **`http://localhost:5173/`** in your browser. Vite automatically proxies `/api/*` requests to the FastAPI backend.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health and version check |
| `POST` | `/api/pdf/preview` | Validates resume JSON and returns inline A4 PDF (`Content-Disposition: inline`) |
| `POST` | `/api/pdf/download` | Validates resume JSON and returns downloadable A4 PDF (`Content-Disposition: attachment`) |

---

## Verification & Tests

- **Backend PDF & ATS Test Suite (`10 passed`):**
  ```bash
  cd backend
  pytest -v
  ```
  Verifies `/api/health`, all 5 templates (`classic`, `modern`, `minimal`, `professional`, `technical`), A4 dimensions, selectable text extraction via `pypdf`, clickable `/URI` hyperlink annotations, multi-page breaks without blank trailing pages, photo validation, and HTML/XSS escaping.

- **Frontend TypeScript & Production Build:**
  ```bash
  cd frontend
  npm run build
  ```

---

## Roadmap

- [x] **Stage 1:** Design system, Brutalist UI, responsive landing page, 5-template gallery
- [x] **Stage 2:** 9/10-step editor, IndexedDB autosave, `1:1` photo cropper, non-destructive template switching
- [x] **Stage 3:** FastAPI + Playwright Chromium A4 PDF preview & free download
- [ ] **Stage 4:** Optional Firebase Auth, Cloud Firestore sync, and safe guest-to-account migration
- [ ] **Stage 5:** Post-download feedback prompt and optional backend AI writing assistance
- [ ] **Stage 6:** Full cross-viewport browser QA, rate limiting, and deployment configuration

---

## License

Built following the specifications in [Resume_Builder_Requirements.md](./Resume_Builder_Requirements.md).
#   F o l i o  
 #   F o l i o  
 