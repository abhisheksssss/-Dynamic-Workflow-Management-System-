import { getPayload } from 'payload'
import config from '@/payload.config'

export async function GET(req: Request, { params }: { params: Promise<{ docId: string }> }) {
  try {
    const { docId } = await params
    const { searchParams } = new URL(req.url)
    const collection = searchParams.get('collection')

    if (!collection) {
      return Response.json({ error: 'Missing query parameter ?collection=' }, { status: 400 })
    }

    const payload = await getPayload({ config })

    const instances = await payload.find({
      collection: 'workflow-instances',
      where: {
        and: [
          { documentId: { equals: docId } },
          { collectionName: { equals: collection } },
        ]
      },
      depth: 1,
    })

    return Response.json({
      success: true,
      documentId: docId,
      collection,
      instances: instances.docs,
    })
  } catch (err: any) {
    console.error('Workflow Status API Error:', err)
    return Response.json({ error: err.message }, { status: 500 })
  }
}
