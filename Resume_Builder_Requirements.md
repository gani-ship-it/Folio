# Resume Builder --- Product Requirements Document

## 1. Project Overview

Build a professional, responsive resume-builder web application that
helps users create, edit, preview, and download polished resumes as
PDFs.

The product should be accessible to students, fresh graduates,
experienced professionals, software developers, career changers, and
other job seekers.

### Product principles

-   Core resume creation and PDF downloads must be free.
-   Users must be able to create resumes without registering.
-   Registration is optional and provides cloud backup and multi-device
    access.
-   AI assistance is optional and must not be required for core
    functionality.
-   No hidden download paywalls.
-   Never use fake testimonials, fabricated ratings, or invented usage
    statistics.
-   Prioritize usability, reliability, accessibility, privacy, and
    maintainable code.

## 2. Approved Design Direction

### Visual style

-   **Primary style:** Swiss / Editorial Design.
-   **Landing page layout:** Product-focused SaaS.
-   **Theme:** Light and dark.
-   **Accent colour:** Emerald green.
-   **Typography:** Manrope for prominent headings; Inter for body text
    and interface elements.

### Design principles

-   Minimal, professional, and premium appearance.
-   Strong typography and visual hierarchy.
-   Structured grid layouts and generous whitespace.
-   Precise alignment and consistent spacing.
-   Subtle borders, shadows, and hover states.
-   Slightly rounded corners, generally 8--12px.
-   Use an 8px spacing system.
-   Keep animations restrained and purposeful.

### Colour tokens

  Token              Value
  ------------------ -----------
  Primary green      `#168653`
  Soft green         `#E8F5ED`
  Light background   `#FFFFFF`
  Light surface      `#F6F8F6`
  Main text          `#18221D`
  Secondary text     `#68736C`
  Light borders      `#E1E7E2`
  Dark background    `#111916`
  Dark surface       `#19231D`
  Dark text          `#E8EFEA`
  Dark borders       `#29352E`

### Avoid

-   Purple gradients.
-   Excessive glassmorphism or neumorphism.
-   Oversized pill-shaped buttons.
-   Excessive animation.
-   Unnecessary decorative elements and cards.
-   Emoji used as interface icons.
-   Fake testimonials, reviews, or statistics.
-   Generic, cluttered AI-generated dashboard aesthetics.

## 3. Suggested Technology Stack

### Frontend

-   React
-   TypeScript
-   Vite
-   Tailwind CSS
-   shadcn/ui where appropriate
-   Zustand for application state
-   React Router
-   Lucide icons

### Backend

-   Python
-   FastAPI
-   Pydantic
-   Modular architecture

### Firebase and storage

-   Firebase Authentication for optional email/password and Google
    sign-in.
-   Cloud Firestore for registered users' cloud resumes.
-   IndexedDB for guest drafts, resume data, and locally stored images.
-   Firebase Storage for cloud photo storage only when the project has
    the required billing configuration.

**Important:** Do not assume Firebase Storage is available on the free
Spark plan. Guest photo uploads must work locally without requiring paid
storage.

Keep Firebase Admin credentials, privileged service credentials, and AI
API keys on the backend. Never expose them in frontend code.

## 4. User Types and Access

### Guest users

Guests must be able to:

-   Browse templates.
-   Create and edit resumes.
-   Upload and use photos where supported.
-   Preview resumes.
-   Download PDFs for free.
-   Save drafts locally.
-   Return to unfinished drafts on the same browser and device.

Show a clear **Saved locally** indicator. Explain that clearing browser
data or losing the device may result in loss of locally stored drafts.
Do not force account creation.

### Registered users

Registered users should receive:

-   Cloud resume backup.
-   Multi-device access.
-   Resume management dashboard.
-   Ability to restore saved resumes.

### Guest-to-account migration

When a guest registers:

1.  Preserve all local data.
2.  Upload resumes and associated files.
3.  Verify uploaded records.
4.  Mark migration complete only after successful verification.
5.  Keep local data if migration fails.

Never delete local data before successful migration.

## 5. Landing Page Requirements

Create a product-focused SaaS landing page with the following sections,
in order.

1.  **Navigation**

    -   Brand logo and name.
    -   Templates, Features, and Pricing links.
    -   Working light/dark theme toggle.
    -   Create Resume CTA.

2.  **Hero**

    -   Headline: "Build a resume that moves your career forward."
    -   Short explanation of the free resume builder.
    -   Primary CTA: "Create my resume".
    -   Secondary CTA: "Explore templates".
    -   Realistic resume preview beside the hero content.
    -   Do not use generic stock photos.

