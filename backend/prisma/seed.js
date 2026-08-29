const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for Smart Event Management Platform...');

  // Clean existing tables in order
  try {
    await prisma.score.deleteMany();
    await prisma.submission.deleteMany();
    await prisma.teamMember.deleteMany();
    await prisma.team.deleteMany();
    await prisma.registration.deleteMany();
    await prisma.announcement.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  } catch (e) {
    console.log('Tables ready for first-time population.');
  }

  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Create Users
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@smartevent.io',
      password: hashedPassword,
      name: 'Elena Rostova',
      role: 'ADMIN',
      bio: 'Lead System Administrator & Platform Architect at SmartEvent.',
      skills: JSON.stringify(['Cloud Infrastructure', 'Kubernetes', 'Security & Compliance', 'PostgreSQL', 'System Architecture']),
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  const organizerUser = await prisma.user.create({
    data: {
      email: 'organizer@smartevent.io',
      password: hashedPassword,
      name: 'Marcus Sterling',
      role: 'ORGANIZER',
      bio: 'Executive Hackathon Director & Tech Conference Producer.',
      skills: JSON.stringify(['Event Operations', 'Community Management', 'Sponsorship Logistics', 'Speaker Curation']),
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
  });

  const judge1 = await prisma.user.create({
    data: {
      email: 'judge@smartevent.io',
      password: hashedPassword,
      name: 'Dr. Arthur Vance',
      role: 'JUDGE',
      bio: 'Partner at Horizon Ventures & former Principal AI Scientist at Google DeepMind.',
      skills: JSON.stringify(['Machine Learning', 'Venture Capital', 'Product Evaluation', 'System Scaling']),
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    },
  });

  const judge2 = await prisma.user.create({
    data: {
      email: 'sarah.judge@smartevent.io',
      password: hashedPassword,
      name: 'Sarah Lin, PhD',
      role: 'JUDGE',
      bio: 'VP of Engineering at CloudScale & Open Source Advocate.',
      skills: JSON.stringify(['Distributed Systems', 'Full Stack Architecture', 'UI/UX Heuristics', 'API Design']),
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    },
  });

  const participantAlex = await prisma.user.create({
    data: {
      email: 'alex.dev@gmail.com',
      password: hashedPassword,
      name: 'Alex Rivera',
      role: 'PARTICIPANT',
      bio: 'Fullstack developer & AI enthusiast. Building next-gen developer tools.',
      skills: JSON.stringify(['React', 'TypeScript', 'Node.js', 'TailwindCSS', 'GraphQL', 'Next.js']),
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    },
  });

  const participantPriya = await prisma.user.create({
    data: {
      email: 'priya.sharma@tech.io',
      password: hashedPassword,
      name: 'Priya Sharma',
      role: 'PARTICIPANT',
      bio: 'Machine Learning engineer specialized in LLMs, LangChain and Vector Databases.',
      skills: JSON.stringify(['Python', 'PyTorch', 'LangChain', 'FastAPI', 'Vector Databases', 'Prompt Engineering']),
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    },
  });

  const participantLiam = await prisma.user.create({
    data: {
      email: 'liam.chen@design.co',
      password: hashedPassword,
      name: 'Liam Chen',
      role: 'PARTICIPANT',
      bio: 'Product Designer obsessed with sleek micro-interactions and accessible UX.',
      skills: JSON.stringify(['UI/UX Design', 'Figma', 'Prototyping', 'Design Systems', 'User Research']),
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    },
  });

  const participantMaya = await prisma.user.create({
    data: {
      email: 'maya.patel@web3.org',
      password: hashedPassword,
      name: 'Maya Patel',
      role: 'PARTICIPANT',
      bio: 'Smart contract developer & DeFi researcher.',
      skills: JSON.stringify(['Solidity', 'Rust', 'Ethers.js', 'Hardhat', 'Smart Contracts', 'Web3']),
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    },
  });

  const participantCarlos = await prisma.user.create({
    data: {
      email: 'carlos.devops@infra.net',
      password: hashedPassword,
      name: 'Carlos Mendez',
      role: 'PARTICIPANT',
      bio: 'Backend & DevOps Engineer. Ensuring zero-downtime architectures.',
      skills: JSON.stringify(['Go', 'Docker', 'Kubernetes', 'AWS', 'PostgreSQL', 'Redis']),
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    },
  });

  // Alias demo accounts for eventx.ai compatibility
  await prisma.user.createMany({
    data: [
      {
        email: 'admin@eventx.ai',
        password: hashedPassword,
        name: 'Aiden Cross',
        role: 'ADMIN',
        bio: 'Lead System Architect at EventX AI.',
        skills: JSON.stringify(['Cloud Infrastructure', 'Kubernetes', 'Security']),
      },
      {
        email: 'organizer@eventx.ai',
        password: hashedPassword,
        name: 'Sarah Connor',
        role: 'ORGANIZER',
        bio: 'Lead Event Operations Director.',
        skills: JSON.stringify(['Event Operations', 'Community Management', 'Logistics']),
      },
      {
        email: 'judge@eventx.ai',
        password: hashedPassword,
        name: 'Dr. Evelyn Vance',
        role: 'JUDGE',
        bio: 'Principal AI Scientist & Evaluation Lead.',
        skills: JSON.stringify(['Machine Learning', 'Product Evaluation', 'System Scaling']),
      },
      {
        email: 'participant@eventx.ai',
        password: hashedPassword,
        name: 'Alex Rivera',
        role: 'PARTICIPANT',
        bio: 'Fullstack & ML Engineer.',
        skills: JSON.stringify(['React', 'TypeScript', 'Node.js', 'Python']),
      },
      {
        email: 'volunteer@eventx.ai',
        password: hashedPassword,
        name: 'Marcus Chen',
        role: 'ORGANIZER',
        bio: 'Lead Field Ops & Floor Logistics.',
        skills: JSON.stringify(['Operations', 'Crowd Management', 'Support']),
      },
    ],
  });

  console.log('✅ Users seeded successfully (Admin, Organizer, Judges, Participants & Aliases).');

  // 2. Create Events
  const now = new Date();
  const event1 = await prisma.event.create({
    data: {
      name: 'Global AI & Web3 Innovators Hackathon 2026',
      description: 'The flagship 48-hour global hybrid hackathon uniting top engineers, designers, and AI researchers to construct real-time intelligent agents and decentralized protocols.',
      startDate: new Date(now.getTime() - 24 * 60 * 60 * 1000), // Started 1 day ago
      endDate: new Date(now.getTime() + 24 * 60 * 60 * 1000),   // Ends in 1 day
      venue: 'San Francisco Tech Pavilion & Live Stream',
      capacity: 350,
      status: 'ONGOING',
      category: 'AI & Web3 Hackathon',
      bannerUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
    },
  });

  const event2 = await prisma.event.create({
    data: {
      name: 'NextGen FinTech & Autonomous Banking Summit',
      description: 'A 3-day premier industry summit exploring autonomous financial agents, zero-knowledge payments, and high-frequency risk modeling.',
      startDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
      endDate: new Date(now.getTime() + 17 * 24 * 60 * 60 * 1000),
      venue: 'Grand Hyatt Financial Center, New York',
      capacity: 200,
      status: 'UPCOMING',
      category: 'FinTech Summit',
      bannerUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&auto=format&fit=crop&q=80',
    },
  });

  const event3 = await prisma.event.create({
    data: {
      name: 'HealthTech CleanCode Challenge 2025',
      description: 'Accelerating non-invasive diagnostics and clinical trial data synthesis through open-source biomedical models.',
      startDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      endDate: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000),
      venue: 'Boston Innovation Science Hub',
      capacity: 180,
      status: 'COMPLETED',
      category: 'BioTech Challenge',
      bannerUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&auto=format&fit=crop&q=80',
    },
  });

  console.log('✅ Events seeded successfully.');

  // 3. Create Registrations with QR codes and check-in statuses
  const regAlex = await prisma.registration.create({
    data: {
      userId: participantAlex.id,
      eventId: event1.id,
      qrCode: 'PASS-AIHACK-ALEX-7821',
      checkedIn: true,
      checkedInAt: new Date(now.getTime() - 20 * 60 * 60 * 1000),
      ticketType: 'VIP',
    },
  });

  const regPriya = await prisma.registration.create({
    data: {
      userId: participantPriya.id,
      eventId: event1.id,
      qrCode: 'PASS-AIHACK-PRIYA-9912',
      checkedIn: true,
      checkedInAt: new Date(now.getTime() - 18 * 60 * 60 * 1000),
      ticketType: 'REGULAR',
    },
  });

  const regLiam = await prisma.registration.create({
    data: {
      userId: participantLiam.id,
      eventId: event1.id,
      qrCode: 'PASS-AIHACK-LIAM-4432',
      checkedIn: true,
      checkedInAt: new Date(now.getTime() - 15 * 60 * 60 * 1000),
      ticketType: 'EARLY_BIRD',
    },
  });

  const regMaya = await prisma.registration.create({
    data: {
      userId: participantMaya.id,
      eventId: event1.id,
      qrCode: 'PASS-AIHACK-MAYA-1109',
      checkedIn: false,
      ticketType: 'REGULAR',
    },
  });

  const regCarlos = await prisma.registration.create({
    data: {
      userId: participantCarlos.id,
      eventId: event1.id,
      qrCode: 'PASS-AIHACK-CARLOS-6623',
      checkedIn: true,
      checkedInAt: new Date(now.getTime() - 10 * 60 * 60 * 1000),
      ticketType: 'SPONSOR',
    },
  });

  // Additional registrations for upcoming event
  await prisma.registration.create({
    data: {
      userId: participantAlex.id,
      eventId: event2.id,
      qrCode: 'PASS-FINTECH-ALEX-3381',
      checkedIn: false,
      ticketType: 'EARLY_BIRD',
    },
  });

  console.log('✅ Registrations seeded successfully.');

  // 4. Create Teams & Members
  const team1 = await prisma.team.create({
    data: {
      name: 'NeuralPulse AI',
      description: 'Autonomous multi-modal triage assistant that translates unstructured emergency audio & ECG streams into structured clinical actions.',
      eventId: event1.id,
      maxMembers: 4,
      openRoles: JSON.stringify(['DevOps / Cloud Specialist', 'Mobile Developer']),
      tags: JSON.stringify(['PyTorch', 'React', 'FastAPI', 'WebSocket', 'Speech-to-Text']),
    },
  });

  await prisma.teamMember.create({
    data: { teamId: team1.id, userId: participantPriya.id, role: 'leader' },
  });
  await prisma.teamMember.create({
    data: { teamId: team1.id, userId: participantAlex.id, role: 'member' },
  });
  await prisma.teamMember.create({
    data: { teamId: team1.id, userId: participantLiam.id, role: 'member' },
  });

  const team2 = await prisma.team.create({
    data: {
      name: 'ChainGuard Zero',
      description: 'Zero-knowledge transaction validator preventing MEV front-running and flash loan exploits in cross-chain bridge protocols.',
      eventId: event1.id,
      maxMembers: 4,
      openRoles: JSON.stringify(['Frontend React Engineer', 'Smart Contract Auditor']),
      tags: JSON.stringify(['Rust', 'Solidity', 'ZK-SNARKs', 'Next.js', 'Ethers.js']),
    },
  });

  await prisma.teamMember.create({
    data: { teamId: team2.id, userId: participantMaya.id, role: 'leader' },
  });
  await prisma.teamMember.create({
    data: { teamId: team2.id, userId: participantCarlos.id, role: 'member' },
  });

  const team3 = await prisma.team.create({
    data: {
      name: 'EcoSense Vision',
      description: 'Satellite imagery vision transformer detecting illicit industrial deforestation in near-real-time with automated carbon credit validation.',
      eventId: event1.id,
      maxMembers: 4,
      openRoles: JSON.stringify(['UI/UX Designer', 'Data Engineer']),
      tags: JSON.stringify(['Computer Vision', 'PyTorch', 'GeoTIFF', 'FastAPI', 'Mapbox']),
    },
  });

  console.log('✅ Teams and members seeded successfully.');

  // 5. Submissions
  const submission1 = await prisma.submission.create({
    data: {
      teamId: team1.id,
      eventId: event1.id,
      title: 'NeuralPulse - Real-time Clinical Triage Copilot',
      description: 'An AI-powered emergency clinical copilot that streams live audio and vital telemetry directly into a low-latency LLM agent with FHIR compliance.',
      projectUrl: 'https://neuralpulse-demo.promptx.io',
      repositoryUrl: 'https://github.com/promptx-demos/neuralpulse-ai',
      demoVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      category: 'Healthcare & AI',
    },
  });

  const submission2 = await prisma.submission.create({
    data: {
      teamId: team2.id,
      eventId: event1.id,
      title: 'ChainGuard - ZK Anti-MEV Protocol Shield',
      description: 'Privacy-preserving cryptographic shield against predatory bots on decentralized liquidity pools with instant optimistic settlement.',
      projectUrl: 'https://chainguard.promptx.io',
      repositoryUrl: 'https://github.com/promptx-demos/chainguard-zk',
      demoVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      category: 'Web3 & Security',
    },
  });

  console.log('✅ Submissions seeded successfully.');

  // 6. Judging Scores (5 criteria × 5 levels)
  // Criteria: innovation (20), technicalComplexity (20), designUX (20), impactFeasibility (20), presentationDemo (20) -> Total out of 100
  await prisma.score.create({
    data: {
      submissionId: submission1.id,
      judgeId: judge1.id,
      criteria: JSON.stringify({
        innovation: { score: 19, max: 20, level: 5, notes: 'Exceptional real-time clinical synthesis' },
        technicalComplexity: { score: 18, max: 20, level: 5, notes: 'Sophisticated WebSocket audio streaming architecture' },
        designUX: { score: 19, max: 20, level: 5, notes: 'Intuitive dark/light UI for emergency rooms' },
        impactFeasibility: { score: 19, max: 20, level: 5, notes: 'Huge market potential in urgent care clinics' },
        presentationDemo: { score: 18, max: 20, level: 4, notes: 'Crisp 3-minute live demonstration' },
      }),
      total: 93.0,
      feedback: 'Outstanding technical execution. The sub-200ms latency on the voice parser is remarkable.',
      strengths: 'Sub-second response latency, compliant FHIR export, pristine frontend UX.',
      improvements: 'Add test suite coverage for edge case noise in ambulance audio.',
      isAnonymous: false,
    },
  });

  await prisma.score.create({
    data: {
      submissionId: submission1.id,
      judgeId: judge2.id,
      criteria: JSON.stringify({
        innovation: { score: 18, max: 20, level: 5, notes: 'Novel multi-modal agentic architecture' },
        technicalComplexity: { score: 19, max: 20, level: 5, notes: 'High-throughput vector retrieval pipeline' },
        designUX: { score: 18, max: 20, level: 4, notes: 'Very clean, accessible color contrast' },
        impactFeasibility: { score: 18, max: 20, level: 4, notes: 'Ready for pilot testing in clinical labs' },
        presentationDemo: { score: 19, max: 20, level: 5, notes: 'Flawless interactive demo' },
      }),
      total: 92.0,
      feedback: 'One of the most impressive submissions this year. Codebase is clean and modular.',
      strengths: 'Modular microservice design, robust fallback handling.',
      improvements: 'Clarify data retention policies for patient telemetry.',
      isAnonymous: false,
    },
  });

  await prisma.score.create({
    data: {
      submissionId: submission2.id,
      judgeId: judge1.id,
      criteria: JSON.stringify({
        innovation: { score: 17, max: 20, level: 4, notes: 'Solid ZK circuit implementation' },
        technicalComplexity: { score: 19, max: 20, level: 5, notes: 'Deep cryptographic proof verification' },
        designUX: { score: 16, max: 20, level: 4, notes: 'Functional Web3 wallet modal' },
        impactFeasibility: { score: 18, max: 20, level: 4, notes: 'Solves real multi-million dollar MEV loss problem' },
        presentationDemo: { score: 17, max: 20, level: 4, notes: 'Good transaction trace visualizer' },
      }),
      total: 87.0,
      feedback: 'Strong mathematical rigor. Very impressive Rust ZK circuit compilation.',
      strengths: 'Deep cryptographic depth, gas-optimized contracts.',
      improvements: 'Simplify wallet connection onboarding for non-crypto natives.',
      isAnonymous: true,
    },
  });

  console.log('✅ Scores seeded successfully.');

  // 7. Announcements
  await prisma.announcement.create({
    data: {
      eventId: event1.id,
      title: '🚨 Midpoint Checkpoint & API Mentor Office Hours',
      message: 'Mentors from AWS, Anthropic, and Google Cloud are now available in Room B and Discord #mentor-help for 1-on-1 architecture reviews.',
      priority: 'HIGH',
      sender: 'Marcus Sterling (Organizer)',
      scheduledAt: new Date(now.getTime() - 6 * 60 * 60 * 1000),
    },
  });

  await prisma.announcement.create({
    data: {
      eventId: event1.id,
      title: '⚡ Code Freeze in 4 Hours & Submission Portal Active',
      message: 'All repositories and 3-minute video pitches must be submitted before 12:00 PM PST. No late commits will be evaluated.',
      priority: 'URGENT',
      sender: 'Marcus Sterling (Organizer)',
      scheduledAt: new Date(now.getTime() - 1 * 60 * 60 * 1000),
    },
  });

  await prisma.announcement.create({
    data: {
      eventId: event1.id,
      title: '☕ Midnight Coffee & Taco Bar Opened at Lounge 4',
      message: 'Grab fresh cold brew, artisan matcha, and street tacos in the 3rd floor lounge!',
      priority: 'LOW',
      sender: 'Event Operations Team',
      scheduledAt: new Date(now.getTime() - 12 * 60 * 60 * 1000),
    },
  });

  console.log('🎉 Database seeding completed with full realistic demo data!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
