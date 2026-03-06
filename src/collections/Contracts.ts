import type { CollectionConfig } from 'payload'

export const Contracts: CollectionConfig = {
  slug: 'contracts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'counterparty', 'amount', 'status', 'expiresAt', 'createdAt'],
    group: 'Legal',
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => {
      if (!user) return false
      const roles = (user as any).roles as string[] | undefined
      return Array.isArray(roles) && roles.includes('admin')
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Contract Title',
    },
    {
      name: 'contractNumber',
      type: 'text',
      unique: true,
      index: true,
      label: 'Contract Number',
      admin: {
        description: 'Unique reference number (e.g. CTR-2025-001)',
      },
    },
    {
      name: 'counterparty',
      type: 'text',
      required: true,
      label: 'Counterparty Name',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Description / Scope of Work',
    },
    {
      name: 'content',
      type: 'richText',
      label: 'Full Contract Content',
    },
    {
      name: 'amount',
      type: 'number',
      label: 'Contract Value (USD)',
      admin: {
        description: 'Total monetary value of this contract',
        position: 'sidebar',
      },
    },
    {
      name: 'currency',
      type: 'select',
      defaultValue: 'USD',
      options: [
        { label: 'USD ($)', value: 'USD' },
        { label: 'EUR (€)', value: 'EUR' },
        { label: 'GBP (£)', value: 'GBP' },
        { label: 'INR (₹)', value: 'INR' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'contractType',
      type: 'select',
      required: true,
      defaultValue: 'service-agreement',
      options: [
        { label: 'Service Agreement', value: 'service-agreement' },
        { label: 'NDA', value: 'nda' },
        { label: 'Employment Contract', value: 'employment' },
        { label: 'Vendor Agreement', value: 'vendor' },
        { label: 'Partnership Agreement', value: 'partnership' },
        { label: 'Software License', value: 'software-license' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Pending Review', value: 'pending-review' },
        { label: 'Under Legal', value: 'under-legal' },
        { label: 'Approved', value: 'approved' },
        { label: 'Signed', value: 'signed' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Expired', value: 'expired' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'submittedBy',
      type: 'relationship',
      relationTo: 'users',
      label: 'Submitted By',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'assignedReviewer',
      type: 'relationship',
      relationTo: 'users',
      label: 'Assigned Reviewer',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'startDate',
      type: 'date',
      label: 'Contract Start Date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly' },
      },
    },
    {
      name: 'expiresAt',
      type: 'date',
      label: 'Expiry Date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly' },
      },
    },
    {
      name: 'tags',
      type: 'text',
      hasMany: true,
      label: 'Tags',
    },
    {
      name: 'attachments',
      type: 'array',
      label: 'Attachments',
      fields: [
        {
          name: 'file',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'description',
          type: 'text',
        },
      ],
    },
    {
      name: 'workflowPanel',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/WorkflowPanel#WorkflowPanel',
        },
      },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        // Auto-generate contract number
        if (operation === 'create' && !data.contractNumber) {
          const year = new Date().getFullYear()
          const rand = Math.floor(Math.random() * 9000) + 1000
          data.contractNumber = `CTR-${year}-${rand}`
        }
        return data
      },
    ],
  },
  timestamps: true,
}
