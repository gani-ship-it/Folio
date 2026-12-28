import base64
from functools import lru_cache
import html
from pathlib import Path
import re
from typing import List, Optional

from app.core.config import settings
from app.schemas.resume import ResumePayloadSchema


def esc(value: str) -> str:
    return html.escape(value or "", quote=True)


def normalize_http_url(raw: str) -> Optional[str]:
    text = (raw or "").strip()
    if not text:
        return None
    lower = text.lower()
    if lower.startswith(("javascript:", "data:", "vbscript:")):
        return None
    if lower.startswith(("http://", "https://")):
        return text
    if "." in text and " " not in text:
        return f"https://{text}"
    return None


def render_contact_link(raw: str, kind: str = "text", color: str = "inherit") -> str:
    text = (raw or "").strip()
    if not text:
        return ""
    if kind == "email":
        href = f"mailto:{esc(text)}"
        return f'<a href="{href}" style="color:{color};text-decoration:none;">{esc(text)}</a>'
    if kind == "url":
        url = normalize_http_url(text)
        if url:
            return f'<a href="{esc(url)}" style="color:{color};text-decoration:none;">{esc(text)}</a>'
    return esc(text)


@lru_cache(maxsize=1)
def load_embedded_fonts_css() -> str:
    """Embed @fontsource woff2 fonts as base64 data URIs for offline headless Chromium parity."""
    rules: List[str] = []
    specs = [
        ("Inter", "inter", [400, 500, 600, 700]),
        ("Manrope", "manrope", [500, 600, 700, 800]),
    ]
    for family, pkg, weights in specs:
        files_dir: Path = settings.FONTS_DIR / pkg / "files"
        if not files_dir.exists():
            continue
        for weight in weights:
            font_file = files_dir / f"{pkg}-latin-{weight}-normal.woff2"
            if font_file.exists():
                b64 = base64.b64encode(font_file.read_bytes()).decode("ascii")
                rules.append(
                    f"""
@font-face {{
  font-family: '{family}';
  font-style: normal;
  font-weight: {weight};
  font-display: swap;
  src: url(data:font/woff2;base64,{b64}) format('woff2');
}}"""
                )
    return "\n".join(rules)


def derive_initials(full_name: str) -> str:
    parts = [p for p in re.split(r"\s+", full_name.strip()) if p]
    if not parts:
        return "YN"
    return "".join(p[0].upper() for p in parts[:2])


def derive_flat_skills(resume: ResumePayloadSchema) -> List[str]:
    cleaned = [s.strip() for s in resume.skills if s.strip()]
    if cleaned:
        return cleaned
    derived: List[str] = []
    for group in resume.competencyGroups:
        for item in group.items.split(","):
            val = item.strip()
            if val and val not in derived:
                derived.append(val)
    return derived


def format_languages(resume: ResumePayloadSchema) -> List[str]:
    out: List[str] = []
    for lang in resume.languages:
        name = lang.name.strip()
        prof = lang.proficiency.strip()
        if not name:
            continue
        out.append(f"{name}: {prof}" if prof else name)
    return out


