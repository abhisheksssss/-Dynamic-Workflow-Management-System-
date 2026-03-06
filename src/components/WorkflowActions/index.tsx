'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@payloadcms/ui'
import './styles.scss'

export function WorkflowActions({
  instanceId,
  allowedRole,
  allowedUserId,
}: {
  instanceId: number | string
  allowedRole?: string
  allowedUserId?: number | string
}) {
  const { user } = useAuth()
  const router = useRouter()
  const [comment, setComment] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  if (!user) return null

  // Check if current user is allowed
  const roles = (user as any).roles as string[] || []
  const hasRole = allowedRole ? roles.includes(allowedRole) : false
  const isUser = allowedUserId ? user.id === allowedUserId : false

  // If they are not allowed and they are not an admin, don't show actions
  if (!hasRole && !isUser && !roles.includes('admin')) {
    return <p className="workflow-actions-notice">You do not have permission to act on this step.</p>
  }

  const handleAction = async (action: 'approved' | 'rejected' | 'commented') => {
    setIsLoading(true)
    setError('')
    try {
      const res = await fetch('/api/workflows/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instanceId,
          action,
          comment,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to process action')
      }

      setComment('')
      router.refresh() // Refresh the page to show updated server components
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="workflow-actions-container">
      <textarea
        placeholder="Add a comment (optional)..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        disabled={isLoading}
      />
      {error && <div className="workflow-error">{error}</div>}
      <div className="workflow-buttons">
        <button
          className="btn btn-approve"
          onClick={() => handleAction('approved')}
          disabled={isLoading}
        >
          Approve
        </button>
        <button
          className="btn btn-reject"
          onClick={() => handleAction('rejected')}
          disabled={isLoading}
        >
          Reject
        </button>
        <button
          className="btn btn-comment"
          onClick={() => handleAction('commented')}
          disabled={isLoading || !comment.trim()}
        >
          Comment Only
        </button>
      </div>
    </div>
  )
}
