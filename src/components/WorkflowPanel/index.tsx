import React from 'react'
import type { Payload } from 'payload'
import { WorkflowActions } from '../WorkflowActions'

export async function WorkflowPanel({
  payload,
  id,
  collectionSlug,
}: {
  payload: Payload
  id: string
  collectionSlug: string
}) {
  if (!id) return null // Hide if creating a new document

  // Fetch active workflow instance for this document
  const instanceResult = await payload.find({
    collection: 'workflow-instances',
    where: {
      and: [
        { documentId: { equals: id } },
        { collectionName: { equals: collectionSlug } },
      ],
    },
    limit: 1,
    depth: 2,
  })

  const instance = instanceResult.docs[0] as any

  if (!instance) {
    return (
      <div className="workflow-panel-container">
        <h3>Workflow Status</h3>
        <p>No active workflow for this document.</p>
      </div>
    )
  }

  const workflow = typeof instance.workflow === 'object' ? instance.workflow : null
  
  // Fetch logs
  const logsResult = await payload.find({
    collection: 'workflow-logs',
    where: {
      workflowInstance: { equals: instance.id },
    },
    sort: '-createdAt', // newest first
    limit: 50,
    depth: 1,
  })

  const logs = logsResult.docs as any[]
  
  const currentStep = workflow?.steps?.[instance.currentStepOrder]

  return (
    <div className="workflow-panel-container">
      <h3>Workflow: {workflow?.name || 'Unknown'}</h3>
      <div className={`workflow-status-badge status-${instance.status}`}>
        Status: {instance.status}
      </div>

      {instance.status === 'in-progress' && currentStep && (
        <div className="workflow-step-info">
          <p><strong>Current Step:</strong> {currentStep.name}</p>
          <p><strong>Type:</strong> {currentStep.type}</p>
          <p>
            <strong>Assigned To:</strong>{' '}
            {currentStep.assignedUser 
              ? (currentStep.assignedUser as any).email 
              : `Role: ${currentStep.assignedRole}`}
          </p>

          <WorkflowActions
            instanceId={instance.id}
            allowedRole={currentStep.assignedRole}
            allowedUserId={
              currentStep.assignedUser
                ? typeof currentStep.assignedUser === 'object'
                  ? currentStep.assignedUser.id
                  : currentStep.assignedUser
                : null
            }
          />
        </div>
      )}

      <h4>Audit Trail</h4>
      {logs.length > 0 ? (
        <table className="workflow-logs-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>User</th>
              <th>Action</th>
              <th>Step</th>
              <th>Comment</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td>{new Date(log.createdAt).toLocaleString()}</td>
                <td>{log.user && typeof log.user === 'object' ? log.user.email : 'System'}</td>
                <td>{log.action}</td>
                <td>{log.stepName}</td>
                <td>{log.comment || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No logs available.</p>
      )}
    </div>
  )
}
