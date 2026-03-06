/**
 * Seed Script – populates Blog Posts and Contracts with realistic sample data
 *
 * Run with:
 *   npx tsx --tsconfig tsconfig.json src/seed.ts
 *
 * Prerequisites:
 *  - DATABASE_URL and PAYLOAD_SECRET must be set in .env
 *  - At least one admin user must exist (the script will create one if not)
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from './payload.config'

// -------------------------------------------------------------------------
// Helpers
// -------------------------------------------------------------------------
function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// -------------------------------------------------------------------------
// Seed data
// -------------------------------------------------------------------------
const blogPostsData = [
  {
    title: 'Getting Started with Payload CMS',
    excerpt: 'A beginner-friendly guide to setting up Payload CMS with Next.js and PostgreSQL.',
    tags: ['payload', 'cms', 'nextjs'],
    status: 'published',
    wordCount: 1200,
    publishedAt: new Date('2025-01-15').toISOString(),
  },
  {
    title: 'Understanding TypeScript Generics in Depth',
    excerpt:
      'Generics can feel intimidating at first. This post breaks them down with real examples.',
    tags: ['typescript', 'programming', 'tutorial'],
    status: 'published',
    wordCount: 2400,
    publishedAt: new Date('2025-02-03').toISOString(),
  },
  {
    title: 'Building Scalable API Design Patterns',
    excerpt:
      'REST vs GraphQL vs tRPC — which should you choose for your next project?',
    tags: ['api', 'architecture', 'backend'],
    status: 'under-review',
    wordCount: 1800,
  },
  {
    title: 'PostgreSQL Performance Tuning Tips',
    excerpt:
      'Indexing strategies, query planning, and connection pooling best practices.',
    tags: ['postgresql', 'database', 'performance'],
    status: 'draft',
    wordCount: 3100,
  },
  {
    title: 'The Complete Guide to Access Control in Payload CMS',
    excerpt:
      'How to implement role-based access control, field-level permissions, and custom access functions.',
    tags: ['payload', 'security', 'rbac'],
    status: 'approved',
    wordCount: 2600,
    publishedAt: new Date('2025-03-01').toISOString(),
  },
  {
    title: 'React Server Components vs Client Components',
    excerpt:
      'When to use which — and how Next.js App Router changes the game.',
    tags: ['react', 'nextjs', 'performance'],
    status: 'draft',
    wordCount: 1500,
  },
  {
    title: 'Designing Audit Trails for Compliance Systems',
    excerpt: 'Immutable logs, event sourcing, and regulatory compliance patterns.',
    tags: ['compliance', 'audit', 'architecture'],
    status: 'published',
    wordCount: 2100,
    publishedAt: new Date('2025-01-28').toISOString(),
  },
]

const counterparties = [
  'Acme Corporation',
  'GlobalTech Solutions',
  'Nexus Partners LLC',
  'Pinnacle Consulting',
  'Vertex Systems Inc.',
  'Horizon Digital Group',
  'BlueRidge Ventures',
  'Apex Legal Services',
]

const contractsData = [
  {
    title: 'Annual Software Maintenance Agreement – Acme Corp',
    counterparty: 'Acme Corporation',
    description:
      'Covers ongoing support, bug fixes, and minor feature enhancements for the internal ERP platform.',
    amount: 48000,
    currency: 'USD',
    contractType: 'service-agreement',
    status: 'signed',
    startDate: new Date('2025-01-01').toISOString(),
    expiresAt: new Date('2025-12-31').toISOString(),
    tags: ['saas', 'maintenance', 'erp'],
  },
  {
    title: 'NDA – GlobalTech Solutions Partnership',
    counterparty: 'GlobalTech Solutions',
    description: 'Mutual non-disclosure agreement prior to product integration discussions.',
    amount: 0,
    currency: 'USD',
    contractType: 'nda',
    status: 'approved',
    startDate: new Date('2025-02-15').toISOString(),
    expiresAt: new Date('2027-02-15').toISOString(),
    tags: ['nda', 'partnership'],
  },
  {
    title: 'Senior Engineer Employment Contract – J. Smith',
    counterparty: 'Jane Smith',
    description:
      'Full-time employment agreement for Senior Software Engineer position starting Q2 2025.',
    amount: 120000,
    currency: 'USD',
    contractType: 'employment',
    status: 'pending-review',
    startDate: new Date('2025-04-01').toISOString(),
    expiresAt: new Date('2026-03-31').toISOString(),
    tags: ['employment', 'engineering', 'hr'],
  },
  {
    title: 'Cloud Infrastructure Vendor Agreement – Nexus Partners',
    counterparty: 'Nexus Partners LLC',
    description:
      'Provision of managed cloud services including storage, compute, and CDN for production workloads.',
    amount: 250000,
    currency: 'USD',
    contractType: 'vendor',
    status: 'under-legal',
    startDate: new Date('2025-03-01').toISOString(),
    expiresAt: new Date('2028-02-28').toISOString(),
    tags: ['cloud', 'infrastructure', 'vendor'],
  },
  {
    title: 'Strategic Partnership Agreement – Pinnacle Consulting',
    counterparty: 'Pinnacle Consulting',
    description: 'Revenue-sharing arrangement for co-marketed enterprise solutions.',
    amount: 85000,
    currency: 'USD',
    contractType: 'partnership',
    status: 'draft',
    startDate: new Date('2025-05-01').toISOString(),
    expiresAt: new Date('2026-04-30').toISOString(),
    tags: ['partnership', 'revenue-share'],
  },
  {
    title: 'Open Source Software License – Vertex Systems',
    counterparty: 'Vertex Systems Inc.',
    description:
      'Commercial license for proprietary node.js modules integrated into the authentication pipeline.',
    amount: 12500,
    currency: 'USD',
    contractType: 'software-license',
    status: 'approved',
    startDate: new Date('2025-01-10').toISOString(),
    expiresAt: new Date('2026-01-09').toISOString(),
    tags: ['software', 'license', 'auth'],
  },
  {
    title: 'Marketing Content Services Agreement – Horizon Digital',
    counterparty: 'Horizon Digital Group',
    description:
      'Monthly retainer for SEO, content writing, and social media management services.',
    amount: 36000,
    currency: 'USD',
    contractType: 'service-agreement',
    status: 'signed',
    startDate: new Date('2025-01-01').toISOString(),
    expiresAt: new Date('2025-12-31').toISOString(),
    tags: ['marketing', 'content', 'retainer'],
  },
  {
    title: 'Legal Retainer – Apex Legal Services',
    counterparty: 'Apex Legal Services',
    description: 'Standing legal counsel for contract review, IP protection, and compliance auditing.',
    amount: 60000,
    currency: 'USD',
    contractType: 'service-agreement',
    status: 'rejected',
    startDate: new Date('2025-02-01').toISOString(),
    expiresAt: new Date('2026-01-31').toISOString(),
    tags: ['legal', 'compliance', 'ip'],
  },
]

// -------------------------------------------------------------------------
// Main seed function
// -------------------------------------------------------------------------
async function seed() {
  console.log('🌱 Starting seed...\n')

  const payload = await getPayload({ config })

  // ── 1. Ensure admin user exists ──────────────────────────────────────────
  console.log('👤 Checking for existing admin user...')
  let adminUser: { id: number }

  const existingAdmins = await payload.find({
    collection: 'users',
    where: { email: { equals: 'admin@workflow.dev' } },
    limit: 1,
  })

  if (existingAdmins.docs.length > 0) {
    adminUser = existingAdmins.docs[0]
    console.log(`   ✓ Admin user already exists (id=${adminUser.id})\n`)
  } else {
    adminUser = await payload.create({
      collection: 'users',
      data: {
        name: 'Admin User',
        email: 'admin@workflow.dev',
        password: 'Admin@123',
        roles: ['admin'],
      },
    })
    console.log(`   ✓ Admin user created (id=${adminUser.id})\n`)
  }

  // ── 2. Seed additional users ─────────────────────────────────────────────
  console.log('👥 Seeding users...')
  const usersToCreate = [
    { name: 'Bob Editor', email: 'editor@workflow.dev', password: 'Editor@123', roles: ['editor'] as ['editor'] },
    { name: 'Carol Reviewer', email: 'reviewer@workflow.dev', password: 'Review@123', roles: ['reviewer'] as ['reviewer'] },
  ]

  const createdUsers: { id: number }[] = [adminUser]

  for (const u of usersToCreate) {
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: u.email } },
      limit: 1,
    })
    if (existing.docs.length > 0) {
      createdUsers.push(existing.docs[0])
      console.log(`   ✓ User "${u.email}" already exists`)
    } else {
      const created = await payload.create({ collection: 'users', data: u })
      createdUsers.push(created)
      console.log(`   ✓ Created user "${u.email}"`)
    }
  }

  // ── 3. Seed Blog Posts ───────────────────────────────────────────────────
  console.log('\n📝 Seeding blog posts...')
  const existingPosts = await payload.find({ collection: 'blog-posts', limit: 1 })

  if (existingPosts.docs.length > 0) {
    console.log('   ℹ  Blog posts already seeded – skipping.\n')
  } else {
    for (const post of blogPostsData) {
      const author = randomItem(createdUsers)
      try {
        await (payload.create as any)({
          collection: 'blog-posts',
          data: {
            ...post,
            slug: slugify(post.title),
            author: author.id as number,
            // Wrap plain text in a minimal Lexical JSON structure
            body: {
              root: {
                type: 'root',
                format: '',
                indent: 0,
                version: 1,
                children: [
                  {
                    type: 'paragraph',
                    format: '',
                    indent: 0,
                    version: 1,
                    children: [
                      {
                        type: 'text',
                        format: 0,
                        style: '',
                        mode: 'normal',
                        text: post.excerpt,
                        version: 1,
                        detail: 0,
                      },
                    ],
                  },
                ],
                direction: 'ltr',
              },
            } as any,
          },
        })
        console.log(`   ✓ "${post.title}"`)
      } catch (err) {
        console.error(`   ✗ Failed to create "${post.title}":`, (err as Error).message)
      }
    }
  }

  // ── 4. Seed Contracts ────────────────────────────────────────────────────
  console.log('\n📄 Seeding contracts...')
  const existingContracts = await payload.find({ collection: 'contracts', limit: 1 })

  if (existingContracts.docs.length > 0) {
    console.log('   ℹ  Contracts already seeded – skipping.\n')
  } else {
    for (const contract of contractsData) {
      const submittedBy = randomItem(createdUsers)
      const reviewer = randomItem(createdUsers.filter((u) => u.id !== submittedBy.id) as typeof createdUsers)
      const year = new Date().getFullYear()
      const rand = randomInt(1000, 9999)

      try {
        await (payload.create as any)({
          collection: 'contracts',
          data: {
            ...contract,
            contractNumber: `CTR-${year}-${rand}`,
            submittedBy: submittedBy.id as number,
            assignedReviewer: reviewer.id as number,
            content: {
              root: {
                type: 'root',
                format: '',
                indent: 0,
                version: 1,
                children: [
                  {
                    type: 'paragraph',
                    format: '',
                    indent: 0,
                    version: 1,
                    children: [
                      {
                        type: 'text',
                        format: 0,
                        style: '',
                        mode: 'normal',
                        text: contract.description || contract.title,
                        version: 1,
                        detail: 0,
                      },
                    ],
                  },
                ],
                direction: 'ltr',
              },
            } as any,
          },
        })
        console.log(`   ✓ "${contract.title}"`)
      } catch (err) {
        console.error(`   ✗ Failed to create "${contract.title}":`, (err as Error).message)
      }
    }
  }

  console.log('\n✅ Seed complete!\n')
  console.log('─────────────────────────────────────────────────')
  console.log('  Admin login:    admin@workflow.dev / Admin@123')
  console.log('  Editor login:   editor@workflow.dev / Editor@123')
  console.log('  Reviewer login: reviewer@workflow.dev / Review@123')
  console.log('─────────────────────────────────────────────────\n')

  process.exit(0)
}

seed().catch((err) => {
  console.error('💥 Seed failed:', err)
  process.exit(1)
})
