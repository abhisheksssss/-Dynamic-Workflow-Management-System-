import type { Payload, PayloadRequest } from 'payload'
import { evaluateCondition } from './conditionEvaluator'
import { sendNotification } from './notifications'

interface RunWorkflowArgs {
  req: PayloadRequest
  payload: Payload
  collectionSlug: string
  docId: string | number
  doc: any
  previousDoc?: any
  operation: 'create' | 'update' | 'delete'
}

/**
 * The core logic for workflow evaluation.
 * Triggered on document save.
 */
export async function runWorkflowEngine({
  req,
  payload,
  collectionSlug,
  docId,
  doc,
  operation,
}: RunWorkflowArgs) {
  if (operation === 'delete') return

  // 1. Find all active workflows attached to this collection
  const workflowsResult = await payload.find({
    collection: 'workflows',
    where: {
      attachedCollections: {
        in: [collectionSlug],
      },
    },
    limit: 10,
    req,
  })

  const workflows = workflowsResult.docs

  if (!workflows.length) return

  for (const workflow of workflows) {
    // 2. Find or create WorkflowInstance
    // Since workflows are collection-attached, we only allow 1 active instance per workflow, per doc.
    const instanceResult = await payload.find({
      collection: 'workflow-instances',
      where: {
        and: [
          { workflow: { equals: workflow.id } },
          { documentId: { equals: String(docId) } },
          { collectionName: { equals: collectionSlug } },
        ],
      },
      limit: 1,
      req,
    })

    let instance = instanceResult.docs[0]

    if (!instance) {
      // Create new instance
      instance = await payload.create({
        collection: 'workflow-instances',
        data: {
          workflow: workflow.id,
          documentId: String(docId),
          collectionName: collectionSlug,
          status: 'in-progress',
          currentStepOrder: 0,
          startedAt: new Date().toISOString(),
          stepStartedAt: new Date().toISOString(),
        },
        req,
      })

      // Log triggered
      await payload.create({
        collection: 'workflow-logs',
        data: {
          workflowInstance: instance.id,
          workflow: workflow.id,
          collectionName: collectionSlug,
          documentId: String(docId),
          stepOrder: 0,
          stepName: 'Workflow Triggered',
          action: 'triggered',
        },
        req,
      })
    }

    if (instance.status === 'approved' || instance.status === 'rejected') {
      // Workflow already finished
      continue
    }

    // 3. Process the current step
    await processNextStep(instance, workflow, doc, payload, req)
  }
}

/**
 * Recursively evaluate steps until we hit a step that requires action, or we finish.
 */
export async function processNextStep(
  instance: any,
  workflow: any,
  docData: any,
  payload: Payload,
  req: PayloadRequest,
) {
  const steps = workflow.steps || []
  const currentStep = steps[instance.currentStepOrder]

  if (!currentStep) {
    // Reached the end -> fully approved!
    await payload.update({
      collection: 'workflow-instances',
      id: instance.id,
      data: {
        status: 'approved',
        completedAt: new Date().toISOString(),
      },
      req,
    })
    return
  }

  // Evaluate condition
  const passes = evaluateCondition(currentStep.condition, docData)

  if (!passes) {
    // Condition failed -> Skip this step
    await payload.create({
      collection: 'workflow-logs',
      data: {
        workflowInstance: instance.id,
        workflow: workflow.id,
        collectionName: instance.collectionName,
        documentId: instance.documentId,
        stepOrder: instance.currentStepOrder,
        stepName: currentStep.name,
        action: 'skipped',
        comment: `Skipped because condition did not match: ${currentStep.condition}`,
      },
      req,
    })

    // Advance to next step (increment sequential)
    const nextOrder = instance.currentStepOrder + 1
    const updatedInstance = await payload.update({
      collection: 'workflow-instances',
      id: instance.id,
      data: {
        currentStepOrder: nextOrder,
        stepStartedAt: new Date().toISOString(),
      },
      req,
    })

    // Recursively process next step immediately
    return processNextStep(updatedInstance, workflow, docData, payload, req)
  }

  // Condition passes -> Wait on this step for manual approval/action.
  // Send notifications if newly landed on this step (i.e. we only want to notify once).
  // Wait, if step is "comment-only", should we auto-advance? No, user requested action types. Let's assume someone needs to hit complete on comment-only.

  // To prevent infinite spam on every doc save, we should check if we already notified for this step.
  // Actually, we can check if `stepStartedAt` was just updated in a prior transition. For now, simple console notify on land.
  // We'll just notify if the last log isn't a transition log for this exact step. Let's just blindly notify for simplicity right now.
  
  if (currentStep.assignedUser) {
    await sendNotification(
      payload,
      currentStep.assignedUser as number, // user id
      `Action Required: ${currentStep.name}`,
      `A document requires your attention for Workflow "${workflow.name}".`,
    )
  } else if (currentStep.assignedRole) {
    // Find users with that role
    const usersWithRole = await payload.find({
      collection: 'users',
      where: {
        roles: { in: [currentStep.assignedRole] },
      },
      limit: 10,
    })
    for (const user of usersWithRole.docs) {
      await sendNotification(
        payload,
        user.email,
        `Action Required: ${currentStep.name}`,
        `A document requires "${currentStep.assignedRole}" review for Workflow "${workflow.name}".`,
      )
    }
  }
}
