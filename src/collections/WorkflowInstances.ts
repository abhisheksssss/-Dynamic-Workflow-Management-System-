import type { CollectionConfig } from 'payload'

export const WorkflowInstances: CollectionConfig = {
  slug: 'workflow-instances',
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['collectionName', 'documentId', 'status', 'currentStepOrder', 'updatedAt'],
    group: 'Workflow Engine',
  },
  access: {
    read: () => true, // Viewable by authenticated users (or anyone, up to reqs)
    create: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
    update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
    delete: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
  },
  fields: [
    {
      name: 'workflow',
      type: 'relationship',
      relationTo: 'workflows',
      required: true,
      index: true,
    },
    {
      name: 'collectionName',
      type: 'text',
      required: true,
      index: true,
    },
    {
      name: 'documentId',
      type: 'text',
      required: true,
      index: true,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'In Progress', value: 'in-progress' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
    },
    {
      name: 'currentStepOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: '0-based index of the currently active step in the workflow array.',
      },
    },
    {
      name: 'stepStartedAt',
      type: 'date',
    },
    {
      name: 'startedAt',
      type: 'date',
    },
    {
      name: 'completedAt',
      type: 'date',
    },
  ],
  timestamps: true,
}
