import { ENV } from './_core/env';
import { notifyOwner } from './_core/notification';

/**
 * Send email notification to owner when new contact message is received
 */
export async function sendContactNotification(
  visitorName: string,
  visitorEmail: string,
  subject: string,
  message: string
): Promise<boolean> {
  try {
    const result = await notifyOwner({
      title: `Nova Mensagem: ${subject}`,
      content: `
De: ${visitorName} (${visitorEmail})
Assunto: ${subject}

Mensagem:
${message}

---
Responda diretamente para ${visitorEmail}
      `.trim(),
    });

    return result;
  } catch (error) {
    console.error("[Email] Failed to send notification:", error);
    return false;
  }
}

/**
 * Send confirmation email to visitor (optional)
 */
export async function sendContactConfirmation(
  visitorEmail: string,
  visitorName: string
): Promise<void> {
  // This would integrate with an email service like SendGrid, Mailgun, or AWS SES
  // For now, we'll just log it
  console.log(`[Email] Confirmation would be sent to ${visitorEmail}`);
}

/**
 * Send new rating notification to owner
 */
export async function sendRatingNotification(
  musicTitle: string,
  rating: number,
  comment?: string
): Promise<boolean> {
  try {
    const result = await notifyOwner({
      title: `Nova Avaliação: ${musicTitle}`,
      content: `
Música: ${musicTitle}
Avaliação: ${'⭐'.repeat(rating)}
${comment ? `Comentário: ${comment}` : 'Sem comentário'}
      `.trim(),
    });

    return result;
  } catch (error) {
    console.error("[Email] Failed to send rating notification:", error);
    return false;
  }
}