def _render_classic(resume: ResumePayloadSchema) -> str:
    p = resume.personal
    skills = derive_flat_skills(resume)
    languages = format_languages(resume)
    certs = [
        f"{c.name.strip()} ({c.year.strip()})" if c.year.strip() else c.name.strip()
        for c in resume.certifications
        if c.name.strip()
    ]

    contact_parts = [
        render_contact_link(p.email, "email"),
        esc(p.phone.strip()),
        esc(p.location.strip()),
        render_contact_link(p.website, "url"),
        render_contact_link(p.linkedin, "url"),
    ]
    contact_html = " <span>•</span> ".join(c for c in contact_parts if c)

    exp_html = ""
    if resume.experience:
        items = []
        for job in resume.experience:
            bullets = "".join(
                f"<li>{esc(b)}</li>" for b in job.bullets if b.strip()
            )
            company_span = (
                f' <span class="muted">— {esc(job.company)}</span>'
                if job.company.strip()
                else ""
            )
            items.append(
                f"""
                <div class="entry">
                  <div class="row-between">
                    <div class="strong">{esc(job.role)}{company_span}</div>
                    <div class="period">{esc(job.period)}</div>
                  </div>
                  {f'<ul class="bullets">{bullets}</ul>' if bullets else ''}
                </div>"""
            )
        exp_html = f'<section><h2>Experience</h2>{"".join(items)}</section>'

    proj_html = ""
    if resume.projects:
        items = []
        for proj in resume.projects:
            stack = f' <span class="muted">({esc(proj.stack)})</span>' if proj.stack.strip() else ""
            summary_text = proj.summary.strip() or (
                "; ".join(b.strip() for b in proj.bullets if b.strip())
            )
            items.append(
                f"""
                <div class="entry">
                  <div class="strong">{esc(proj.name)}{stack}</div>
                  {f'<p>{esc(summary_text)}</p>' if summary_text else ''}
                </div>"""
            )
        proj_html = f'<section><h2>Projects</h2>{"".join(items)}</section>'

    edu_html = ""
    if resume.education:
        items = []
        for edu in resume.education:
            details = f" • {esc(edu.details)}" if edu.details.strip() else ""
            items.append(
                f"""
                <div class="entry row-between">
                  <div>
                    <div class="strong">{esc(edu.degree)}</div>
                    <div class="muted">{esc(edu.school)}{details}</div>
                  </div>
                  <div class="period">{esc(edu.period)}</div>
                </div>"""
            )
        edu_html = f'<section><h2>Education</h2>{"".join(items)}</section>'

    footer_cols = ""
    if skills or certs or languages:
        col1 = (
            f'<div><h2>Skills</h2><p>{esc(", ".join(skills))}</p></div>'
            if skills
            else ""
        )
        col2_inner = ""
        if certs:
            col2_inner += f"<p>{esc(', '.join(certs))}</p>"
        if languages:
            col2_inner += f'<p class="muted" style="margin-top:3px;">{esc(" · ".join(languages))}</p>'
        col2 = (
            f"<div><h2>Certifications & Languages</h2>{col2_inner}</div>"
            if col2_inner
            else ""
        )
        footer_cols = f'<div class="two-col">{col1}{col2}</div>'

    summary_html = (
        f"<section><h2>Summary</h2><p>{esc(resume.summary)}</p></section>"
        if resume.summary.strip()
        else ""
    )

    body = f"""
    <div class="sheet classic">
      <header class="classic-header">
        <h1>{esc(p.fullName)}</h1>
        <div class="headline">{esc(p.headline)}</div>
        {f'<div class="contact-row">{contact_html}</div>' if contact_html else ''}
      </header>
      {summary_html}
      {exp_html}
      {proj_html}
      {edu_html}
      {footer_cols}
    </div>"""
    css = """
    @page { size: A4; margin: 13mm 14mm; }
    .classic { font-size: 10pt; line-height: 1.46; color: #18221D; }
    .classic-header { border-bottom: 2px solid #18221D; padding-bottom: 10px; margin-bottom: 12px; }
    .classic h1 { font-family: 'Manrope', sans-serif; font-size: 20pt; font-weight: 700; margin: 0; letter-spacing: -0.02em; }
    .classic .headline { font-size: 10.5pt; font-weight: 500; color: #4A554F; margin-top: 2px; }
    .classic .contact-row { margin-top: 6px; font-size: 9pt; color: #55615A; display: flex; flex-wrap: wrap; gap: 6px; }
    .classic section { margin-bottom: 11px; }
    .classic h2 { font-size: 8.8pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #18221D; border-bottom: 1px solid #D5DDD7; padding-bottom: 2px; margin: 0 0 6px 0; }
    .classic .entry { break-inside: avoid; margin-bottom: 8px; }
    .classic .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; break-inside: avoid; }
    """
    return body, css


