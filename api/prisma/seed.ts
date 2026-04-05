import { PrismaClient, UserRole, ProjectStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.timeEntry.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.project.deleteMany();
  await prisma.client.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password', 10);

  // Create users
  const admin = await prisma.user.create({
    data: {
      email: 'admin@timetrack.local',
      password: passwordHash,
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      hourlyRate: 150,
    },
  });

  const alice = await prisma.user.create({
    data: {
      email: 'alice@timetrack.local',
      password: passwordHash,
      firstName: 'Alice',
      lastName: 'Johnson',
      role: UserRole.MEMBER,
      hourlyRate: 120,
    },
  });

  const bob = await prisma.user.create({
    data: {
      email: 'bob@timetrack.local',
      password: passwordHash,
      firstName: 'Bob',
      lastName: 'Smith',
      role: UserRole.MEMBER,
      hourlyRate: 100,
    },
  });

  console.log('✅ Users created');

  // Create clients
  const acme = await prisma.client.create({
    data: {
      name: 'Acme Corp',
      email: 'contact@acme.com',
      phone: '+1-555-0100',
      company: 'Acme Corporation',
      address: '123 Main St, Springfield',
      notes: 'Long-term enterprise client',
    },
  });

  const techstart = await prisma.client.create({
    data: {
      name: 'TechStart Inc',
      email: 'hello@techstart.io',
      phone: '+1-555-0200',
      company: 'TechStart Inc',
      address: '456 Innovation Blvd, San Jose',
      notes: 'Startup client, rapid development',
    },
  });

  const designhub = await prisma.client.create({
    data: {
      name: 'DesignHub',
      email: 'projects@designhub.co',
      phone: '+1-555-0300',
      company: 'DesignHub Studio',
      address: '789 Creative Ave, Portland',
    },
  });

  const freelance = await prisma.client.create({
    data: {
      name: 'Freelance',
      email: null,
      company: 'Internal / Freelance',
      notes: 'Internal projects and freelance work',
    },
  });

  console.log('✅ Clients created');

  // Create projects
  const projectWebApp = await prisma.project.create({
    data: {
      name: 'Acme Web Application',
      description: 'Full-stack web application for Acme Corp',
      color: '#3b82f6',
      status: ProjectStatus.ACTIVE,
      budgetHours: 500,
      hourlyRate: 150,
      startDate: new Date('2024-01-15'),
      clientId: acme.id,
      ownerId: admin.id,
      members: { connect: [{ id: admin.id }, { id: alice.id }, { id: bob.id }] },
    },
  });

  const projectMobileApp = await prisma.project.create({
    data: {
      name: 'TechStart Mobile App',
      description: 'Cross-platform mobile application',
      color: '#10b981',
      status: ProjectStatus.ACTIVE,
      budgetHours: 300,
      hourlyRate: 130,
      startDate: new Date('2024-03-01'),
      clientId: techstart.id,
      ownerId: alice.id,
      members: { connect: [{ id: alice.id }, { id: bob.id }] },
    },
  });

  const projectBranding = await prisma.project.create({
    data: {
      name: 'DesignHub Branding',
      description: 'Brand identity and design system',
      color: '#8b5cf6',
      status: ProjectStatus.COMPLETED,
      budgetHours: 100,
      hourlyRate: 120,
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-04-30'),
      clientId: designhub.id,
      ownerId: bob.id,
      members: { connect: [{ id: bob.id }, { id: alice.id }] },
    },
  });

  const projectApi = await prisma.project.create({
    data: {
      name: 'Acme API Integration',
      description: 'REST API integration layer',
      color: '#f59e0b',
      status: ProjectStatus.ACTIVE,
      budgetHours: 200,
      hourlyRate: 140,
      startDate: new Date('2024-06-01'),
      clientId: acme.id,
      ownerId: admin.id,
      members: { connect: [{ id: admin.id }, { id: alice.id }] },
    },
  });

  const projectInternal = await prisma.project.create({
    data: {
      name: 'Internal Tools',
      description: 'Internal tooling and automation',
      color: '#6b7280',
      status: ProjectStatus.ACTIVE,
      hourlyRate: 0,
      clientId: freelance.id,
      ownerId: admin.id,
      members: { connect: [{ id: admin.id }, { id: alice.id }, { id: bob.id }] },
    },
  });

  const projectArchived = await prisma.project.create({
    data: {
      name: 'Legacy System Migration',
      description: 'Migration from legacy system - archived',
      color: '#ef4444',
      status: ProjectStatus.ARCHIVED,
      budgetHours: 400,
      hourlyRate: 160,
      startDate: new Date('2023-06-01'),
      endDate: new Date('2023-12-31'),
      clientId: techstart.id,
      ownerId: admin.id,
      members: { connect: [{ id: admin.id }, { id: bob.id }] },
    },
  });

  console.log('✅ Projects created');

  // Create tags
  const tagNames = [
    { name: 'Development', color: '#3b82f6' },
    { name: 'Design', color: '#8b5cf6' },
    { name: 'Meeting', color: '#f59e0b' },
    { name: 'Research', color: '#10b981' },
    { name: 'Planning', color: '#6366f1' },
    { name: 'Bug Fix', color: '#ef4444' },
    { name: 'Code Review', color: '#14b8a6' },
    { name: 'Documentation', color: '#78716c' },
  ];

  const tags: Record<string, any> = {};
  for (const t of tagNames) {
    tags[t.name] = await prisma.tag.create({ data: t });
  }

  console.log('✅ Tags created');

  // Create time entries
  const users = [admin, alice, bob];
  const projects = [projectWebApp, projectMobileApp, projectBranding, projectApi, projectInternal, projectArchived];
  const tagList = Object.values(tags);
  const descriptions = [
    'Implementing user authentication flow',
    'Database schema design and migration',
    'Frontend component development',
    'API endpoint implementation',
    'Code review and feedback',
    'Sprint planning meeting',
    'Bug investigation and fix',
    'Writing unit tests',
    'UI/UX design iteration',
    'Documentation updates',
    'Performance optimization',
    'Client requirements gathering',
    'Deployment and DevOps setup',
    'Refactoring legacy code',
    'Research new framework features',
    'Design system component library',
    'Mobile app navigation setup',
    'REST API integration testing',
    'Weekly standup meeting',
    'Code architecture review',
  ];

  const now = new Date();
  const entries: any[] = [];

  // Generate 55 time entries spread over 30 days
  for (let i = 0; i < 55; i++) {
    const user = users[i % 3];
    const project = projects[i % projects.length];
    const description = descriptions[i % descriptions.length];
    const billable = i % 5 !== 0; // 80% billable
    const entryTags = [tagList[i % tagList.length]];
    if (i % 3 === 0 && tagList[(i + 2) % tagList.length]) {
      entryTags.push(tagList[(i + 2) % tagList.length]);
    }

    // Spread entries over 30 days
    const daysAgo = Math.floor(i * 30 / 55);
    const startHour = 8 + (i % 8); // 8am to 3pm
    const durationMinutes = 15 + Math.floor(Math.random() * 225); // 15min to 4hr
    const durationSeconds = durationMinutes * 60;

    const startTime = new Date(now);
    startTime.setDate(now.getDate() - daysAgo);
    startTime.setHours(startHour, (i * 7) % 60, 0, 0);

    const endTime = new Date(startTime.getTime() + durationSeconds * 1000);

    entries.push({
      description,
      startTime,
      endTime,
      duration: durationSeconds,
      billable,
      userId: user.id,
      projectId: project.id,
      tags: { connect: entryTags.map((t: any) => ({ id: t.id })) },
    });
  }

  // Create entries for today specifically
  const todayEntries = [
    {
      description: 'Morning standup and planning',
      startTime: (() => { const d = new Date(now); d.setHours(9, 0, 0, 0); return d; })(),
      endTime: (() => { const d = new Date(now); d.setHours(9, 30, 0, 0); return d; })(),
      duration: 1800,
      billable: false,
      userId: alice.id,
      projectId: projectWebApp.id,
      tags: { connect: [{ id: tags['Meeting'].id }] },
    },
    {
      description: 'Feature implementation - dashboard',
      startTime: (() => { const d = new Date(now); d.setHours(9, 45, 0, 0); return d; })(),
      endTime: (() => { const d = new Date(now); d.setHours(12, 15, 0, 0); return d; })(),
      duration: 9000,
      billable: true,
      userId: alice.id,
      projectId: projectWebApp.id,
      tags: { connect: [{ id: tags['Development'].id }] },
    },
    {
      description: 'API integration testing',
      startTime: (() => { const d = new Date(now); d.setHours(10, 0, 0, 0); return d; })(),
      endTime: (() => { const d = new Date(now); d.setHours(12, 0, 0, 0); return d; })(),
      duration: 7200,
      billable: true,
      userId: bob.id,
      projectId: projectApi.id,
      tags: { connect: [{ id: tags['Development'].id }, { id: tags['Research'].id }] },
    },
    {
      description: 'Client feedback review',
      startTime: (() => { const d = new Date(now); d.setHours(13, 0, 0, 0); return d; })(),
      endTime: (() => { const d = new Date(now); d.setHours(14, 30, 0, 0); return d; })(),
      duration: 5400,
      billable: true,
      userId: bob.id,
      projectId: projectMobileApp.id,
      tags: { connect: [{ id: tags['Meeting'].id }] },
    },
  ];

  for (const entry of [...entries, ...todayEntries]) {
    await prisma.timeEntry.create({ data: entry });
  }

  // Create running timers for Alice and Bob
  await prisma.timeEntry.create({
    data: {
      description: 'Working on project dashboard components',
      startTime: new Date(),
      endTime: null,
      duration: null,
      billable: true,
      userId: alice.id,
      projectId: projectWebApp.id,
      tags: { connect: [{ id: tags['Development'].id }] },
    },
  });

  await prisma.timeEntry.create({
    data: {
      description: 'Mobile app bug investigation',
      startTime: new Date(),
      endTime: null,
      duration: null,
      billable: true,
      userId: bob.id,
      projectId: projectMobileApp.id,
      tags: { connect: [{ id: tags['Bug Fix'].id }] },
    },
  });

  console.log('✅ Time entries created (including running timers)');
  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