3.  **Benefits strip**

    -   Free PDF downloads.
    -   No mandatory registration.
    -   Professional templates.
    -   Easy editing.

4.  **How it works**

    -   Choose a template.
    -   Enter your details.
    -   Preview and download.

5.  **Template showcase**

    -   Actual template previews.
    -   Template names, categories, and features.
    -   Preview and Use Template actions.

6.  **Features**

    -   Live resume preview.
    -   Autosave.
    -   Template switching.
    -   PDF export.
    -   Optional AI writing assistance.

7.  **Audience**

    -   Students.
    -   Freshers.
    -   Experienced professionals.
    -   Career changers.

8.  **FAQ**

    -   Explain pricing, accounts, downloads, privacy, and local
        storage.

9.  **Final CTA**

10. **Footer**

    -   About.
    -   Contact.
    -   Privacy Policy.
    -   Terms and Conditions.

All navigation links and CTA actions must work. Do not advertise
features as available until they are implemented and tested.

## 6. Resume Template Gallery

Launch with four templates.

### Classic

-   Traditional single-column layout.
-   ATS-friendly.
-   No photo.

### Modern

-   Contemporary professional design.
-   Clean typography.
-   No photo by default.

### Minimal

-   Simple, elegant, typography-focused layout.
-   ATS-friendly.
-   No photo.

### Professional

-   Two-column design.
-   Supports a profile photo.

Each template card must show:

-   Actual resume preview.
-   Template name.
-   Short description.
-   Photo support/requirement.
-   ATS-friendly indicator where appropriate.
-   Preview action.
-   Use this template action.

The preview must represent the actual template design, not an unrelated
stock image.

## 7. Resume Editor

Build a step-by-step editor, not one enormous form.

Suggested steps:

1.  Personal information.
2.  Professional summary.
3.  Education.
4.  Work experience.
5.  Projects.
6.  Skills.
7.  Certifications.
8.  Languages.
9.  Additional information.
10. Final review.

### Editor behaviour

-   Desktop: form on the left and live resume preview on the right.
-   Mobile: form first, with a separate Preview action.
-   Progress indicator.
-   Previous and Next navigation.
-   Ability to skip optional sections.
-   Required-field validation.
-   Autosave.
-   Ability to revisit previous steps.
-   Clear save status.
-   Helpful, understandable validation messages.

### Template-dependent fields

The editor must be driven by template configuration.

-   Ask for a profile photo only when the selected template supports or
    requires it.
-   Do not ask for a photo when the selected template does not use one.
-   Show template-relevant sections and fields.
-   Do not unnecessarily display unsupported fields.

Photo upload requirements:

-   Supported image types.
-   Maximum file size.
-   Required aspect ratio.
-   Crop and preview functionality.
-   Clear validation messages.

## 8. Data Preservation --- Critical Requirement

**User-entered information must never be lost merely because the user
changes templates or navigates between editor steps.**

Use a template-independent resume data model.

When switching templates:

-   Preserve every previously entered field.
-   Preserve hidden section data.
-   Preserve uploaded photos.
-   Change only how the information is displayed.
-   Never reset the editor.
-   Do not delete information unsupported by the newly selected
    template.

Support:

-   Local autosave using IndexedDB.
-   Cloud autosave for registered users.
-   Draft recovery after browser refresh.
-   Version-aware cloud updates.
-   Resume backup/export.
-   Confirmation before permanent deletion.

## 9. Template Engine

Create a configuration-driven template engine.

Each template configuration should define:

-   Template ID and name.
-   Description.
-   Photo support and requirements.
-   Section order.
-   Supported sections.
-   Required and optional fields.
-   Layout configuration.
-   Typography configuration.

The same configuration should drive the dynamic editor and resume
renderer.

Adding a new template should not require rebuilding the entire editor.
Use reusable components and clear TypeScript types.

## 10. Live Preview and PDF Export

The live preview must update when the user edits resume information.

### PDF requirements

-   A4 paper size.
-   Correct margins.
-   Professional typography.
-   Working clickable hyperlinks.
-   No unwanted blank pages.
-   Proper page breaks.
-   Selectable text.
-   Accurate layout matching the preview.

Use HTML/CSS templates and Playwright/Chromium PDF generation through
the backend.

Do not create PDFs by converting screenshots into images.

Allow users to preview the final PDF before downloading. PDF downloading
must work without registration.

## 11. Feedback System

After the first successful PDF download, optionally ask the user to rate
the experience.

The feedback interface should include:

-   1--5 star rating.
-   Optional feedback categories.
-   Optional written comment.
-   Skip or Maybe Later action.

