import type { ResumeData } from '@/types/resume';
import type { SampleResumeData, TemplateConfig, TemplateId } from '@/types/template';

export const TEMPLATE_CONFIGS: TemplateConfig[] = [
  {
    id: 'classic',
    name: 'Classic',
    category: 'Traditional',
    tagline: 'Structured single-column hierarchy built for strict ATS parsing.',
    description:
      'A disciplined, single-column editorial resume with crisp horizontal rules, clear date alignment, and zero visual clutter.',
    layout: 'single-column',
    photoSupport: 'none',
    photoLabel: 'No photo',
    atsFriendly: true,
    features: ['Single-column layout', 'ATS-friendly structure', 'High text density'],
    recommendedFor: ['Software Engineers', 'Finance & Consulting', 'Fresh Graduates'],
    sectionOrder: [
      'summary',
      'experience',
      'education',
      'projects',
      'skills',
      'certifications',
      'languages',
    ],
    supportedSections: [
      'summary',
      'experience',
      'education',
      'projects',
      'skills',
      'certifications',
      'languages',
    ],
    editorSteps: [
      'personal',
      'summary',
      'education',
      'experience',
      'projects',
      'skills',
      'certifications',
      'languages',
      'review',
    ],
    supportsCompetencyGroups: false,
    supportsProjectBullets: false,
    supportsCertificationYear: false,
    supportsAdditionalInfo: false,
    accentColor: '#18221D',
  },
  {
    id: 'modern',
    name: 'Modern',
    category: 'Contemporary',
    tagline: 'Balanced Swiss typography with subtle emerald structural accents.',
    description:
      'Clean contemporary styling pairing Manrope headings with Inter body text and an organized capability grid.',
    layout: 'single-column',
    photoSupport: 'none',
    photoLabel: 'No photo by default',
    atsFriendly: true,
    features: ['Clean Manrope + Inter type', 'Structured header band', 'Scannable skill pills'],
    recommendedFor: ['Product Designers', 'Frontend Developers', 'Product Managers'],
    sectionOrder: [
      'summary',
      'experience',
      'skills',
      'projects',
      'education',
      'certifications',
      'languages',
    ],
    supportedSections: [
      'summary',
      'experience',
      'skills',
      'projects',
      'education',
      'certifications',
      'languages',
    ],
    editorSteps: [
      'personal',
      'summary',
      'education',
      'experience',
      'projects',
      'skills',
      'certifications',
      'languages',
      'review',
    ],
    supportsCompetencyGroups: false,
    supportsProjectBullets: false,
    supportsCertificationYear: false,
    supportsAdditionalInfo: false,
    accentColor: '#168653',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    category: 'Typography',
    tagline: 'Quiet, typography-led layout with generous breathing room.',
    description:
      'An understated Swiss grid layout using left-aligned section labels and restrained spacing to let content speak clearly.',
    layout: 'single-column',
    photoSupport: 'none',
    photoLabel: 'No photo',
    atsFriendly: true,
    features: ['Typography-focused', 'ATS-friendly reading order', 'Generous whitespace'],
    recommendedFor: ['Students', 'Researchers', 'Career Changers'],
    sectionOrder: [
      'summary',
      'experience',
      'projects',
      'education',
      'skills',
      'languages',
      'certifications',
    ],
    supportedSections: [
      'summary',
      'experience',
      'projects',
      'education',
      'skills',
      'languages',
      'certifications',
    ],
    editorSteps: [
      'personal',
      'summary',
      'education',
      'experience',
      'projects',
      'skills',
      'certifications',
      'languages',
      'review',
    ],
    supportsCompetencyGroups: false,
    supportsProjectBullets: false,
    supportsCertificationYear: false,
    supportsAdditionalInfo: false,
    accentColor: '#18221D',
  },
  {
    id: 'professional',
    name: 'Professional',
    category: 'Executive',
    tagline: 'Two-column editorial grid with dedicated profile photo support.',
    description:
      'Combines a structured sidebar for contact, skills, and credentials with a focused primary column for career impact.',
    layout: 'two-column',
    photoSupport: 'optional',
    photoLabel: 'Supports profile photo',
    atsFriendly: false,
    features: ['Two-column layout', 'Profile photo frame', 'Compact sidebar credentials'],
    recommendedFor: ['Team Leads', 'Operations & Marketing', 'International Applicants'],
    sectionOrder: [
      'summary',
      'experience',
      'projects',
      'education',
      'skills',
      'certifications',
      'languages',
    ],
    supportedSections: [
      'summary',
      'experience',
      'projects',
      'education',
      'skills',
      'certifications',
      'languages',
    ],
    editorSteps: [
      'personal',
      'summary',
      'education',
      'experience',
      'projects',
      'skills',
      'certifications',
      'languages',
      'review',
    ],
    supportsCompetencyGroups: false,
    supportsProjectBullets: false,
    supportsCertificationYear: false,
    supportsAdditionalInfo: false,
    accentColor: '#168653',
  },
  {
    id: 'technical',
    name: 'Technical',
    category: 'Technical',
    tagline: 'Centered slate header, grouped competencies, and dense ATS single-column flow.',
    description:
      'Purpose-built for engineering and data roles with categorized core competencies, tool-tagged projects, certification years, and additional highlights.',
    layout: 'single-column',
    photoSupport: 'none',
    photoLabel: 'No photo',
    atsFriendly: true,
    features: [
      'Centered header & rule dividers',
      'Categorized competency lines',
      'ATS-friendly single column',
    ],
    recommendedFor: ['Data & ML Engineers', 'M.Tech / CS Graduates', 'Systems Developers'],
    sectionOrder: [
      'summary',
      'skills',
      'experience',
      'projects',
      'education',
      'certifications',
      'languages',
      'additional',
    ],
    supportedSections: [
      'summary',
      'skills',
      'experience',
      'projects',
      'education',
      'certifications',
      'languages',
      'additional',
    ],
    editorSteps: [
      'personal',
      'summary',
      'education',
      'experience',
      'projects',
      'skills',
      'certifications',
      'languages',
      'additional',
      'review',
    ],
    supportsCompetencyGroups: true,
    supportsProjectBullets: true,
    supportsCertificationYear: true,
    supportsAdditionalInfo: true,
    accentColor: '#1B365D',
  },
];