def _render_modern(resume: ResumePayloadSchema) -> tuple[str, str]:
    p = resume.personal
    skills = derive_flat_skills(resume)
    certs = [
        f"{c.name.strip()} ({c.year.strip()})" if c.year.strip() else c.name.strip()
        for c in resume.certifications
        if c.name.strip()
    ]
    languages = format_languages(resume)

    right_meta = [
        esc(p.location.strip()),
        esc(p.phone.strip()),
        render_contact_link(p.email, "email"),
        render_contact_link(p.website, "url"),
        render_contact_link(p.linkedin, "url"),
    ]
    right_html = "".join(f"<div>{item}</div>" for item in right_meta if item)

    summary_html = (
        f'<section class="summary-box"><p>{esc(resume.summary)}</p></section>'
        if resume.summary.strip()
        else ""
    )

    exp_html = ""
    if resume.experience:
        items = []
        for job in resume.experience:
            bullets = "".join(
                f"<li>{esc(b)}</li>" for b in job.bullets if b.strip()
            )
            company_span = (
                f' · <span class="muted">{esc(job.company)}</span>'
                if job.company.strip()
                else ""
            )
            items.append(
                f"""
                <div class="entry">
                  <div class="row-between">
                    <div class="strong">{esc(job.role)}{company_span}</div>
                    <div class="period">{esc(job.period)}</div>
                  </div>
                  {f'<ul class="bullets">{bullets}</ul>' if bullets else ''}
                </div>"""
            )
        exp_html = f'<section><h2>Experience</h2>{"".join(items)}</section>'

    skills_html = ""
    if skills:
        pills = "".join(f'<span class="pill">{esc(s)}</span>' for s in skills)
        skills_html = f'<section><h2>Core Capabilities</h2><div class="pills">{pills}</div></section>'

    bottom_cols = ""
    if resume.projects or resume.education or certs or languages:
        proj_col = ""
        if resume.projects:
            p_items = []
            for proj in resume.projects:
                summary_text = proj.summary.strip() or (
                    "; ".join(b.strip() for b in proj.bullets if b.strip())
                )
                p_items.append(
                    f"""
                    <div class="entry">
                      <div class="strong">{esc(proj.name)}</div>
                      {f'<div class="muted small">{esc(proj.stack)}</div>' if proj.stack.strip() else ''}
                      {f'<p>{esc(summary_text)}</p>' if summary_text else ''}
                    </div>"""
                )
            proj_col = f'<section><h2>Selected Project</h2>{"".join(p_items)}</section>'

        edu_col = ""
        if resume.education or certs or languages:
            e_items = []
            for edu in resume.education:
                period = f" · {esc(edu.period)}" if edu.period.strip() else ""
                e_items.append(
                    f"""
                    <div class="entry">
                      <div class="strong">{esc(edu.degree)}</div>
                      <div class="muted">{esc(edu.school)}{period}</div>
                    </div>"""
                )
            extra = ""
            if certs:
                extra += f'<p class="muted small" style="margin-top:4px;">{esc(", ".join(certs))}</p>'
            if languages:
                extra += f'<p class="muted small" style="margin-top:2px;">{esc(" · ".join(languages))}</p>'
            edu_col = f'<section><h2>Education & Credentials</h2>{"".join(e_items)}{extra}</section>'

        bottom_cols = f'<div class="bottom-grid">{proj_col}{edu_col}</div>'

    body = f"""
    <div class="sheet modern">
      <header class="modern-header">
        <div>
          <h1>{esc(p.fullName)}</h1>
          <div class="headline">{esc(p.headline)}</div>
        </div>
        {f'<div class="right-meta">{right_html}</div>' if right_html else ''}
      </header>
      {summary_html}
      {exp_html}
      {skills_html}
      {bottom_cols}
    </div>"""

    css = """
    @page { size: A4; margin: 13mm 14mm; }
    .modern { font-size: 10pt; line-height: 1.46; color: #18221D; }
    .modern-header { border-left: 4px solid #168653; padding-left: 14px; display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; margin-bottom: 14px; }
    .modern h1 { font-family: 'Manrope', sans-serif; font-size: 21pt; font-weight: 800; margin: 0; letter-spacing: -0.025em; }
    .modern .headline { font-size: 10.5pt; font-weight: 600; color: #168653; margin-top: 2px; }
    .modern .right-meta { text-align: right; font-size: 8.8pt; color: #55615A; line-height: 1.38; flex-shrink: 0; }
    .modern .summary-box { background: #F6F8F6; border: 1px solid #E1E7E2; border-radius: 6px; padding: 10px 12px; margin-bottom: 14px; }
    .modern section { margin-bottom: 13px; }
    .modern h2 { font-family: 'Manrope', sans-serif; font-size: 9.2pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #168653; margin: 0 0 6px 0; }
    .modern .entry { break-inside: avoid; margin-bottom: 9px; }
    .modern .pills { display: flex; flex-wrap: wrap; gap: 5px; }
    .modern .pill { background: #E8F5ED; color: #0F5E39; border-radius: 4px; padding: 2px 7px; font-size: 8.8pt; font-weight: 500; }
    .modern .bottom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; border-top: 1px solid #E1E7E2; padding-top: 10px; break-inside: avoid; }
    """
    return body, css


