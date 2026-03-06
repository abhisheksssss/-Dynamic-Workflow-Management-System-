import { getPayload } from 'payload'
import config from '@/payload.config'
import { runWorkflowEngine } from '@/plugins/workflowEngine/engine'

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config })
    const body = await req.json()
    const { collection, documentId, workflowId } = body

    if (!collection || !documentId || !workflowId) {
      return Response.json({ error: 'Missing required fields: collection, documentId, workflowId' }, { status: 400 })
    }

    // 1. Validate doc
    const doc = await payload.findByID({
      collection: collection as any,
      id: documentId,
    })

    if (!doc) {
      return Response.json({ error: 'Document not found' }, { status: 404 })
    }

    // 2. Validate workflow
    const workflow = await payload.findByID({
      collection: 'workflows',
      id: workflowId,
    })

    if (!workflow) {
      return Response.json({ error: 'Workflow not found' }, { status: 404 })
    }

    // We can just call runWorkflowEngine directly, but because it expects operation context, we can just simulate an update.
    await runWorkflowEngine({
      req: { payload } as any,
      payload,
      collectionSlug: collection,
      docId: documentId,
      doc,
      operation: 'update',
    })

    return Response.json({ success: true, message: 'Workflow triggered successfully on document.' })
  } catch (err: any) {
    console.error('Workflow Trigger API Error:', err)
    return Response.json({ error: err.message }, { status: 500 })
  }
}
