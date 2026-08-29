export const EVENT_DOMAINS = {
  HEALTHTECH: 'HEALTHTECH',
  FINTECH: 'FINTECH',
  GENERAL_TECH: 'GENERAL_TECH',
  TECH_CONFERENCE: 'TECH_CONFERENCE',
};

export const EVENT_TYPES = {
  CHALLENGE: 'CHALLENGE',
  SUMMIT: 'SUMMIT',
  HACKATHON: 'HACKATHON',
  CONFERENCE: 'CONFERENCE',
};

/**
 * Domain determination from event metadata or name
 */
export const getEventDomain = (event) => {
  if (!event) return EVENT_DOMAINS.GENERAL_TECH;
  const name = (event.name || '').toLowerCase();
  const category = (event.category || '').toLowerCase();
  const desc = (event.description || '').toLowerCase();

  if (
    name.includes('health') ||
    name.includes('clean code') ||
    category.includes('health') ||
    category.includes('biotech') ||
    desc.includes('clinical')
  ) {
    return EVENT_DOMAINS.HEALTHTECH;
  }

  if (
    name.includes('fintech') ||
    name.includes('banking') ||
    name.includes('finance') ||
    category.includes('fintech') ||
    desc.includes('financial')
  ) {
    return EVENT_DOMAINS.FINTECH;
  }

  if (name.includes('conference') || category.includes('conference')) {
    return EVENT_DOMAINS.TECH_CONFERENCE;
  }

  return EVENT_DOMAINS.GENERAL_TECH;
};

/**
 * Full domain-specific configuration dictionary
 */