export const TEMPLATE_BY_ID: Record<TemplateId, TemplateConfig> = {
  classic: TEMPLATE_CONFIGS[0],
  modern: TEMPLATE_CONFIGS[1],
  minimal: TEMPLATE_CONFIGS[2],
  professional: TEMPLATE_CONFIGS[3],
  technical: TEMPLATE_CONFIGS[4],
};

export const SAMPLE_RESUMES: Record<TemplateId, SampleResumeData> = {
  classic: {
    fullName: 'Aarav Kulkarni',
    headline: 'Backend Software Engineer',
    email: 'aarav.kulkarni@example.com',
    phone: '+91 98204 11290',
    location: 'Bengaluru, India',
    website: 'github.com/akulkarni',
    linkedin: 'linkedin.com/in/aarav-kulkarni',
    hasPhoto: false,
    initials: 'AK',
    summary:
      'Backend engineer with 4+ years building reliable Python and PostgreSQL services for billing and document workflows. Focused on clean API contracts, predictable latency, and maintainable test suites.',
    experience: [
      {
        role: 'Software Engineer II',
        company: 'Northstar Ledger Systems',
        location: 'Bengaluru',
        period: 'Mar 2024 — Present',
        bullets: [
          'Designed idempotent FastAPI webhook handlers processing 180k daily invoice events with zero duplicate charges.',
          'Reduced PostgreSQL reporting query latency from 1.4s to 210ms through composite indexing and query refactoring.',
          'Mentored three junior engineers on integration testing and schema migration safety.',
        ],
      },
      {
        role: 'Backend Developer',
        company: 'Clearpath Logistics',
        location: 'Pune',
        period: 'Jul 2022 — Feb 2024',
        bullets: [
          'Built RESTful shipment tracking APIs consumed by web and mobile dispatch clients.',
          'Automated PDF manifest generation in background workers, cutting manual dispatch prep time.',
        ],
      },
    ],
    projects: [
      {
        name: 'PgLint CLI',
        stack: 'Python, SQLAlchemy',
        summary: 'Open-source migration checker detecting unsafe table locks in CI pipelines.',
      },
    ],
    education: [
      {
        degree: 'B.Tech in Computer Science and Engineering',
        school: 'National Institute of Technology Karnataka',
        period: '2018 — 2022',
        details: 'CGPA: 8.7 / 10',
      },
    ],
    skills: ['Python', 'FastAPI', 'PostgreSQL', 'TypeScript', 'Docker', 'Redis', 'Pytest', 'Git'],
    certifications: ['AWS Certified Developer — Associate'],
    languages: ['English (Fluent)', 'Hindi (Native)', 'Marathi (Native)'],
  },
  modern: {
    fullName: 'Elena Vance',
    headline: 'Senior Product Designer',
    email: 'elena.vance@example.com',
    phone: '+44 7700 900412',
    location: 'London, UK',
    website: 'elenavance.design',
    linkedin: 'linkedin.com/in/elenavance',
    hasPhoto: false,
    initials: 'EV',
    summary:
      'Product designer specializing in B2B workflow software, Swiss editorial design systems, and accessible component libraries. Translates complex multi-step user journeys into clear interfaces.',
    experience: [
      {
        role: 'Senior Product Designer',
        company: 'Fieldwork Health',
        location: 'London',
        period: 'Jan 2023 — Present',
        bullets: [
          'Led the redesign of the clinical scheduling workspace, simplifying 14-field intake forms into a guided 4-step flow.',
          'Authored the cross-product token system in Figma and React, cutting UI handoff discrepancies across 3 squads.',
        ],
      },
      {
        role: 'Product Designer',
        company: 'Kestrel Analytics',
        location: 'Remote',
        period: 'May 2020 — Dec 2022',
        bullets: [
          'Designed interactive report builders and export previews for operations analysts.',
          'Conducted moderated usability sessions every sprint to validate keyboard navigation and contrast.',
        ],
      },
    ],
    projects: [
      {
        name: 'GridScale Tokens',
        stack: 'Figma, CSS Variables, TypeScript',
        summary: 'Minimal 8px spacing and editorial typography starter kit for SaaS teams.',
      },
    ],
    education: [
      {
        degree: 'BA (Hons) Graphic & Interaction Design',
        school: 'University of the Arts London',
        period: '2017 — 2020',
      },
    ],
    skills: ['Design Systems', 'Figma', 'User Research', 'Prototyping', 'WCAG Accessibility', 'HTML/CSS', 'React'],
    certifications: ['IAAP Certified Professional in Accessibility Core Competencies'],
    languages: ['English (Native)', 'German (Conversational)'],
  },
  minimal: {
    fullName: 'Maya Lin-Park',
    headline: 'Junior Data Analyst & Economics Graduate',
    email: 'maya.linpark@example.com',
    phone: '+1 (415) 555-0194',
    location: 'Seattle, WA',
    website: 'mayalinpark.io',
    linkedin: 'linkedin.com/in/mayalinpark',
    hasPhoto: false,
    initials: 'MP',
    summary:
      'Economics and statistics graduate applying SQL, Python, and clear visual storytelling to public policy and operations datasets. Seeking an entry-level data analyst role.',
    experience: [
      {
        role: 'Research & Data Intern',
        company: 'Cascadia Civic Lab',
        location: 'Seattle, WA',
        period: 'Jun 2025 — Dec 2025',
        bullets: [
          'Cleaned and merged 6 years of municipal transit ridership CSVs into reproducible SQLite tables.',
          'Built quarterly summary briefs highlighting underserved commuter corridors for city planners.',
        ],
      },
      {
        role: 'Undergraduate Teaching Assistant',
        company: 'University of Washington',
        location: 'Seattle, WA',
        period: 'Sep 2024 — May 2025',
        bullets: [
          'Facilitated weekly lab sections on regression modeling and exploratory visualization for 45 students.',
        ],
      },
    ],
    projects: [
      {
        name: 'Regional Housing Affordability Index',
        stack: 'Python, Pandas, Matplotlib',
        summary: 'Reproducible notebook comparing county wage growth against median rent trends (2018–2025).',
      },
    ],
    education: [
      {
        degree: 'B.S. in Economics, Minor in Data Science',
        school: 'University of Washington',
        period: '2021 — 2025',
        details: 'Dean’s List (6 quarters)',
      },
    ],
    skills: ['SQL', 'Python', 'Pandas', 'Excel Modeling', 'Data Visualization', 'Statistical Testing'],
    certifications: ['Google Data Analytics Certificate'],
    languages: ['English (Native)', 'Mandarin (Conversational)'],
  },
  professional: {
    fullName: 'Daniel Okafor',
    headline: 'Operations & Program Manager',
    email: 'daniel.okafor@example.com',
    phone: '+49 170 5550148',
    location: 'Berlin, Germany',
    website: 'okaforops.eu',
    linkedin: 'linkedin.com/in/danielokafor',
    hasPhoto: true,
    initials: 'DO',
    summary:
      'Operations leader with 7 years coordinating cross-border supply teams, vendor SLAs, and compliance readiness across European logistics hubs.',
    experience: [
      {
        role: 'Program Manager, EU Operations',
        company: 'NordBridge Freight',
        location: 'Berlin',
        period: 'Feb 2022 — Present',
        bullets: [
          'Standardized onboarding playbooks across 5 regional warehouses, reducing partner ramp-up time by 3 weeks.',
          'Managed €2.4M annual carrier contracts and quarterly SLA review cycles across 18 suppliers.',
        ],
      },
      {
        role: 'Operations Coordinator',
        company: 'Rheinland Mobility',
        location: 'Hamburg',
        period: 'Apr 2019 — Jan 2022',
        bullets: [
          'Coordinated fleet maintenance scheduling and customs documentation for cross-border routes.',
          'Introduced weekly exception tracking dashboards adopted by 4 regional hub leads.',
        ],
      },
    ],
    projects: [
      {
        name: 'ISO 9001 Documentation Overhaul',
        stack: 'Process Mapping, Notion, Audit Controls',
        summary: 'Consolidated 42 fragmented SOPs into a single searchable quality manual.',
      },
    ],
    education: [
      {
        degree: 'M.Sc. in Supply Chain Management',
        school: 'Kühne Logistics University',
        period: '2017 — 2019',
      },
    ],
    skills: ['Program Governance', 'Vendor Management', 'SLA Negotiation', 'Process Mapping', 'Risk Mitigation', 'SQL'],
    certifications: ['PMP — Project Management Professional', 'Lean Six Sigma Green Belt'],
    languages: ['English (Native)', 'German (Fluent)', 'French (Intermediate)'],
  },
  technical: {
    fullName: 'Rishabh Tandon',
    headline: 'Data Engineer | M.Tech, Computer Science | IIT Kharagpur',
    email: 'rishabh.tandon@example.com',
    phone: '+91 98114 32098',
    location: 'Kharagpur, West Bengal',
    website: 'github.com/rishabh-tandon',
    linkedin: 'linkedin.com/in/rishabh-tandon',
    hasPhoto: false,
    initials: 'RT',
    summary:
      'Big-data focused Data Engineer and M.Tech graduate in Computer Science with experience in large-scale batch processing for banking and telecom workloads. Skilled in Hadoop, Apache Spark, Hive, and HBase with a strong foundation in distributed storage and data lake design.',
    competencyGroups: [
      { label: 'Languages', items: 'Java, Scala, Python, SQL' },
      {
        label: 'Big Data Ecosystem',
        items: 'Hadoop, HDFS, Hive, HBase, Sqoop, Apache Spark, Oozie',
      },
      { label: 'Streaming & Messaging', items: 'Kafka, Spark Structured Streaming, Apache NiFi' },
      { label: 'Tools', items: 'Airflow, Docker, Git, Cloudera, Ambari, Grafana' },
    ],
    experience: [
      {
        role: 'Data Engineer Intern',
        company: 'StreamForge Networks — Data Platform Team',
        location: 'Bengaluru',
        period: 'Jan 2026 – Present',
        bullets: [
          'Built batch pipelines using Spark and Hive on a Hadoop cluster, processing 2TB+ daily network and billing data.',
          'Optimized Hive queries with bucketing and partition pruning, reducing average query time by 44%.',
          'Ingested data from Oracle and MySQL into HDFS using Sqoop incremental imports for daily analytics.',
          'Tuned Spark shuffle and memory settings, improving cluster resource utilization by 31%.',
          'Set up Grafana dashboards on cluster metrics, cutting job failure rates by 19%.',
        ],
      },
    ],
    projects: [
      {
        name: 'Banking Transactions Data Lake',
        stack: 'Hadoop | Hive | Spark | HBase',
        summary: 'Enterprise data lake ingestion and analytics pipeline',
        bullets: [
          'Designed a data lake architecture ingesting 100M+ card and UPI transaction records.',
          'Implemented date-based partitioning and ORC storage, improving query performance by 52%.',
          'Scheduled dependent batch workflows using Airflow with a 99.7% success rate.',
        ],
      },
      {
        name: 'Real-Time Transaction Monitoring Pipeline',
        stack: 'Kafka | Spark Streaming | Python',
        summary: 'Low-latency anomaly detection pipeline',
        bullets: [
          'Built a streaming pipeline using Spark Structured Streaming to flag unusual transaction patterns.',
          'Achieved latency under 2 seconds on 9,000+ events/second and reduced false alerts by 15%.',
        ],
      },
    ],
    education: [
      {
        degree: 'M.Tech — Computer Science & Engineering',
        school: 'Indian Institute of Technology, Kharagpur',
        period: 'Jul 2024 – Jun 2026',
        details: 'CGPA: 8.61',
      },
      {
        degree: 'B.Tech — Computer Science',
        school: 'MMMUT Gorakhpur',
        period: 'Aug 2019 – Jun 2023',
        details: 'CGPA: 8.24',
      },
    ],
    skills: ['Java', 'Scala', 'Python', 'SQL', 'Apache Spark', 'Hadoop', 'Hive', 'Kafka', 'Airflow'],
    certifications: [
      'Cloudera Certified Data Engineer',
      'Databricks Certified Associate Developer for Apache Spark',
    ],
    certificationsDetailed: [
      { name: 'Cloudera Certified Data Engineer', year: '2025' },
      { name: 'Databricks Certified Associate Developer for Apache Spark', year: '2024' },
    ],
    languages: ['English: Fluent', 'Hindi: Fluent', 'Awadhi: Native'],
    additionalInfo: [
      {
        label: 'Achievements',
        value:
          'Built data lake processing 4PB+ banking data | Big Data Hackathon Winner | Published paper on batch optimization in Hadoop',
      },
      {
        label: 'Availability',
        value: 'Immediate | Open to Full-time & Internship Opportunities',
      },
    ],
  },
};

