import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { BlogPosts } from './collections/BlogPosts'
import { Contracts } from './collections/Contracts'
import { Workflows } from './collections/Workflows'
import { WorkflowInstances } from './collections/WorkflowInstances'
import { WorkflowLogs } from './collections/WorkflowLogs'

import { workflowEnginePlugin } from './plugins/workflowEngine'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: '– Workflow Engine',
    },
  },
  collections: [
    Users, 
    Media, 
    BlogPosts, 
    Contracts, 
    Workflows, 
    WorkflowInstances, 
    WorkflowLogs
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  plugins: [
    workflowEnginePlugin({
      collections: ['blog-posts', 'contracts'],
    })
  ],
})
