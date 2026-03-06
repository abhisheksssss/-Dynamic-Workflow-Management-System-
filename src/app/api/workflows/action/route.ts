import { getPayload } from 'payload'
import config from '@/payload.config'
import { processNextStep } from '@/plugins/workflowEngine/engine'

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config })
    
    // Auth check: Is there a signed-in user taking this action?
    const { user } = await payload.auth({ headers: req.headers })
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { instanceId, action, comment } = body

    if (!instanceId || !action) {
      return Response.json({ error: 'Missing instanceId or action' }, { status: 400 })
    }

    // 1. Fetch the active workflow instance
    const instance = await payload.findByID({
      collection: 'workflow-instances',
      id: instanceId,
      depth: 1, // Get workflow details
    })

    if (!instance || instance.status === 'approved' || instance.status === 'rejected') {
      return Response.json({ error: 'Workflow instance is not active' }, { status: 400 })
    }

    const workflow = instance.workflow as any
    const steps = workflow.steps || []
    const stepOrder = instance.currentStepOrder ?? 0
    const currentStep = steps[stepOrder]

    if (!currentStep) {
      return Response.json({ error: 'No active steps left' }, { status: 400 })
    }

    // 2. Auth Check: Does the user have permission for THIS step?
    const userRoleIds = (user as any).roles || []
    const hasRole = currentStep.assignedRole ? userRoleIds.includes(currentStep.assignedRole) : false
    const isUser = currentStep.assignedUser 
      ? (typeof currentStep.assignedUser === 'object' ? currentStep.assignedUser.id === user.id : currentStep.assignedUser === user.id)
      : false

    if (!hasRole && !isUser && !userRoleIds.includes('admin')) {
      return Response.json({ error: 'You do not have permission to perform this action.' }, { status: 403 })
    }

    // 3. Prevent invalid action combinations based on step type
    if (currentStep.type === 'sign-off' && action !== 'approved') {
      return Response.json({ error: 'Only Approve is allowed for sign-off steps' }, { status: 400 })
    }
    if (currentStep.type === 'comment-only' && action !== 'commented') {
      return Response.json({ error: 'Only comments are allowed for comment-only steps' }, { status: 400 })
    }

    // 4. Log the action immutably
    await payload.create({
      collection: 'workflow-logs',
      data: {
        workflowInstance: instance.id,
        workflow: workflow.id,
        collectionName: instance.collectionName,
        documentId: instance.documentId,
        stepOrder: stepOrder,
        stepName: currentStep.name,
        action,
        comment,
        user: user.id,
      },
      overrideAccess: true, 
    })

    // 5. Outcome processing (Branching or advancing)
    if (action === 'rejected') {
      if (typeof currentStep.onRejectGoTo === 'number') {
        const nextOrder = currentStep.onRejectGoTo
        const updated = await payload.update({
          collection: 'workflow-instances',
          id: instance.id,
          data: {
            currentStepOrder: nextOrder,
            stepStartedAt: new Date().toISOString(),
          },
        })
        const doc = await payload.findByID({ collection: instance.collectionName as any, id: instance.documentId })
        await processNextStep(updated, workflow, doc, payload, { payload, user } as any)
      } else {
        // Halts workflow entirely
        await payload.update({
          collection: 'workflow-instances',
          id: instance.id,
          data: { 
            status: 'rejected',
            completedAt: new Date().toISOString(),
          },
        })
      }
    } else if (action === 'approved') {
      if (typeof currentStep.onApproveGoTo === 'number') {
        const nextOrder = currentStep.onApproveGoTo
        const updated = await payload.update({
          collection: 'workflow-instances',
          id: instance.id,
          data: {
            currentStepOrder: nextOrder,
            stepStartedAt: new Date().toISOString(),
          },
        })
        const doc = await payload.findByID({ collection: instance.collectionName as any, id: instance.documentId })
        await processNextStep(updated, workflow, doc, payload, { payload, user } as any)
      } else {
        // Normal progression
        const nextOrder = stepOrder + 1
        const updated = await payload.update({
          collection: 'workflow-instances',
          id: instance.id,
          data: {
            currentStepOrder: nextOrder,
            stepStartedAt: new Date().toISOString(),
          },
        })
        const doc = await payload.findByID({ collection: instance.collectionName as any, id: instance.documentId })
        // Let processNextStep naturally cascade through conditions of upcoming steps or complete it
        await processNextStep(updated, workflow, doc, payload, { payload, user } as any)
      }
    } else if (action === 'commented') {
      // Just logged, doesn't auto advance unless it's a condition step, but since it requires manual completion we just let it sit, or maybe comment doesn't advance it at all.
      // E.g., reviewer wants to comment without approving/rejecting yet.
    }

    return Response.json({ success: true, message: `Successfully ${action}` })
  } catch (err: any) {
    console.error('Workflow Action API Error:', err)
    return Response.json({ error: err.message }, { status: 500 })
  }
}
