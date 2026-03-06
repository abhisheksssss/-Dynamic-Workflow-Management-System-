import type { Payload } from 'payload'

/**
 * Simulates sending an email notification.
 * In a real app, this would use nodemailer, Resend, Sendgrid, etc.
 */
export async function sendNotification(
  payload: Payload,
  userOrId: string | number | Record<string, any>,
  subject: string,
  message: string,
) {
  try {
    let email = ''
    
    // Fetch user if only ID is provided
    if (typeof userOrId === 'string' || typeof userOrId === 'number') {
      const user = await payload.findByID({
        collection: 'users',
        id: userOrId,
        depth: 0,
      })
      email = user.email as string
    } else {
      email = userOrId.email as string
    }

    if (!email) return

    // Simulate sending email
    console.log('\n======================================')
    console.log('✉️ EMAIL NOTIFICATION')
    console.log(`To:      ${email}`)
    console.log(`Subject: ${subject}`)
    console.log(`Message: ${message}`)
    console.log('======================================\n')
  } catch (err) {
    console.error(`[WorkflowEngine] Failed to send notification:`, err)
  }
}