export function createSampleResumeDocument(templateId: TemplateId): ResumeData {
  const sample = SAMPLE_RESUMES[templateId];
  return {
    id: 'local-draft-primary',
    title: `${sample.fullName} — Resume`,
    selectedTemplateId: templateId,
    personal: {
      fullName: sample.fullName,
      headline: sample.headline,
      email: sample.email,
      phone: sample.phone,
      location: sample.location,
      website: sample.website,
      linkedin: sample.linkedin,
      photo: null,
    },
    summary: sample.summary,
    education: sample.education.map((e, i) => ({
      id: `edu-${i + 1}`,
      degree: e.degree,
      school: e.school,
      period: e.period,
      details: e.details ?? '',
    })),
    experience: sample.experience.map((job, i) => ({
      id: `exp-${i + 1}`,
      role: job.role,
      company: job.company,
      location: job.location,
      period: job.period,
      bullets: [...job.bullets],
    })),
    projects: sample.projects.map((p, i) => ({
      id: `proj-${i + 1}`,
      name: p.name,
      stack: p.stack,
      summary: p.summary,
      bullets: p.bullets ? [...p.bullets] : [],
    })),
    skills: [...sample.skills],
    competencyGroups: (sample.competencyGroups ?? []).map((g, i) => ({
      id: `comp-${i + 1}`,
      label: g.label,
      items: g.items,
    })),
    certifications: (sample.certificationsDetailed ??
      sample.certifications.map((name) => ({ name, year: '' }))
    ).map((c, i) => ({
      id: `cert-${i + 1}`,
      name: c.name,
      year: c.year,
    })),
    languages: sample.languages.map((lang, i) => {
      if (lang.includes(':')) {
        const [name, proficiency] = lang.split(':').map((s) => s.trim());
        return { id: `lang-${i + 1}`, name, proficiency: proficiency ?? '' };
      }
      const match = lang.match(/^(.+?)\s*\((.+?)\)$/);
      if (match) {
        return { id: `lang-${i + 1}`, name: match[1].trim(), proficiency: match[2].trim() };
      }
      return { id: `lang-${i + 1}`, name: lang, proficiency: '' };
    }),
    additionalInfo: (sample.additionalInfo ?? []).map((a, i) => ({
      id: `add-${i + 1}`,
      label: a.label,
      value: a.value,
    })),
    updatedAt: new Date().toISOString(),
  };
}

