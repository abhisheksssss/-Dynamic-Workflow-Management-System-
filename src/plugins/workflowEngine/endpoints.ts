import type { Endpoint } from 'payload'
import { runWorkflowEngine } from './engine'

export const workflowEndpoints: Endpoint[] = [
  {
    path: '/workflows/trigger',
    method: 'post',
    handler: async (req) => {
      const { docId, collectionSlug } = await (req as any).json()

      if (!docId || !collectionSlug) {
        return Response.json(
          { error: 'docId and collectionSlug are required' },
          { status: 400 },
        )
      }

      // Fetch the document to ensure it exists
      try {
        const doc = await req.payload.findByID({
          collection: collectionSlug as any,
          id: docId,
          req,
          depth: 0,
        })

        if (!doc) {
          return Response.json({ error: 'Document not found' }, { status: 404 })
        }

        // Trigger workflow
        await runWorkflowEngine({
          req,
          payload: req.payload,
          collectionSlug,
          docId,
          doc,
          operation: 'update', // Treat as an update for condition evaluation
        })

        return Response.json({ success: true, message: 'Workflow triggered successfully' })
      } catch (error) {
        return Response.json({ error: 'Failed to trigger workflow', details: error }, { status: 500 })
      }
    },
  },
  {
    path: '/workflows/status/:docId',
    method: 'get',
    handler: async (req) => {
      const { docId } = req.routeParams as { docId: string }
      
      const searchParams = req.query
      const collectionSlug = searchParams?.collectionSlug as string

      if (!docId) {
        return Response.json({ error: 'docId route parameter is required' }, { status: 400 })
      }

      try {
        const query: any = {
          documentId: { equals: String(docId) },
        }

        if (collectionSlug) {
          query.collectionName = { equals: collectionSlug }
        }

        const instances = await req.payload.find({
          collection: 'workflow-instances',
          where: query,
          depth: 1, // To populate workflow info
          req,
        })

        if (!instances.docs.length) {
          return Response.json({ status: 'No active workflows found for this document' })
        }

        return Response.json({ 
          success: true, 
          instances: instances.docs.map(instance => {
            const workflow = (instance.workflow as any)
            return {
              instanceId: instance.id,
              workflowName: workflow?.name,
              status: instance.status,
              currentStepOrder: instance.currentStepOrder,
              collectionName: instance.collectionName,
              startedAt: instance.startedAt,
              completedAt: instance.completedAt,
              // Attempt to get the current step details if available
              currentStep: typeof instance.currentStepOrder === 'number' ? workflow?.steps?.[instance.currentStepOrder] : null
            }
          })
        })
      } catch (error) {
        return Response.json({ error: 'Failed to retrieve workflow status', details: error }, { status: 500 })
      }
    },
  },
]