def _render_minimal(resume: ResumePayloadSchema) -> tuple[str, str]:
    p = resume.personal
    skills = derive_flat_skills(resume)
    languages = format_languages(resume)
    certs = [
        f"{c.name.strip()} ({c.year.strip()})" if c.year.strip() else c.name.strip()
        for c in resume.certifications
        if c.name.strip()
    ]

    contact_parts = [
        render_contact_link(p.email, "email"),
        esc(p.phone.strip()),
        esc(p.location.strip()),
        render_contact_link(p.website, "url"),
        render_contact_link(p.linkedin, "url"),
    ]
    contact_line = " · ".join(c for c in contact_parts if c)

    rows: List[str] = []
    if resume.summary.strip():
        rows.append(
            f'<div class="grid-row"><div class="label">Profile</div><div><p>{esc(resume.summary)}</p></div></div>'
        )
    if resume.experience:
        items = []
        for job in resume.experience:
            bullets = "".join(f"<li>{esc(b)}</li>" for b in job.bullets if b.strip())
            sub = ", ".join(x for x in [job.company.strip(), job.location.strip()] if x)
            items.append(
                f"""
                <div class="entry">
                  <div class="row-between">
                    <div class="strong">{esc(job.role)}</div>
                    <div class="period">{esc(job.period)}</div>
                  </div>
                  {f'<div class="muted small">{esc(sub)}</div>' if sub else ''}
                  {f'<ul class="bullets">{bullets}</ul>' if bullets else ''}
                </div>"""
            )
        rows.append(
            f'<div class="grid-row"><div class="label">Experience</div><div>{"".join(items)}</div></div>'
        )
    if resume.projects:
        items = []
        for proj in resume.projects:
            stack = f' <span class="muted">· {esc(proj.stack)}</span>' if proj.stack.strip() else ""
            summary_text = proj.summary.strip() or (
                "; ".join(b.strip() for b in proj.bullets if b.strip())
            )
            items.append(
                f"""
                <div class="entry">
                  <div class="strong">{esc(proj.name)}{stack}</div>
                  {f'<p>{esc(summary_text)}</p>' if summary_text else ''}
                </div>"""
            )
        rows.append(
            f'<div class="grid-row"><div class="label">Projects</div><div>{"".join(items)}</div></div>'
        )
    if resume.education:
        items = []
        for edu in resume.education:
            details = f" · {esc(edu.details)}" if edu.details.strip() else ""
            items.append(
                f"""
                <div class="entry row-between">
                  <div>
                    <div class="strong">{esc(edu.degree)}</div>
                    <div class="muted">{esc(edu.school)}{details}</div>
                  </div>
                  <div class="period">{esc(edu.period)}</div>
                </div>"""
            )
        rows.append(
            f'<div class="grid-row"><div class="label">Education</div><div>{"".join(items)}</div></div>'
        )
    if skills or languages or certs:
        block = ""
        if skills:
            block += f"<p>{esc(' · '.join(skills))}</p>"
        if languages:
            block += f'<p class="muted" style="margin-top:3px;">{esc(" · ".join(languages))}</p>'
        if certs:
            block += f'<p class="muted" style="margin-top:3px;">{esc(", ".join(certs))}</p>'
        rows.append(
            f'<div class="grid-row"><div class="label">Skills & Info</div><div>{block}</div></div>'
        )

    body = f"""
    <div class="sheet minimal">
      <header class="minimal-header">
        <h1>{esc(p.fullName)}</h1>
        <div class="sub-row">
          <span class="strong">{esc(p.headline)}</span>
          {f'<span class="muted">{contact_line}</span>' if contact_line else ''}
        </div>
      </header>
      <div class="rows">{"".join(rows)}</div>
    </div>"""

    css = """
    @page { size: A4; margin: 14mm 15mm; }
    .minimal { font-size: 10pt; line-height: 1.48; color: #18221D; }
    .minimal-header { margin-bottom: 16px; }
    .minimal h1 { font-family: 'Manrope', sans-serif; font-size: 21pt; font-weight: 700; margin: 0; letter-spacing: -0.02em; }
    .minimal .sub-row { margin-top: 4px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; font-size: 9.5pt; }
    .minimal .grid-row { display: grid; grid-template-columns: 96px 1fr; gap: 14px; border-top: 1px solid #E1E7E2; padding: 10px 0; }
    .minimal .label { font-size: 8.8pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: #68736C; padding-top: 1px; }
    .minimal .entry { break-inside: avoid; margin-bottom: 8px; }
    .minimal .entry:last-child { margin-bottom: 0; }
    """
    return body, css


