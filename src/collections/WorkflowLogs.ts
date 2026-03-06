import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'

export const WorkflowLogs: CollectionConfig = {
  slug: 'workflow-logs',
  admin: {
    useAsTitle: 'action',
    defaultColumns: ['action', 'stepName', 'user', 'createdAt'],
    group: 'Workflow Engine',
  },
  access: {
    read: () => true,
    create: () => false, // Handled internally by hooks/plugin, not by API defaults
    update: () => false, // IMMUTABLE
    delete: () => false, // IMMUTABLE
  },
  hooks: {
    beforeChange: [
      ({ operation }) => {
        if (operation === 'update') {
          throw new APIError('Workflow logs are immutable and cannot be updated.', 403)
        }
      },
    ],
  },
  fields: [
    {
      name: 'workflowInstance',
      type: 'relationship',
      relationTo: 'workflow-instances',
      required: true,
      index: true,
    },
    {
      name: 'workflow',
      type: 'relationship',
      relationTo: 'workflows',
      required: true,
    },
    {
      name: 'collectionName',
      type: 'text',
      required: true,
    },
    {
      name: 'documentId',
      type: 'text',
      required: true,
    },
    {
      name: 'stepOrder',
      type: 'number',
      required: true,
    },
    {
      name: 'stepName',
      type: 'text',
      required: true,
    },
    {
      name: 'action',
      type: 'select',
      required: true,
      options: [
        { label: 'Triggered', value: 'triggered' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Commented', value: 'commented' },
        { label: 'Escalated', value: 'escalated' }, // SLA failure
        { label: 'Skipped', value: 'skipped' }, // Condition failed
      ],
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        description: 'User who performed the action.',
      },
    },
    {
      name: 'comment',
      type: 'textarea',
    },
  ],
  timestamps: true, // provides createdAt (immutable timestamp)
}
