import { useEffect, useRef, useState } from 'react';
import type { SampleResumeData, TemplateId } from '@/types/template';
import { SAMPLE_RESUMES } from '@/data/templates';

interface ResumePreviewProps {
  templateId: TemplateId;
  data?: SampleResumeData;
  scaleMode?: 'hero' | 'card' | 'modal';
  className?: string;
}

const A4_BASE_WIDTH = 595;
const A4_BASE_HEIGHT = 842;

function ProfilePortraitIllustration({
  initials,
  photoDataUrl,
}: {
  initials: string;
  photoDataUrl?: string;
}) {
  if (photoDataUrl) {
    return (
      <div className="w-16 h-16 rounded-[8px] border border-[#D4DDD6] overflow-hidden shrink-0 bg-[#E8F5ED]">
        <img
          src={photoDataUrl}
          alt={`Profile photo for ${initials}`}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className="w-16 h-16 rounded-[8px] border border-[#D4DDD6] bg-[#E8F5ED] flex items-center justify-center overflow-hidden shrink-0"
      aria-label={`Profile photo placeholder for ${initials}`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full" role="img" aria-hidden="true">
        <rect width="64" height="64" fill="#E8F5ED" />
        <circle cx="32" cy="24" r="11" fill="#168653" fillOpacity="0.88" />
        <path
          d="M14 58c0-10.5 8.1-18 18-18s18 7.5 18 18"
          fill="#168653"
          fillOpacity="0.72"
        />
        <circle cx="32" cy="24" r="9.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
    </div>
  );
}

function ClassicTemplate({ data }: { data: SampleResumeData }) {
  const contactParts = [data.email, data.phone, data.location, data.website, data.linkedin].filter(
    (item) => item && item.trim().length > 0,
  );

  return (
    <div className="h-full w-full bg-white text-[#18221D] p-8 text-[11px] leading-[1.48] font-sans">
      <header className="border-b-2 border-[#18221D] pb-3.5 mb-4">
        <h3 className="font-display text-[22px] font-bold tracking-tight text-[#18221D] leading-tight">
          {data.fullName}
        </h3>
        <p className="text-[11.5px] font-medium text-[#4A554F] mt-0.5">{data.headline}</p>
        {contactParts.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] text-[#55615A]">
            {contactParts.map((part, idx) => (
              <span key={`${part}-${idx}`}>
                {idx > 0 ? '• ' : ''}
                {part}
              </span>
            ))}
          </div>
        )}
      </header>

      {data.summary && (
        <section className="mb-3.5">
          <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#18221D] border-b border-[#D5DDD7] pb-0.5 mb-1.5">
            Summary
          </h4>
          <p className="text-[#2E3933]">{data.summary}</p>
        </section>
      )}

      {data.experience.length > 0 && (
        <section className="mb-3.5">
          <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#18221D] border-b border-[#D5DDD7] pb-0.5 mb-1.5">
            Experience
          </h4>
          <div className="space-y-3">
            {data.experience.map((job, idx) => (
              <div key={`${job.role}-${job.company}-${idx}`}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-semibold text-[#18221D]">
                    {job.role}{' '}
                    {job.company ? (
                      <span className="font-normal text-[#55615A]">— {job.company}</span>
                    ) : null}
                  </p>
                  <span className="text-[10px] text-[#55615A] shrink-0">{job.period}</span>
                </div>
                {job.bullets.length > 0 && (
                  <ul className="mt-1 list-disc pl-4 space-y-0.5 text-[#2E3933]">
                    {job.bullets.map((b, bIdx) => (
                      <li key={`${bIdx}-${b}`}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {data.projects.length > 0 && (
        <section className="mb-3.5">
          <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#18221D] border-b border-[#D5DDD7] pb-0.5 mb-1.5">
            Projects
          </h4>
          <div className="space-y-2">
            {data.projects.map((proj, idx) => (
              <div key={`${proj.name}-${idx}`}>
                <p className="font-semibold text-[#18221D]">
                  {proj.name}{' '}
                  {proj.stack ? (
                    <span className="font-normal text-[#55615A]">({proj.stack})</span>
                  ) : null}
                </p>
                {proj.summary && <p className="text-[#2E3933]">{proj.summary}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {data.education.length > 0 && (
        <section className="mb-3.5">
          <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#18221D] border-b border-[#D5DDD7] pb-0.5 mb-1.5">
            Education
          </h4>
          <div className="space-y-2">
            {data.education.map((edu, idx) => (
              <div key={`${edu.degree}-${idx}`} className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#18221D]">{edu.degree}</p>
                  <p className="text-[#55615A]">
                    {edu.school}
                    {edu.details ? ` • ${edu.details}` : ''}
                  </p>
                </div>
                <span className="text-[10px] text-[#55615A] shrink-0">{edu.period}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {(data.skills.length > 0 || data.certifications.length > 0 || data.languages.length > 0) && (
        <section className="grid grid-cols-2 gap-4">
          {data.skills.length > 0 && (
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#18221D] border-b border-[#D5DDD7] pb-0.5 mb-1">
                Skills
              </h4>
              <p className="text-[#2E3933]">{data.skills.join(', ')}</p>
            </div>
          )}
          {(data.certifications.length > 0 || data.languages.length > 0) && (
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#18221D] border-b border-[#D5DDD7] pb-0.5 mb-1">
                Certifications & Languages
              </h4>
              {data.certifications.length > 0 && (
                <p className="text-[#2E3933]">{data.certifications.join(', ')}</p>
              )}
              {data.languages.length > 0 && (
                <p className="text-[#55615A] mt-0.5">{data.languages.join(' · ')}</p>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function ModernTemplate({ data }: { data: SampleResumeData }) {
  const rightMeta = [data.location, data.phone, data.email, data.website, data.linkedin].filter(
    (item) => item && item.trim().length > 0,
  );

  return (
    <div className="h-full w-full bg-white text-[#18221D] p-8 text-[11px] leading-[1.48] font-sans">
      <header className="border-l-4 border-[#168653] pl-4 py-0.5 mb-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <h3 className="font-display text-[22px] font-extrabold tracking-tight text-[#18221D] leading-tight">
              {data.fullName}
            </h3>
            <p className="text-[11.5px] font-semibold text-[#168653] mt-0.5">{data.headline}</p>
          </div>
          {rightMeta.length > 0 && (
            <div className="text-right text-[10px] text-[#55615A] leading-snug shrink-0">
              {rightMeta.map((item, idx) => (
                <p key={`${item}-${idx}`}>{item}</p>
              ))}
            </div>
          )}
        </div>
      </header>

      {data.summary && (
        <section className="mb-4 bg-[#F6F8F6] border border-[#E1E7E2] rounded-[6px] p-3">
          <p className="text-[#2A352F]">{data.summary}</p>
        </section>
      )}

      {data.experience.length > 0 && (
        <section className="mb-4">
          <h4 className="font-display text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#168653] mb-2">
            Experience
          </h4>
          <div className="space-y-3">
            {data.experience.map((job, idx) => (
              <div key={`${job.role}-${job.company}-${idx}`}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-semibold text-[#18221D]">
                    {job.role}
                    {job.company ? (
                      <>
                        {' '}
                        · <span className="text-[#55615A] font-medium">{job.company}</span>
                      </>
                    ) : null}
                  </p>
                  <span className="text-[10px] font-medium text-[#68736C] shrink-0">
                    {job.period}
                  </span>
                </div>
                {job.bullets.length > 0 && (
                  <ul className="mt-1 list-disc pl-4 space-y-0.5 text-[#2E3933]">
                    {job.bullets.map((b, bIdx) => (
                      <li key={`${bIdx}-${b}`}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {data.skills.length > 0 && (
        <section className="mb-4">
          <h4 className="font-display text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#168653] mb-1.5">
            Core Capabilities
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {data.skills.map((skill, idx) => (
              <span
                key={`${skill}-${idx}`}
                className="px-2 py-0.5 rounded-[4px] bg-[#E8F5ED] text-[#0F5E39] text-[10px] font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {(data.projects.length > 0 || data.education.length > 0 || data.certifications.length > 0) && (
        <div className="grid grid-cols-2 gap-4 pt-2.5 border-t border-[#E1E7E2]">
          {data.projects.length > 0 && (
            <section>
              <h4 className="font-display text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#168653] mb-1">
                Selected Project
              </h4>
              <div className="space-y-2">
                {data.projects.map((proj, idx) => (
                  <div key={`${proj.name}-${idx}`}>
                    <p className="font-semibold text-[#18221D]">{proj.name}</p>
                    {proj.stack && <p className="text-[10px] text-[#55615A]">{proj.stack}</p>}
                    {proj.summary && <p className="text-[#2E3933] mt-0.5">{proj.summary}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {(data.education.length > 0 || data.certifications.length > 0) && (
            <section>
              <h4 className="font-display text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#168653] mb-1">
                Education & Credentials
              </h4>
              <div className="space-y-1.5">
                {data.education.map((edu, idx) => (
                  <div key={`${edu.degree}-${idx}`}>
                    <p className="font-semibold text-[#18221D]">{edu.degree}</p>
                    <p className="text-[#55615A]">
                      {edu.school}
                      {edu.period ? ` · ${edu.period}` : ''}
                    </p>
                  </div>
                ))}
              </div>
              {data.certifications.length > 0 && (
                <p className="text-[10px] text-[#55615A] mt-1">{data.certifications[0]}</p>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function MinimalTemplate({ data }: { data: SampleResumeData }) {
  const contactLine = [data.email, data.phone, data.location, data.website, data.linkedin]
    .filter((item) => item && item.trim().length > 0)
    .join(' · ');

  return (
    <div className="h-full w-full bg-white text-[#18221D] p-8 text-[11px] leading-[1.48] font-sans">
      <header className="mb-5">
        <h3 className="font-display text-[23px] font-bold tracking-tight text-[#18221D] leading-tight">
          {data.fullName}
        </h3>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#68736C]">
          <span className="font-medium text-[#18221D]">{data.headline}</span>
          {contactLine && <span>{contactLine}</span>}
        </div>
      </header>

      <div className="space-y-4">
        {data.summary && (
          <div className="grid grid-cols-[96px_1fr] gap-3 pt-2.5 border-t border-[#E1E7E2]">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#68736C]">
              Profile
            </h4>
            <p className="text-[#2A352F]">{data.summary}</p>
          </div>
        )}

        {data.experience.length > 0 && (
          <div className="grid grid-cols-[96px_1fr] gap-3 pt-2.5 border-t border-[#E1E7E2]">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#68736C]">
              Experience
            </h4>
            <div className="space-y-3">
              {data.experience.map((job, idx) => (
                <div key={`${job.role}-${job.company}-${idx}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#18221D]">{job.role}</p>
                    <span className="text-[10px] text-[#68736C] shrink-0">{job.period}</span>
                  </div>
                  {(job.company || job.location) && (
                    <p className="text-[10px] text-[#68736C]">
                      {[job.company, job.location].filter(Boolean).join(', ')}
                    </p>
                  )}
                  {job.bullets.length > 0 && (
                    <ul className="mt-1 list-disc pl-3.5 space-y-0.5 text-[#2E3933]">
                      {job.bullets.map((b, bIdx) => (
                        <li key={`${bIdx}-${b}`}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {data.projects.length > 0 && (
          <div className="grid grid-cols-[96px_1fr] gap-3 pt-2.5 border-t border-[#E1E7E2]">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#68736C]">
              Projects
            </h4>
            <div className="space-y-2">
              {data.projects.map((proj, idx) => (
                <div key={`${proj.name}-${idx}`}>
                  <p className="font-semibold text-[#18221D]">
                    {proj.name}{' '}
                    {proj.stack ? (
                      <span className="font-normal text-[#68736C]">· {proj.stack}</span>
                    ) : null}
                  </p>
                  {proj.summary && <p className="text-[#2E3933]">{proj.summary}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {data.education.length > 0 && (
          <div className="grid grid-cols-[96px_1fr] gap-3 pt-2.5 border-t border-[#E1E7E2]">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#68736C]">
              Education
            </h4>
            <div className="space-y-2">
              {data.education.map((edu, idx) => (
                <div key={`${edu.degree}-${idx}`} className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#18221D]">{edu.degree}</p>
                    <p className="text-[#68736C]">
                      {edu.school}
                      {edu.details ? ` · ${edu.details}` : ''}
                    </p>
                  </div>
                  <span className="text-[10px] text-[#68736C] shrink-0">{edu.period}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {(data.skills.length > 0 || data.languages.length > 0) && (
          <div className="grid grid-cols-[96px_1fr] gap-3 pt-2.5 border-t border-[#E1E7E2]">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#68736C]">
              Skills & Lang
            </h4>
            <div>
              {data.skills.length > 0 && (
                <p className="text-[#2E3933]">{data.skills.join(' · ')}</p>
              )}
              {data.languages.length > 0 && (
                <p className="text-[#68736C] mt-0.5">{data.languages.join(' · ')}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ProfessionalTemplate({ data }: { data: SampleResumeData }) {
  return (
    <div className="h-full w-full bg-white text-[#18221D] grid grid-cols-[182px_1fr] text-[10.5px] leading-[1.45] font-sans">
      <aside className="bg-[#F6F8F6] border-r border-[#E1E7E2] p-5 flex flex-col gap-4">
        <div className="flex flex-col gap-2.5">
          <ProfilePortraitIllustration
            initials={data.initials}
            photoDataUrl={data.photoDataUrl}
          />
          <div>
            <h3 className="font-display text-[16px] font-bold tracking-tight text-[#18221D] leading-tight">
              {data.fullName}
            </h3>
            <p className="text-[10.5px] font-semibold text-[#168653] mt-0.5">{data.headline}</p>
          </div>
        </div>

        <div className="space-y-1 border-t border-[#E1E7E2] pt-3">
          <h4 className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#68736C]">Contact</h4>
          {data.email && <p className="text-[#2E3933] break-all">{data.email}</p>}
          {data.phone && <p className="text-[#2E3933]">{data.phone}</p>}
          {data.location && <p className="text-[#2E3933]">{data.location}</p>}
          {data.website && <p className="text-[#168653] break-all">{data.website}</p>}
          {data.linkedin && <p className="text-[#168653] break-all">{data.linkedin}</p>}
        </div>

        {data.skills.length > 0 && (
          <div className="space-y-1.5 border-t border-[#E1E7E2] pt-3">
            <h4 className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#68736C]">Skills</h4>
            <div className="flex flex-wrap gap-1">
              {data.skills.map((skill, idx) => (
                <span
                  key={`${skill}-${idx}`}
                  className="px-1.5 py-0.5 rounded-[4px] bg-white border border-[#E1E7E2] text-[9.5px] text-[#18221D]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {data.certifications.length > 0 && (
          <div className="space-y-1 border-t border-[#E1E7E2] pt-3">
            <h4 className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#68736C]">
              Certifications
            </h4>
            {data.certifications.map((cert, idx) => (
              <p key={`${cert}-${idx}`} className="text-[10px] text-[#2E3933]">
                {cert}
              </p>
            ))}
          </div>
        )}

        {data.languages.length > 0 && (
          <div className="space-y-1 border-t border-[#E1E7E2] pt-3">
            <h4 className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#68736C]">
              Languages
            </h4>
            {data.languages.map((lang, idx) => (
              <p key={`${lang}-${idx}`} className="text-[10px] text-[#2E3933]">
                {lang}
              </p>
            ))}
          </div>
        )}
      </aside>

      <main className="p-6 space-y-4">
        {data.summary && (
          <section>
            <h4 className="font-display text-[10px] font-bold uppercase tracking-[0.1em] text-[#168653] border-b border-[#E1E7E2] pb-1 mb-1.5">
              Executive Summary
            </h4>
            <p className="text-[#2E3933]">{data.summary}</p>
          </section>
        )}

        {data.experience.length > 0 && (
          <section>
            <h4 className="font-display text-[10px] font-bold uppercase tracking-[0.1em] text-[#168653] border-b border-[#E1E7E2] pb-1 mb-2">
              Work Experience
            </h4>
            <div className="space-y-3">
              {data.experience.map((job, idx) => (
                <div key={`${job.role}-${job.company}-${idx}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#18221D]">{job.role}</p>
                    <span className="text-[9.5px] text-[#68736C] shrink-0">{job.period}</span>
                  </div>
                  {(job.company || job.location) && (
                    <p className="text-[10px] text-[#68736C]">
                      {[job.company, job.location].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {job.bullets.length > 0 && (
                    <ul className="mt-1 list-disc pl-3.5 space-y-0.5 text-[#2E3933]">
                      {job.bullets.map((b, bIdx) => (
                        <li key={`${bIdx}-${b}`}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.projects.length > 0 && (
          <section>
            <h4 className="font-display text-[10px] font-bold uppercase tracking-[0.1em] text-[#168653] border-b border-[#E1E7E2] pb-1 mb-1.5">
              Key Initiative
            </h4>
            <div className="space-y-2">
              {data.projects.map((proj, idx) => (
                <div key={`${proj.name}-${idx}`}>
                  <p className="font-semibold text-[#18221D]">
                    {proj.name}{' '}
                    {proj.stack ? (
                      <span className="font-normal text-[#68736C]">({proj.stack})</span>
                    ) : null}
                  </p>
                  {proj.summary && <p className="text-[#2E3933]">{proj.summary}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.education.length > 0 && (
          <section>
            <h4 className="font-display text-[10px] font-bold uppercase tracking-[0.1em] text-[#168653] border-b border-[#E1E7E2] pb-1 mb-1.5">
              Education
            </h4>
            <div className="space-y-1.5">
              {data.education.map((edu, idx) => (
                <div key={`${edu.degree}-${idx}`} className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#18221D]">{edu.degree}</p>
                    <p className="text-[#68736C]">{edu.school}</p>
                  </div>
                  <span className="text-[9.5px] text-[#68736C] shrink-0">{edu.period}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function TechnicalTemplate({ data }: { data: SampleResumeData }) {
  const headingClass =
    'text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#1B365D] border-b border-[#536478] pb-0.5 mb-1.5';
  const contactParts = [data.location, data.phone, data.email, data.linkedin, data.website].filter(
    (item) => item && item.trim().length > 0,
  );

  return (
    <div className="h-full w-full bg-white text-[#1D242B] px-7 py-6 text-[9.2px] leading-[1.36] font-sans">
      <header className="text-center border-b border-[#536478] pb-2 mb-2.5">
        <h3 className="font-display text-[20px] font-extrabold uppercase tracking-[0.04em] text-[#1B365D] leading-tight">
          {data.fullName}
        </h3>
        <p className="text-[10px] font-semibold text-[#1D242B] mt-0.5">{data.headline}</p>
        {contactParts.length > 0 && (
          <p className="text-[8.8px] text-[#55616D] mt-0.5">{contactParts.join('  |  ')}</p>
        )}
      </header>

      <div className="space-y-2.5">
        {data.summary && (
          <section>
            <h4 className={headingClass}>Professional Summary</h4>
            <p className="text-[#27313A]">{data.summary}</p>
          </section>
        )}

        {((data.competencyGroups && data.competencyGroups.length > 0) ||
          data.skills.length > 0) && (
          <section>
            <h4 className={headingClass}>Core Competencies</h4>
            <div className="space-y-0.5 text-[#27313A]">
              {data.competencyGroups && data.competencyGroups.length > 0 ? (
                data.competencyGroups.map((group, idx) => (
                  <p key={`${group.label}-${idx}`}>
                    {group.label ? (
                      <span className="font-semibold text-[#1D242B]">{group.label}: </span>
                    ) : null}
                    {group.items}
                  </p>
                ))
              ) : (
                <p>{data.skills.join(', ')}</p>
              )}
            </div>
          </section>
        )}

        {data.experience.length > 0 && (
          <section>
            <h4 className={headingClass}>Work Experience</h4>
            <div className="space-y-2">
              {data.experience.map((job, idx) => (
                <div key={`${job.role}-${job.company}-${idx}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-bold text-[#1D242B]">{job.role}</p>
                    <span className="text-[8.8px] italic text-[#4B5662] shrink-0">
                      {job.period}
                    </span>
                  </div>
                  {job.company && (
                    <p className="italic text-[#4B5662] text-[8.8px]">{job.company}</p>
                  )}
                  {job.bullets.length > 0 && (
                    <ul className="mt-0.5 list-disc pl-4 space-y-0.5 text-[#27313A] marker:text-[#1B365D]">
                      {job.bullets.map((b, bIdx) => (
                        <li key={`${bIdx}-${b}`}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.projects.length > 0 && (
          <section>
            <h4 className={headingClass}>Key Projects</h4>
            <div className="space-y-1.5">
              {data.projects.map((proj, idx) => (
                <div key={`${proj.name}-${idx}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-bold text-[#1D242B]">{proj.name}</p>
                    {proj.stack && (
                      <span className="text-[8.6px] italic text-[#4B5662] shrink-0">
                        Tools: {proj.stack}
                      </span>
                    )}
                  </div>
                  {proj.bullets && proj.bullets.length > 0 ? (
                    <ul className="mt-0.5 list-disc pl-4 space-y-0.5 text-[#27313A] marker:text-[#1B365D]">
                      {proj.bullets.map((b, bIdx) => (
                        <li key={`${bIdx}-${b}`}>{b}</li>
                      ))}
                    </ul>
                  ) : proj.summary ? (
                    <p className="text-[#27313A]">{proj.summary}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.education.length > 0 && (
          <section>
            <h4 className={headingClass}>Education</h4>
            <div className="space-y-1">
              {data.education.map((edu, idx) => (
                <div key={`${edu.degree}-${idx}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-bold text-[#1D242B]">
                      {edu.degree}
                      {edu.school ? ` | ${edu.school}` : ''}
                    </p>
                    <span className="text-[8.8px] italic text-[#4B5662] shrink-0">
                      {edu.period}
                    </span>
                  </div>
                  {edu.details && (
                    <p className="text-[8.8px] text-[#4B5662]">
                      <span className="font-semibold text-[#1D242B]">{edu.details}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {((data.certificationsDetailed && data.certificationsDetailed.length > 0) ||
          data.certifications.length > 0) && (
          <section>
            <h4 className={headingClass}>Certifications</h4>
            <div className="space-y-0.5">
              {data.certificationsDetailed && data.certificationsDetailed.length > 0
                ? data.certificationsDetailed.map((cert, idx) => (
                    <div key={`${cert.name}-${idx}`} className="flex items-baseline justify-between gap-2">
                      <span className="text-[#27313A]">{cert.name}</span>
                      {cert.year && (
                        <span className="font-bold text-[#1D242B] shrink-0">{cert.year}</span>
                      )}
                    </div>
                  ))
                : data.certifications.map((cert, idx) => (
                    <p key={`${cert}-${idx}`} className="text-[#27313A]">
                      {cert}
                    </p>
                  ))}
            </div>
          </section>
        )}

        {data.languages.length > 0 && (
          <section>
            <h4 className={headingClass}>Languages Known</h4>
            <p className="text-[#27313A]">
              {data.languages.map((lang, idx) => {
                const [name, level] = lang.split(':');
                return (
                  <span key={`${lang}-${idx}`}>
                    {idx > 0 ? '  |  ' : ''}
                    {level !== undefined && level.trim() !== '' ? (
                      <>
                        <strong className="font-semibold text-[#1D242B]">{name}:</strong>
                        {level}
                      </>
                    ) : (
                      name
                    )}
                  </span>
                );
              })}
            </p>
          </section>
        )}

        {data.additionalInfo && data.additionalInfo.length > 0 && (
          <section>
            <h4 className={headingClass}>Additional Information</h4>
            <div className="space-y-0.5 text-[#27313A]">
              {data.additionalInfo.map((info, idx) => (
                <p key={`${info.label}-${idx}`}>
                  {info.label ? (
                    <strong className="font-semibold text-[#1D242B]">{info.label}: </strong>
                  ) : null}
                  {info.value}
                </p>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export function ResumePreviewRenderer({
  templateId,
  data,
  scaleMode = 'card',
  className = '',
}: ResumePreviewProps) {
  const sample = data ?? SAMPLE_RESUMES[templateId];
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(scaleMode === 'modal' ? 1 : 0.5);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / A4_BASE_WIDTH);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const renderInner = () => {
    switch (templateId) {
      case 'classic':
        return <ClassicTemplate data={sample} />;
      case 'modern':
        return <ModernTemplate data={sample} />;
      case 'minimal':
        return <MinimalTemplate data={sample} />;
      case 'professional':
        return <ProfessionalTemplate data={sample} />;
      case 'technical':
        return <TechnicalTemplate data={sample} />;
    }
  };

  const frameStyle =
    scaleMode === 'card'
      ? 'border-2 border-line brutal-shadow-sm'
      : 'border-2 border-line brutal-shadow-md';
  const maxWidthClass = scaleMode === 'modal' ? 'max-w-[620px] mx-auto' : 'w-full';

  return (
    <div
      ref={containerRef}
      className={`relative ${maxWidthClass} aspect-[210/297] overflow-hidden bg-white rounded-none select-none ${frameStyle} ${className}`}
    >
      <div
        className="origin-top-left pointer-events-none"
        style={{
          width: `${A4_BASE_WIDTH}px`,
          height: `${A4_BASE_HEIGHT}px`,
          transform: `scale(${scale})`,
        }}
      >
        {renderInner()}
      </div>
    </div>
  );
}