def _render_professional(resume: ResumePayloadSchema) -> tuple[str, str]:
    p = resume.personal
    skills = derive_flat_skills(resume)
    languages = format_languages(resume)
    certs = [
        f"{c.name.strip()} ({c.year.strip()})" if c.year.strip() else c.name.strip()
        for c in resume.certifications
        if c.name.strip()
    ]
    initials = derive_initials(p.fullName)

    if p.photo and p.photo.dataUrl:
        avatar_html = f'<img src="{esc(p.photo.dataUrl)}" alt="Profile photo" class="avatar" />'
    else:
        avatar_html = f'<div class="avatar avatar-fallback">{esc(initials)}</div>'

    contact_lines = [
        render_contact_link(p.email, "email"),
        esc(p.phone.strip()),
        esc(p.location.strip()),
        render_contact_link(p.website, "url", "#168653"),
        render_contact_link(p.linkedin, "url", "#168653"),
    ]
    contact_html = "".join(
        f'<div class="contact-item">{line}</div>' for line in contact_lines if line
    )

    skills_html = ""
    if skills:
        tags = "".join(f'<span class="tag">{esc(s)}</span>' for s in skills)
        skills_html = f'<div class="side-block"><h3>Skills</h3><div class="tags">{tags}</div></div>'

    certs_html = ""
    if certs:
        certs_html = (
            '<div class="side-block"><h3>Certifications</h3>'
            + "".join(f"<div>{esc(c)}</div>" for c in certs)
            + "</div>"
        )

    langs_html = ""
    if languages:
        langs_html = (
            '<div class="side-block"><h3>Languages</h3>'
            + "".join(f"<div>{esc(l)}</div>" for l in languages)
            + "</div>"
        )

    main_sections: List[str] = []
    if resume.summary.strip():
        main_sections.append(
            f"<section><h2>Executive Summary</h2><p>{esc(resume.summary)}</p></section>"
        )
    if resume.experience:
        items = []
        for job in resume.experience:
            bullets = "".join(f"<li>{esc(b)}</li>" for b in job.bullets if b.strip())
            sub = " · ".join(x for x in [job.company.strip(), job.location.strip()] if x)
            items.append(
                f"""
                <div class="entry">
                  <div class="row-between">
                    <div class="strong">{esc(job.role)}</div>
                    <div class="period">{esc(job.period)}</div>
                  </div>
                  {f'<div class="muted small">{esc(sub)}</div>' if sub else ''}
                  {f'<ul class="bullets">{bullets}</ul>' if bullets else ''}
                </div>"""
            )
        main_sections.append(f'<section><h2>Work Experience</h2>{"".join(items)}</section>')
    if resume.projects:
        items = []
        for proj in resume.projects:
            stack = f' <span class="muted">({esc(proj.stack)})</span>' if proj.stack.strip() else ""
            summary_text = proj.summary.strip() or (
                "; ".join(b.strip() for b in proj.bullets if b.strip())
            )
            items.append(
                f"""
                <div class="entry">
                  <div class="strong">{esc(proj.name)}{stack}</div>
                  {f'<p>{esc(summary_text)}</p>' if summary_text else ''}
                </div>"""
            )
        main_sections.append(f'<section><h2>Key Initiative</h2>{"".join(items)}</section>')
    if resume.education:
        items = []
        for edu in resume.education:
            details = f" · {esc(edu.details)}" if edu.details.strip() else ""
            items.append(
                f"""
                <div class="entry row-between">
                  <div>
                    <div class="strong">{esc(edu.degree)}</div>
                    <div class="muted">{esc(edu.school)}{details}</div>
                  </div>
                  <div class="period">{esc(edu.period)}</div>
                </div>"""
            )
        main_sections.append(f'<section><h2>Education</h2>{"".join(items)}</section>')

    body = f"""
    <div class="sheet professional">
      <aside class="sidebar">
        {avatar_html}
        <div style="margin-top:10px;">
          <h1>{esc(p.fullName)}</h1>
          <div class="headline">{esc(p.headline)}</div>
        </div>
        {f'<div class="side-block"><h3>Contact</h3>{contact_html}</div>' if contact_html else ''}
        {skills_html}
        {certs_html}
        {langs_html}
      </aside>
      <main class="main-col">
        {"".join(main_sections)}
      </main>
    </div>"""

    css = """
    @page { size: A4; margin: 0; }
    .professional { display: grid; grid-template-columns: 186px 1fr; min-height: 297mm; font-size: 9.6pt; line-height: 1.44; color: #18221D; }
    .professional .sidebar { background: #F6F8F6; border-right: 1px solid #E1E7E2; padding: 14mm 12px 14mm 14mm; display: flex; flex-direction: column; gap: 12px; }
    .professional .avatar { width: 64px; height: 64px; border-radius: 8px; border: 1px solid #D4DDD6; object-fit: cover; background: #E8F5ED; }
    .professional .avatar-fallback { display: flex; align-items: center; justify-content: center; font-family: 'Manrope', sans-serif; font-weight: 700; font-size: 16pt; color: #168653; }
    .professional h1 { font-family: 'Manrope', sans-serif; font-size: 14.5pt; font-weight: 700; margin: 0; line-height: 1.2; }
    .professional .headline { font-size: 9.5pt; font-weight: 600; color: #168653; margin-top: 2px; }
    .professional .side-block { border-top: 1px solid #E1E7E2; padding-top: 10px; font-size: 8.8pt; display: flex; flex-direction: column; gap: 3px; }
    .professional h3 { font-size: 8.2pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #68736C; margin: 0 0 3px 0; }
    .professional .contact-item { word-break: break-word; color: #2E3933; }
    .professional .tags { display: flex; flex-wrap: wrap; gap: 4px; }
    .professional .tag { background: #FFFFFF; border: 1px solid #E1E7E2; border-radius: 4px; padding: 1px 5px; font-size: 8.4pt; }
    .professional .main-col { padding: 14mm 14mm 14mm 16px; display: flex; flex-direction: column; gap: 12px; }
    .professional h2 { font-family: 'Manrope', sans-serif; font-size: 9pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #168653; border-bottom: 1px solid #E1E7E2; padding-bottom: 3px; margin: 0 0 6px 0; }
    .professional .entry { break-inside: avoid; margin-bottom: 8px; }
    """
    return body, css