export function resumeDataToPreviewModel(resume: ResumeData): SampleResumeData {
  const fullName = resume.personal.fullName.trim();
  const initials = fullName
    ? fullName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('')
    : 'YN';

  const derivedSkills =
    resume.skills.length > 0
      ? resume.skills
      : resume.competencyGroups
          .flatMap((g) => g.items.split(','))
          .map((s) => s.trim())
          .filter(Boolean);

  return {
    fullName: fullName || 'Your Name',
    headline: resume.personal.headline.trim() || 'Target Role / Headline',
    email: resume.personal.email.trim() || 'you@example.com',
    phone: resume.personal.phone.trim(),
    location: resume.personal.location.trim(),
    website: resume.personal.website.trim(),
    linkedin: resume.personal.linkedin.trim(),
    hasPhoto: Boolean(resume.personal.photo?.dataUrl),
    photoDataUrl: resume.personal.photo?.dataUrl,
    initials,
    summary:
      resume.summary.trim() ||
      'Add a concise professional summary highlighting your experience, strengths, and career direction.',
    competencyGroups:
      resume.competencyGroups.length > 0
        ? resume.competencyGroups.map((g) => ({ label: g.label, items: g.items }))
        : derivedSkills.length > 0
          ? [{ label: 'Skills', items: derivedSkills.join(', ') }]
          : undefined,
    experience: resume.experience.map((job) => ({
      role: job.role || 'Role Title',
      company: job.company || 'Company',
      location: job.location,
      period: job.period,
      bullets: job.bullets.filter((b) => b.trim().length > 0),
    })),
    projects: resume.projects.map((proj) => ({
      name: proj.name || 'Project Name',
      stack: proj.stack,
      summary: proj.summary,
      bullets: proj.bullets.filter((b) => b.trim().length > 0),
    })),
    education: resume.education.map((edu) => ({
      degree: edu.degree || 'Degree / Program',
      school: edu.school || 'Institution',
      period: edu.period,
      details: edu.details || undefined,
    })),
    skills: derivedSkills,
    certifications: resume.certifications.map((c) =>
      c.year ? `${c.name} (${c.year})` : c.name,
    ),
    certificationsDetailed: resume.certifications.map((c) => ({
      name: c.name,
      year: c.year,
    })),
    languages: resume.languages.map((l) =>
      l.proficiency ? `${l.name}: ${l.proficiency}` : l.name,
    ),
    additionalInfo:
      resume.additionalInfo.length > 0
        ? resume.additionalInfo.map((a) => ({ label: a.label, value: a.value }))
        : undefined,
  };
}