export const getEventThemeConfig = (event) => {
  const domain = getEventDomain(event);

  // ==========================================
  // 1. HEALTHTECH CONFIGURATION
  // ==========================================
  if (domain === EVENT_DOMAINS.HEALTHTECH) {
    return {
      domain: EVENT_DOMAINS.HEALTHTECH,
      type: EVENT_TYPES.CHALLENGE,
      badgeText: 'HEALTHTECH INNOVATION',
      subBadge: 'CONNECTED CARE',
      hubTitle: 'HEALTHCARE INNOVATION HUB',
      hubSubtitle: 'Explore healthcare technologies, digital health solutions, and collaboration opportunities shaping the future of connected care.',
      hubCreateAction: '+ Start Healthcare Collaboration',
      hubSearchPlaceholder: 'Search healthcare solutions, technologies, skills, or innovation areas (e.g. Clinical AI, FHIR, Telemedicine)...',
      hubOpenFilter: 'OPEN COLLABORATION SPOTS',
      hubEmptyTitle: 'NO HEALTHCARE SOLUTIONS FOUND',
      hubEmptyDesc: 'No healthcare innovation teams currently match your criteria. Try another innovation area or start a new collaboration.',
      solutionsTitle: 'HEALTHCARE SOLUTIONS SHOWCASE',
      solutionsSubtitle: 'Clinical decision models, remote patient monitoring pipelines, and medical data platforms.',
      judgingTitle: 'HEALTHCARE SOLUTION EVALUATION',
      heroTagline: 'Accelerating non-invasive diagnostics & clinical data synthesis',
      heroTheme: 'healthtech',
      heroStats: {
        checkedIn: '1,036',
        registered: '1,247',
        attendancePct: 83,
        turnoutText: '83% Attendance',
      },
      todaySchedule: [
        { time: '09:00 AM', title: 'Opening Keynote: AI in Clinical Care', location: 'Medical Innovation Hall', status: 'COMPLETED' },
        { time: '10:30 AM', title: 'Clinical AI & Diagnostic Workshop', location: 'Clinical AI Lab 1', status: 'LIVE' },
        { time: '01:00 PM', title: 'Biomedical Data Interoperability Roundtable', location: 'Digital Health Lab 2', status: 'UPCOMING' },
        { time: '03:00 PM', title: 'Final Clinical Solution Review Panel', location: 'Evaluation Suite A', status: 'UPCOMING' },
        { time: '05:00 PM', title: 'Grand HealthTech Awards Ceremony', location: 'Plenary Stage', status: 'UPCOMING' },
      ],
      sessionAvailability: [
        { name: 'Clinical AI Diagnostic Lab', current: 47, max: 50, pct: 94, status: 'Nearly Full' },
        { name: 'FHIR Data Interoperability', current: 31, max: 60, pct: 52, status: 'Available' },
        { name: 'Medical Devices & IoMT', current: 58, max: 60, pct: 97, status: 'Nearly Full' },
        { name: 'Patient Safety Roundtable', current: 28, max: 50, pct: 56, status: 'Available' },
      ],
      networkingOpportunities: [
        { title: 'Clinical Trial Directors Meetup', time: '10:30 AM', location: 'HealthTech Lounge' },
        { title: 'Digital Health Venture Connect', time: '01:30 PM', location: 'Patio & Suite B' },
        { title: 'Healthcare Cybersecurity Circle', time: '03:30 PM', location: 'Roundtable 2' },
      ],
      venues: [
        { name: 'Clinical AI Workshop (Lab 1)', current: 47, max: 50, pct: 94, status: 'WARNING' },
        { name: 'Digital Health Lab (Lab 2)', current: 31, max: 60, pct: 52, status: 'Healthy' },
        { name: 'Medical Innovation Hall (Plenary)', current: 82, max: 100, pct: 82, status: 'Healthy' },
      ],
      metrics: {
        attendeesLabel: 'Registered Participants',
        attendeesValue: '1,247',
        attendeesSub: 'Max capacity: 1,500',
        participantsLabel: 'Checked In',
        participantsValue: '1,036',
        participantsSub: '83% turnout rate',
        participantsPct: 83,
        solutionsLabel: 'Healthcare Solutions',
        solutionsValue: '214',
        solutionsSub: '167 evaluated',
        solutionsPct: 78,
        sessionsLabel: 'Innovation Tracks',
        sessionsValue: '6',
        sessionsSub: '12 Clinical Sessions',
        sessionsPct: 100,
        healthLabel: 'Challenge Health',
        healthValue: '87 / 100',
        healthSub: 'Running smoothly',
        healthPct: 87,
      },
      attentionItems: [
        {
          type: 'WARNING',
          title: 'Clinical Workshop A is at 94% capacity',
          problem: '47 / 50 clinical practitioner seats occupied',
          recommendation: 'Redirect overflow delegates to Digital Health Lab B.',
          actionLabel: 'Broadcast Notice',
        },
        {
          type: 'ACTION',
          title: '12 healthcare solutions are awaiting evaluation',
          problem: '12 clinical trial and diagnostic proposals pending review',
          recommendation: 'Assign 2 senior medical data evaluators before 12:00 PM.',
          actionLabel: 'Assign Evaluators',
        },
        {
          type: 'INFO',
          title: 'Patient Safety track participation is below target',
          problem: 'Clinical error reduction submissions are 18% below forecast',
          recommendation: 'Announce interdisciplinary mentorship session at Lounge 4.',
          actionLabel: 'View Schedule',
        },
      ],
      categories: [
        'Clinical AI & Diagnostics',
        'Digital Health Platforms',
        'Medical Data & Interoperability',
        'Patient Safety & Quality',
        'Healthcare Cybersecurity',
        'Telemedicine & Remote Care',
        'Genomics & Precision Medicine',
        'Health Informatics (FHIR/HL7)',
        'IoMT & Medical Devices',
      ],
      featuredTracks: [
        {
          name: 'AI FOR CLINICAL CARE',
          desc: 'AI-assisted diagnosis, clinical decision support, and intelligent care workflows.',
          teamsCount: 18,
          participantsCount: 126,
          projectsCount: 24,
        },
        {
          name: 'DIGITAL HEALTH & THERAPEUTICS',
          desc: 'Patient engagement, remote monitoring, digital therapeutics, and connected platforms.',
          teamsCount: 15,
          participantsCount: 98,
          projectsCount: 19,
        },
        {
          name: 'MEDICAL DATA & INTEROPERABILITY',
          desc: 'Healthcare data platforms, interoperability (FHIR/HL7), and secure health data exchange.',
          teamsCount: 12,
          participantsCount: 84,
          projectsCount: 16,
        },
        {
          name: 'PATIENT SAFETY & CLINICAL QUALITY',
          desc: 'Technology designed to reduce clinical errors, prevent adverse events, and improve outcomes.',
          teamsCount: 9,
          participantsCount: 62,
          projectsCount: 12,
        },
        {
          name: 'HEALTHCARE CYBERSECURITY & HIPAA',
          desc: 'Protecting medical systems, patient records, connected IoMT devices, and hospital networks.',
          teamsCount: 11,
          participantsCount: 75,
          projectsCount: 14,
        },
        {
          name: 'TELEMEDICINE & REMOTE CARE',
          desc: 'Virtual consultations, decentralized diagnostics, and accessible healthcare delivery.',
          teamsCount: 14,
          participantsCount: 89,
          projectsCount: 18,
        },
      ],
      judgingCriteria: [
        { id: 'clinicalImpact', title: '1. Clinical Impact & Patient Benefit', weight: '20%', desc: 'Severity of medical problem addressed and tangible benefit to patient care outcomes.' },
        { id: 'technicalInnovation', title: '2. Technical Innovation & AI Rigor', weight: '20%', desc: 'Machine learning precision, algorithmic accuracy, and diagnostic pipeline architecture.' },
        { id: 'patientSafety', title: '3. Patient Safety & Clinical Workflow', weight: '20%', desc: 'Adherence to clinical protocols, error mitigation, and seamless physician ergonomics.' },
        { id: 'dataSecurity', title: '4. Data Security & HIPAA / FHIR Compliance', weight: '20%', desc: 'Zero-trust medical record protection, FHIR interoperability, and cryptographic consent.' },
        { id: 'scalability', title: '5. Scalability & Deployment Feasibility', weight: '20%', desc: 'Readiness for integration into hospital EHRs and healthcare enterprise networks.' },
      ],
      navLabels: {
        teams: 'Healthcare Hub',
        projects: 'Solutions',
        judging: 'Evaluation',
      },
      participant: {
        hubLabel: 'MY HEALTHCARE INNOVATION',
        teamDefault: 'CareSync HealthTech',
        solutionDefault: 'CareSync AI & Clinical Agent',
        trackDefault: 'Digital Health & Clinical Care',
        workshopDefault: 'Clinical AI Workshop &bull; 10:30 AM &bull; Clinical AI Workshop (Lab 1)',
      },
      aiPrompts: [
        "Which clinical workshops are near capacity?",
        "How is healthcare solution evaluation progressing?",
        "What are the leading AI Clinical Care projects?",
        "Which sessions cover FHIR interoperability?",
        "Who is waiting for medical judge review?",
        "What is the status of Patient Safety track?",
      ],
    };
  }

  // ==========================================
  // 2. FINTECH CONFIGURATION
  // ==========================================
  if (domain === EVENT_DOMAINS.FINTECH) {
    return {
      domain: EVENT_DOMAINS.FINTECH,
      type: EVENT_TYPES.SUMMIT,
      badgeText: 'FINTECH INNOVATION',
      subBadge: 'AUTONOMOUS BANKING',
      hubTitle: 'FINANCIAL INNOVATION HUB',
      hubSubtitle: 'Explore financial technology innovations, connect with industry builders, and discover collaboration opportunities shaping autonomous banking.',
      hubCreateAction: '+ Start Collaboration',
      hubSearchPlaceholder: 'Search by innovation area, technology, or expertise (e.g. Fraud Detection, Open Banking, AI Banking)...',
      hubOpenFilter: 'OPEN TO COLLABORATION',
      hubEmptyTitle: 'NO FINTECH SOLUTIONS FOUND',
      hubEmptyDesc: 'No financial innovation teams currently match your selected criteria. Try another innovation area or start a new collaboration.',
      solutionsTitle: 'FINTECH SOLUTIONS SHOWCASE',
      solutionsSubtitle: 'Next-generation banking infrastructure, autonomous wealth agents, and payment prototypes.',
      judgingTitle: 'FINTECH SOLUTION EVALUATION',
      heroTagline: 'Next-generation banking infrastructure & autonomous agentic finance',
      heroTheme: 'fintech',
      heroStats: {
        checkedIn: '1,036',
        registered: '1,247',
        attendancePct: 83,
        turnoutText: '83% Attendance',
      },
      todaySchedule: [
        { time: '09:00 AM', title: 'Opening Plenary: Autonomous Financial Agents', location: 'Grand Ballroom', status: 'COMPLETED' },
        { time: '10:30 AM', title: 'Workshop A: Sub-Second Fraud Graph AI', location: 'Innovation Lab 1', status: 'LIVE' },
        { time: '01:00 PM', title: 'Investor Connect & 1:1 Founder Meetings', location: 'Private Capital Lounge', status: 'UPCOMING' },
        { time: '03:00 PM', title: 'FinTech Demo Day Showcase & Pitch Panel', location: 'Main Auditorium', status: 'UPCOMING' },
        { time: '05:30 PM', title: 'Executive FinTech Networking Mixer', location: 'Grand Hyatt Terrace', status: 'UPCOMING' },
      ],
      sessionAvailability: [
        { name: 'AI & Banking Keynote', current: 82, max: 100, pct: 82, status: 'Available' },
        { name: 'Autonomous Finance Panel', current: 32, max: 50, pct: 64, status: 'Available' },
        { name: 'Future of Payments Lab', current: 55, max: 60, pct: 91, status: 'Nearly Full' },
        { name: 'Institutional Networking Lounge', current: 24, max: 50, pct: 48, status: 'Available' },
      ],
      networkingOpportunities: [
        { title: 'Investor Meetup & VC Hours', time: '10:30 AM', location: 'Private Suite 401' },
        { title: 'Founder Connect & Speed Pitching', time: '01:30 PM', location: 'Lounge A' },
        { title: 'AI Banking Leaders Roundtable', time: '03:00 PM', location: 'Executive Boardroom' },
        { title: 'Summit Networking Mixer', time: '06:00 PM', location: 'Rooftop Terrace' },
      ],
      venues: [
        { name: 'Main Hall (Plenary Keynote)', current: 82, max: 100, pct: 82, status: 'Healthy' },
        { name: 'Workshop A (AI Banking Lab)', current: 47, max: 50, pct: 94, status: 'WARNING' },
        { name: 'Workshop B (Open Banking Rails)', current: 31, max: 60, pct: 52, status: 'Healthy' },
      ],
      metrics: {
        attendeesLabel: 'Registered Delegates',
        attendeesValue: '1,247',
        attendeesSub: 'Max capacity: 1,500',
        participantsLabel: 'Checked In',
        participantsValue: '1,036',
        participantsSub: '83% on-site attendance',
        participantsPct: 83,
        solutionsLabel: 'Financial Solutions',
        solutionsValue: '214',
        solutionsSub: '167 reviewed (78%)',
        solutionsPct: 78,
        sessionsLabel: 'Demo & Pitch Sessions',
        sessionsValue: '18',
        sessionsSub: '67 Investor Meetings',
        sessionsPct: 90,
        healthLabel: 'Summit Health',
        healthValue: '87 / 100',
        healthSub: 'Operating smoothly',
        healthPct: 87,
      },
      attentionItems: [
        {
          type: 'WARNING',
          title: 'Workshop A (AI Banking Lab) is at 94% capacity',
          problem: '47 / 50 executive seats occupied',
          recommendation: 'Redirect overflow delegates to Workshop B (Open Banking State Channels).',
          actionLabel: 'Broadcast Notice',
        },
        {
          type: 'ACTION',
          title: '12 banking solution proposals awaiting review',
          problem: '12 FinTech submissions awaiting panel evaluation',
          recommendation: 'Assign 2 senior institutional technical judges before 12:00 PM.',
          actionLabel: 'Assign Reviewers',
        },
        {
          type: 'INFO',
          title: 'Investor networking participation at Lounge 4',
          problem: 'Private capital matchmaking starts at 01:00 PM',
          recommendation: 'Alert verified FinTech founders to prepare 2-minute elevator decks.',
          actionLabel: 'View Schedule',
        },
      ],
      categories: [
        'AI Banking',
        'Autonomous Finance',
        'Digital Payments',
        'Fraud & Risk Intelligence',
        'Open Banking & APIs',
        'WealthTech & Robo-Advisory',
        'Blockchain & Digital Assets',
        'Financial Infrastructure',
        'RegTech & Compliance',
        'Cybersecurity',
      ],
      featuredTracks: [
        {
          name: 'AI-POWERED BANKING',
          desc: 'Autonomous financial assistants, real-time agentic banking pipelines',
          teamsCount: 18,
          participantsCount: 126,
          projectsCount: 24,
        },
        {
          name: 'FRAUD & RISK INTELLIGENCE',
          desc: 'Sub-second anomaly detection, graph network transaction security',
          teamsCount: 12,
          participantsCount: 88,
          projectsCount: 16,
        },
        {
          name: 'DIGITAL PAYMENTS & RAILS',
          desc: 'Next-gen cross-border settlement, ISO 20022 messaging, zero-fee rails',
          teamsCount: 15,
          participantsCount: 94,
          projectsCount: 19,
        },
        {
          name: 'OPEN BANKING & EMBEDDED FINANCE',
          desc: 'Unified banking APIs, consent orchestration, credit scoring models',
          teamsCount: 9,
          participantsCount: 62,
          projectsCount: 12,
        },
        {
          name: 'AUTONOMOUS WEALTHTECH',
          desc: 'Algorithmic portfolio rebalancing, tax optimization agents',
          teamsCount: 14,
          participantsCount: 82,
          projectsCount: 17,
        },
        {
          name: 'DIGITAL ASSETS & TOKENIZATION',
          desc: 'Real-world asset (RWA) tokenization, institutional custody rails',
          teamsCount: 11,
          participantsCount: 75,
          projectsCount: 15,
        },
      ],
      judgingCriteria: [
        { id: 'innovation', title: '1. Financial Innovation & Differentiation', weight: '20%', desc: 'Novelty in banking workflows, payment mechanics, or automated liquidity.' },
        { id: 'technicalComplexity', title: '2. Technical Architecture & Security', weight: '20%', desc: 'Throughput capacity, sub-second latency, and fault-tolerant financial pipelines.' },
        { id: 'designUX', title: '3. Interface Design & Transaction Flow', weight: '20%', desc: 'Frictionless consumer experience, accessibility, and clear financial summaries.' },
        { id: 'impactFeasibility', title: '4. Market Impact & Unit Economics', weight: '20%', desc: 'TAM potential, interchange efficiency, and institutional pilot readiness.' },
        { id: 'presentationDemo', title: '5. Demo Delivery & Pitch Rigor', weight: '20%', desc: 'Flawless live interactive demo and clarity of commercial proposition.' },
      ],
      navLabels: {
        teams: 'Innovation Hub',
        projects: 'Solutions',
        judging: 'Evaluation',
      },
      participant: {
        hubLabel: 'MY FINTECH SOLUTION',
        teamDefault: 'Team Nova Banking',
        solutionDefault: 'NeuralPulse Autonomous Banking Agent',
        trackDefault: 'AI Banking & Autonomous Finance',
        workshopDefault: 'AI Banking Lab &bull; 10:30 AM &bull; Workshop A',
      },
      aiPrompts: [
        "What's happening right now in the summit?",
        "Which banking sessions are overcrowded?",
        "How is FinTech solution evaluation progressing?",
        "What is the status of the Digital Payments track?",
        "Who is waiting for investor reviewers?",
        "What are the top rated WealthTech projects?",
      ],
    };
  }

  // ==========================================
  // 3. GENERAL HACKATHON CONFIGURATION
  // ==========================================
  return {
    domain: EVENT_DOMAINS.GENERAL_TECH,
    type: EVENT_TYPES.HACKATHON,
    badgeText: 'GLOBAL HACKATHON',
    subBadge: 'AI & WEB3',
    hubTitle: 'HACKATHON TEAM DISCOVERY',
    hubSubtitle: 'Discover teams looking for your skills, or form a new squad for the hackathon.',
    hubCreateAction: '+ Create Team',
    hubSearchPlaceholder: 'Search by skills, technology, or hackathon track...',
    hubOpenFilter: 'OPEN SLOTS ONLY',
    hubEmptyTitle: 'NO TEAMS FOUND',
    hubEmptyDesc: 'No teams currently match your search criteria. Try a different search or form your own team.',
    solutionsTitle: 'PROJECT SUBMISSIONS',
    solutionsSubtitle: 'Submitted hackathon projects and software prototypes.',
    judgingTitle: 'JUDGING RUBRICS',
    heroTagline: '48-hour global hybrid hackathon constructing autonomous AI & Web3 protocols',
    heroTheme: 'hackathon',
    heroStats: {
      checkedIn: '1,036',
      registered: '1,247',
      attendancePct: 83,
      turnoutText: '83% Attendance',
    },
    todaySchedule: [
      { time: '09:00 AM', title: 'Opening Keynote & Challenge Briefing', location: 'Main Stage', status: 'COMPLETED' },
      { time: '11:00 AM', title: 'AI Agent Swarms & Tool Calling Workshop', location: 'Workshop Lab A', status: 'LIVE' },
      { time: '01:00 PM', title: 'Mentor Office Hours & API Support', location: 'Patio & Lounge 4', status: 'UPCOMING' },
      { time: '03:00 PM', title: 'Final Project Submissions & Peer Demos', location: 'Innovation Arena', status: 'UPCOMING' },
      { time: '05:00 PM', title: 'Championship Closing & Award Podium', location: 'Main Auditorium', status: 'UPCOMING' },
    ],
    sessionAvailability: [
      { name: 'AI Agents Hands-on Lab', current: 47, max: 50, pct: 94, status: 'Nearly Full' },
      { name: 'Web3 Zero-Knowledge State Lab', current: 31, max: 60, pct: 52, status: 'Available' },
      { name: 'Cloud Scale Sponsor Sandbox', current: 52, max: 60, pct: 86, status: 'Nearly Full' },
      { name: 'Hacker Lounge & Coffee Hub', current: 42, max: 80, pct: 52, status: 'Available' },
    ],
    networkingOpportunities: [
      { title: 'AI Founders & Engineer Mixer', time: '11:00 AM', location: 'Lounge 4' },
      { title: 'Sponsor Tech Hiring Bar', time: '01:30 PM', location: 'Exhibition Floor' },
      { title: 'Investor Pitch Speed Dating', time: '03:30 PM', location: 'Room 204' },
    ],
    venues: [
      { name: 'Main Hall (Keynote & Hackathon)', current: 82, max: 100, pct: 82, status: 'Healthy' },
      { name: 'Workshop A (AI Agents Lab)', current: 47, max: 50, pct: 94, status: 'WARNING' },
      { name: 'Workshop B (Web3 & Systems Lab)', current: 31, max: 60, pct: 52, status: 'Healthy' },
    ],
    metrics: {
      attendeesLabel: 'Registrations',
      attendeesValue: '1,247',
      attendeesSub: 'Max capacity: 1,500',
      participantsLabel: 'Checked In',
      participantsValue: '1,036',
      participantsSub: '83% attendance rate',
      participantsPct: 83,
      solutionsLabel: 'Active Teams',
      solutionsValue: '84',
      solutionsSub: '12 forming squads',
      solutionsPct: 70,
      sessionsLabel: 'Projects',
      sessionsValue: '214',
      sessionsSub: '167 judged (78%)',
      sessionsPct: 78,
      healthLabel: 'Event Health',
      healthValue: '87 / 100',
      healthSub: 'Running smoothly',
      healthPct: 87,
    },
    attentionItems: [
      {
        type: 'WARNING',
        title: 'Workshop A is at 94% capacity',
        problem: '47 / 50 seats filled',
        recommendation: 'Redirect overflow traffic to Workshop B.',
        actionLabel: 'Broadcast Notice',
      },
      {
        type: 'ACTION',
        title: '12 projects awaiting first judge review',
        problem: '12 projects pending review',
        recommendation: 'Assign 2 standby technical judges.',
        actionLabel: 'Assign Judges',
      },
      {
        type: 'INFO',
        title: 'Networking participation is below target',
        problem: '18% below target',
        recommendation: 'Promote the networking mixer at Lounge 4.',
        actionLabel: 'View Schedule',
      },
    ],
    categories: [
      'AI & Machine Learning',
      'Web3 & Crypto',
      'Developer Tools',
      'Cloud & Infrastructure',
      'Cybersecurity',
      'ClimateTech',
      'BioTech',
    ],
    featuredTracks: [
      {
        name: 'AI & AGENT SYSTEMS',
        desc: 'Autonomous multi-agent swarms with tool calling',
        teamsCount: 22,
        participantsCount: 140,
        projectsCount: 30,
      },
      {
        name: 'WEB3 & ZERO KNOWLEDGE',
        desc: 'Decentralized state channels and ZK identity',
        teamsCount: 18,
        participantsCount: 110,
        projectsCount: 24,
      },
    ],
    judgingCriteria: [
      { id: 'innovation', title: '1. Innovation & Novelty', weight: '20%', desc: 'Originality of the core insight & creative divergence from standard templates.' },
      { id: 'technicalComplexity', title: '2. Technical Architecture & Rigor', weight: '20%', desc: 'Engineering depth, API schemas, fault tolerance, and async pipeline quality.' },
      { id: 'designUX', title: '3. UI/UX Design & Polish', weight: '20%', desc: 'Typography hierarchy, responsive accessibility, and fluid micro-interactions.' },
      { id: 'impactFeasibility', title: '4. Impact & Market Feasibility', weight: '20%', desc: 'Real-world problem severity, addressable market, and pilot readiness.' },
      { id: 'presentationDemo', title: '5. Demo & Pitch Delivery', weight: '20%', desc: 'Conciseness of value proposition and live working demo execution.' },
    ],
    navLabels: {
      teams: 'Teams',
      projects: 'Projects',
      judging: 'Judging',
    },
    participant: {
      hubLabel: 'MY PARTICIPANT HUB',
      teamDefault: 'Team Nova',
      solutionDefault: 'NeuralPulse AI',
      trackDefault: 'AI Agents & Web3',
      workshopDefault: 'AI Agents Lab &bull; 10:30 AM &bull; Workshop A',
    },
    aiPrompts: [
      "What's happening right now in the hackathon?",
      "Which workshops are overcrowded?",
      "How is project judging progressing?",
      "Who hasn't checked in yet?",
      "Which hackathon track is most popular?",
    ],
  };
};