def _render_technical(resume: ResumePayloadSchema) -> tuple[str, str]:
    p = resume.personal
    skills = derive_flat_skills(resume)

    contact_parts = [
        esc(p.location.strip()),
        esc(p.phone.strip()),
        render_contact_link(p.email, "email"),
        render_contact_link(p.linkedin, "url"),
        render_contact_link(p.website, "url"),
    ]
    contact_html = " | ".join(c for c in contact_parts if c)

    sections: List[str] = []
    if resume.summary.strip():
        sections.append(
            f"<section><h2>Professional Summary</h2><p>{esc(resume.summary)}</p></section>"
        )

    if resume.competencyGroups or skills:
        if resume.competencyGroups:
            lines = "".join(
                f"<p>{f'<strong>{esc(g.label)}:</strong> ' if g.label.strip() else ''}{esc(g.items)}</p>"
                for g in resume.competencyGroups
                if g.label.strip() or g.items.strip()
            )
        else:
            lines = f"<p>{esc(', '.join(skills))}</p>"
        if lines:
            sections.append(f"<section><h2>Core Competencies</h2>{lines}</section>")

    if resume.experience:
        items = []
        for job in resume.experience:
            bullets = "".join(
                f"<li>{esc(b)}</li>"
                for b in job.bullets
                if b.strip()
            )
            items.append(
                f"""
                <div class="entry">
                  <div class="row-between">
                    <div class="strong">{esc(job.role)}</div>
                    <div class="period italic">{esc(job.period)}</div>
                  </div>
                  {f'<div class="italic muted small">{esc(job.company)}</div>' if job.company.strip() else ''}
                  {f'<ul class="bullets tech-bullets">{bullets}</ul>' if bullets else ''}
                </div>"""
            )
        sections.append(f'<section><h2>Work Experience</h2>{"".join(items)}</section>')

    if resume.projects:
        items = []
        for proj in resume.projects:
            bullets = "".join(
                f"<li>{esc(b)}</li>"
                for b in proj.bullets
                if b.strip()
            )
            tools = (
                f'<div class="italic muted small shrink">Tools: {esc(proj.stack)}</div>'
                if proj.stack.strip()
                else ""
            )
            fallback_summary = (
                f"<p>{esc(proj.summary)}</p>"
                if (not bullets and proj.summary.strip())
                else ""
            )
            items.append(
                f"""
                <div class="entry">
                  <div class="row-between">
                    <div class="strong">{esc(proj.name)}</div>
                    {tools}
                  </div>
                  {f'<ul class="bullets tech-bullets">{bullets}</ul>' if bullets else fallback_summary}
                </div>"""
            )
        sections.append(f'<section><h2>Key Projects</h2>{"".join(items)}</section>')

    if resume.education:
        items = []
        for edu in resume.education:
            degree_line = (
                f"{esc(edu.degree)} | {esc(edu.school)}"
                if edu.school.strip()
                else esc(edu.degree)
            )
            sub = (
                f'<div class="muted small"><strong>{esc(edu.details)}</strong></div>'
                if edu.details.strip()
                else ""
            )
            items.append(
                f"""
                <div class="entry">
                  <div class="row-between">
                    <div class="strong">{degree_line}</div>
                    <div class="period italic">{esc(edu.period)}</div>
                  </div>
                  {sub}
                </div>"""
            )
        sections.append(f'<section><h2>Education</h2>{"".join(items)}</section>')

    if resume.certifications:
        rows = []
        for cert in resume.certifications:
            if not cert.name.strip():
                continue
            rows.append(
                f"""
                <div class="row-between">
                  <span>{esc(cert.name)}</span>
                  {f'<span class="strong">{esc(cert.year)}</span>' if cert.year.strip() else ''}
                </div>"""
            )
        if rows:
            sections.append(f'<section><h2>Certifications</h2>{"".join(rows)}</section>')

    if resume.languages:
        lang_parts = []
        for lang in resume.languages:
            name = lang.name.strip()
            prof = lang.proficiency.strip()
            if not name:
                continue
            if prof:
                lang_parts.append(f"<strong>{esc(name)}:</strong> {esc(prof)}")
            else:
                lang_parts.append(esc(name))
        if lang_parts:
            sections.append(
                f'<section><h2>Languages Known</h2><p>{" | ".join(lang_parts)}</p></section>'
            )

    if resume.additionalInfo:
        rows = []
        for info in resume.additionalInfo:
            if not (info.label.strip() or info.value.strip()):
                continue
            lbl = f"<strong>{esc(info.label)}:</strong> " if info.label.strip() else ""
            rows.append(f"<p>{lbl}{esc(info.value)}</p>")
        if rows:
            sections.append(f'<section><h2>Additional Information</h2>{"".join(rows)}</section>')

    body = f"""
    <div class="sheet technical">
      <header class="tech-header">
        <h1>{esc(p.fullName)}</h1>
        <div class="headline">{esc(p.headline)}</div>
        {f'<div class="contact">{contact_html}</div>' if contact_html else ''}
      </header>
      <div class="tech-sections">{"".join(sections)}</div>
    </div>"""

    css = """
    @page { size: A4; margin: 10mm 12mm; }
    .technical { font-size: 8.8pt; line-height: 1.35; color: #1D242B; }
    .tech-header { text-align: center; border-bottom: 1px solid #536478; padding-bottom: 7px; margin-bottom: 8px; }
    .technical h1 { font-family: 'Manrope', sans-serif; font-size: 18pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #1B365D; margin: 0; }
    .technical .headline { font-size: 9.4pt; font-weight: 600; color: #1D242B; margin-top: 2px; }
    .technical .contact { font-size: 8.3pt; color: #55616D; margin-top: 2px; }
    .tech-sections { display: flex; flex-direction: column; gap: 7px; }
    .technical h2 { font-size: 8.8pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.09em; color: #1B365D; border-bottom: 1px solid #536478; padding-bottom: 1.5px; margin: 0 0 4px 0; }
    .technical .entry { break-inside: avoid; margin-bottom: 5px; }
    .technical .entry:last-child { margin-bottom: 0; }
    .technical .tech-bullets { margin-top: 2px; padding-left: 14px; }
    .technical .tech-bullets li::marker { color: #1B365D; }
    """
    return body, css


