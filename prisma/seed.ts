// Fills the database with FAKE data for development: npx prisma db seed
// Every user's password is "Passw0rd!" (fake, for local testing only).
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PasswordHasher } from '@nestjs/authentication';
import { PrismaClient } from '../src/generated/prisma/client';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  // Start from an empty database every time, so the seed can be re-run safely
  await prisma.taskAssignee.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.revokedTokenFamily.deleteMany();

  const passwordHash = await new PasswordHasher().hash('Passw0rd!');
  const user = (email: string, name: string, role: 'owner' | 'admin' | 'employee') =>
    prisma.user.create({ data: { email, name, role, passwordHash } });

  const owner = await user('owner@example.com', 'Olivia Owner', 'owner');
  const admin = await user('admin@example.com', 'Adam Admin', 'admin');
  const nour = await user('nour@example.com', 'Nour Employee', 'employee');
  const tarek = await user('tarek@example.com', 'Tarek Employee', 'employee');
  const lina = await user('lina@example.com', 'Lina Employee', 'employee');

  const website = await prisma.project.create({ data: { name: 'Website redesign' } });
  const social = await prisma.project.create({ data: { name: 'Social media calendar' } });
  const pitch = await prisma.project.create({ data: { name: 'Investor pitch', sensitive: true } });

  const day = (n: number) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);
  const tasks = [
    { title: 'Homepage wireframe', projectId: website.id, status: 'done', priority: 'high', who: [nour] },
    { title: 'Pricing page copy', projectId: website.id, status: 'in_progress', priority: 'medium', who: [tarek] },
    { title: 'Contact form', projectId: website.id, status: 'todo', priority: 'low', who: [nour, tarek] },
    { title: 'Mobile layout fixes', projectId: website.id, status: 'in_review', priority: 'high', who: [lina] },
    { title: 'January post ideas', projectId: social.id, status: 'todo', priority: 'medium', who: [lina] },
    { title: 'Reels script: product demo', projectId: social.id, status: 'changes_requested', priority: 'high', who: [nour] },
    { title: 'Schedule week 1 posts', projectId: social.id, status: 'todo', priority: 'low', who: [tarek, lina] },
    { title: 'Monthly report', projectId: social.id, status: 'in_progress', priority: 'medium', who: [] },
    { title: 'Pitch deck draft', projectId: pitch.id, status: 'in_progress', priority: 'high', who: [nour] },
    { title: 'Financial projections', projectId: pitch.id, status: 'todo', priority: 'high', who: [] },
  ] as const;

  for (const [i, t] of tasks.entries()) {
    await prisma.task.create({
      data: {
        title: t.title,
        projectId: t.projectId,
        status: t.status,
        priority: t.priority,
        dueDate: day(i + 2),
        assignees: { create: t.who.map((u) => ({ userId: u.id })) },
      },
    });
  }

  console.log(`Seeded: 5 users, 3 projects (1 sensitive), ${tasks.length} tasks. Owner: ${owner.email}, admin: ${admin.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