Show this prompt only after the first successful PDF download, not after
every download.

Support anonymous guest feedback without unnecessarily collecting
personal information. Prevent duplicate submissions and spam.

Do not display public ratings until genuine feedback has been collected.

## 12. Optional AI Assistance

AI is optional and user-controlled.

Potential features:

-   Improve professional summaries.
-   Rewrite experience descriptions.
-   Generate professional bullet points.
-   Suggest relevant skills.
-   Correct grammar.

Requirements:

-   Never overwrite existing content automatically.
-   Display suggestions separately.
-   Let users accept, reject, or regenerate suggestions.
-   Keep API keys on the backend.
-   Add rate limits and usage controls.
-   Core resume creation and PDF export must work without an AI API key.

## 13. Security, Privacy, and Reliability

Implement:

-   Frontend and backend input validation.
-   Secure Firebase authentication verification.
-   Restrictive Firestore security rules.
-   Safe file-upload validation.
-   Rate limiting for sensitive endpoints.
-   Proper error handling.
-   No exposed API secrets.
-   Logging that avoids storing sensitive resume content unnecessarily.
-   Account deletion and user data export.
-   Accessible forms and keyboard navigation.

Users must not be able to read or modify another user's private cloud
resumes.

## 14. Suggested Project Structure

``` text
resume-builder/
  frontend/
    src/
      components/
      pages/
      features/
        resume/
        templates/
        editor/
        preview/
        feedback/
        ai/
      store/
      hooks/
      services/
      types/
      utils/
      styles/

  backend/
    app/
      api/
      core/
      schemas/
      services/
      repositories/
      templates/
      pdf/
      ai/
      main.py
    tests/

  docs/
  README.md
```

The structure may be adjusted when necessary, but responsibilities must
remain clearly separated.

## 15. Development Stages

Build and verify the application in stages. Do not attempt to implement
the entire product in one huge component or one unverified operation.

### Stage 1 --- Foundation and visual interface

-   Inspect the existing workspace before changing files.
-   Set up the project.
-   Establish design tokens and reusable components.
-   Build the responsive landing page.
-   Implement navigation and theme switching.
-   Build the template gallery with actual previews.

### Stage 2 --- Resume editor

-   Define the resume data model.
-   Implement template configuration.
-   Build the dynamic step-by-step editor.
-   Implement live preview.
-   Implement IndexedDB autosave and draft recovery.
-   Verify data preservation when switching templates.

### Stage 3 --- PDF export

-   Implement PDF generation.
-   Implement final PDF preview.
-   Implement free download functionality.
-   Test all four templates, including page breaks and hyperlinks.

### Stage 4 --- Firebase integration

-   Implement optional authentication.
-   Implement Firestore cloud resume storage.
-   Implement cloud resume management.
-   Implement safe guest-to-account migration.

### Stage 5 --- Feedback and optional AI

-   Implement the post-download feedback flow.
-   Implement optional AI assistance.
-   Add rate limits and usage controls.

### Stage 6 --- Quality assurance and deployment

-   Run the complete test suite.
-   Fix bugs and responsive issues.
-   Review security and performance.
-   Prepare deployment configuration.
-   Complete documentation.

## 16. Quality Assurance Requirements

After each stage:

-   Run the application.
-   Inspect the browser interface.
-   Test actual functionality.
-   Check desktop, tablet, and mobile layouts.
-   Inspect browser console and terminal errors.
-   Fix issues before proceeding.

Maintain a requirements checklist.

Before declaring the product complete, test these critical user
journeys:

1.  Guest creates a resume and downloads a PDF.
2.  Guest refreshes the browser and restores an unfinished draft.
3.  User switches templates without losing any entered information.
4.  Photo-required template requests and validates a photo.
5.  No-photo template does not request a photo.
6.  PDF output matches the selected template and contains selectable
    text.
7.  Registered user saves and restores a cloud resume.
8.  Failed guest migration does not delete local data.
9.  Theme switching works across all pages.
10. All navigation, buttons, and forms work.

Never claim a feature works unless it has actually been tested.

## 17. Initial Implementation Instruction

Begin with **Stage 1 only**.

Before writing code:

1.  Inspect the existing workspace.
2.  Identify existing files and avoid overwriting useful work.
3.  Prepare a short implementation plan.
4.  Establish design tokens and reusable components.
5.  Build the landing page and template gallery.

Do not create fake backend functionality or pretend incomplete features
are operational.

Prioritize usability, reliability, accessibility, visual consistency,
and maintainable code over unnecessary animations or complexity.