def render_resume_html(resume: ResumePayloadSchema) -> str:
    template_id = resume.selectedTemplateId
    if template_id == "classic":
        body, tpl_css = _render_classic(resume)
    elif template_id == "modern":
        body, tpl_css = _render_modern(resume)
    elif template_id == "minimal":
        body, tpl_css = _render_minimal(resume)
    elif template_id == "professional":
        body, tpl_css = _render_professional(resume)
    else:
        body, tpl_css = _render_technical(resume)

    fonts_css = load_embedded_fonts_css()
    title = esc(f"{resume.personal.fullName} — Resume")

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>{title}</title>
  <style>
    {fonts_css}
    *, *::before, *::after {{ box-sizing: border-box; }}
    html, body {{
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }}
    p {{ margin: 0; }}
    .strong {{ font-weight: 600; color: #18221D; }}
    .muted {{ color: #55615A; }}
    .small {{ font-size: 8.6pt; }}
    .italic {{ font-style: italic; }}
    .shrink {{ flex-shrink: 0; }}
    .row-between {{ display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }}
    .period {{ font-size: 8.6pt; color: #55615A; flex-shrink: 0; }}
    .bullets {{ margin: 3px 0 0 0; padding-left: 16px; }}
    .bullets li {{ margin-bottom: 1.5px; }}
    {tpl_css}
  </style>
</head>
<body>
  {body}
</body>
</html>"""
