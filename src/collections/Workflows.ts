import type { CollectionConfig } from 'payload'

export const Workflows: CollectionConfig = {
  slug: 'workflows',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'attachedCollections', 'updatedAt'],
    group: 'Workflow Engine',
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
    update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
    delete: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Workflow Name',
    },
    {
      name: 'attachedCollections',
      type: 'select',
      hasMany: true,
      required: true,
      options: [
        { label: 'Blog Posts', value: 'blog-posts' },
        { label: 'Contracts', value: 'contracts' },
      ],
      admin: {
        description: 'Collections that this workflow will automatically trigger for.',
      },
    },
    {
      name: 'steps',
      type: 'array',
      required: true,
      minRows: 1,
      admin: {
        description: 'Define the steps for this workflow. Steps execute in order unless branching is used.',
        initCollapsed: false,
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          label: 'Step Name (e.g. Initial Assessment)',
        },
        {
          name: 'type',
          type: 'select',
          required: true,
          defaultValue: 'approval',
          options: [
            { label: 'Approval (Approve/Reject)', value: 'approval' },
            { label: 'Review (Approve/Reject/Comment)', value: 'review' },
            { label: 'Sign-Off (Approve only)', value: 'sign-off' },
            { label: 'Comment Only', value: 'comment-only' },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'assignedRole',
              type: 'select',
              options: [
                { label: 'Admin', value: 'admin' },
                { label: 'Editor', value: 'editor' },
                { label: 'Reviewer', value: 'reviewer' },
                { label: 'User', value: 'user' },
              ],
              admin: {
                width: '50%',
                description: 'Assign to any user with this role.',
              },
            },
            {
              name: 'assignedUser',
              type: 'relationship',
              relationTo: 'users',
              admin: {
                width: '50%',
                description: 'Or assign to a specific user (overrides role).',
              },
            },
          ],
        },
        {
          name: 'condition',
          type: 'text',
          admin: {
            description: 'Optional JS condition. e.g. "data.amount > 10000". If false, this step is skipped.',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'onApproveGoTo',
              type: 'number',
              admin: {
                width: '50%',
                description: 'Branching (Bonus): Step index (0-based) to jump to on Approve. Leave blank for next step.',
              },
            },
            {
              name: 'onRejectGoTo',
              type: 'number',
              admin: {
                width: '50%',
                description: 'Branching (Bonus): Step index (0-based) to jump to on Reject. Leave blank to halt workflow.',
              },
            },
          ],
        },
        {
          name: 'slaHours',
          type: 'number',
          admin: {
            description: 'Bonus: SLA in hours. If exceeded, step is considered escalated.',
          },
        },
      ],
    },
  ],
  timestamps: true,
}
