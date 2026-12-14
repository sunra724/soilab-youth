import { Resend } from 'resend';

export interface NewsletterRecipient {
  email: string;
}

export function contactListTarget() {
  const segmentId = process.env.RESEND_SEGMENT_ID;
  const audienceId = process.env.RESEND_AUDIENCE_ID;

  if (segmentId) {
    return { type: 'segment' as const, id: segmentId };
  }

  if (audienceId) {
    return { type: 'audience' as const, id: audienceId };
  }

  return null;
}

export async function listNewsletterRecipients(resend: Resend) {
  const target = contactListTarget();

  if (!target) {
    return (process.env.NEWSLETTER_TO ?? 'soilabcoop@gmail.com')
      .split(',')
      .map((email) => email.trim())
      .filter(Boolean)
      .map((email): NewsletterRecipient => ({ email }));
  }

  const recipients: NewsletterRecipient[] = [];
  let after: string | undefined;

  do {
    const { data, error } = await resend.contacts.list({
      [target.type === 'segment' ? 'segmentId' : 'audienceId']: target.id,
      limit: 100,
      ...(after ? { after } : {}),
    });

    if (error) {
      throw new Error(`Resend contacts list failed: ${JSON.stringify(error)}`);
    }

    const contacts = data?.data ?? [];
    recipients.push(
      ...contacts
        .filter((contact) => !contact.unsubscribed)
        .map((contact) => ({ email: contact.email }))
    );

    after = data?.has_more && contacts.length > 0 ? contacts[contacts.length - 1].id : undefined;
  } while (after);

  return recipients;
}

export async function subscribeToNewsletter(resend: Resend, email: string) {
  const target = contactListTarget();
  if (!target) {
    throw new Error('뉴스레터 구독자 목록 설정이 아직 완료되지 않았습니다.');
  }

  const audience = target.type === 'audience' ? { audienceId: target.id } : {};
  const { data: existing } = await resend.contacts.get({ ...audience, email });
  if (!existing?.id) {
    const result = await resend.contacts.create({
      ...audience, email, unsubscribed: false,
      ...(target.type === 'segment' ? { segments: [{ id: target.id }] } : {}),
    });
    return { error: result.error, newlySubscribed: !!result.data?.id };
  }

  let newlySubscribed = existing.unsubscribed;
  if (target.type === 'segment') {
    // A Resend contact may exist in a different list. Replays must not count as new.
    const membership = await resend.contacts.segments.list({ email });
    const included = membership.data?.data.some(segment => segment.id === target.id);
    if (!included) {
      const result = await resend.contacts.segments.add({ email, segmentId: target.id });
      if (result.error) return { error: result.error, newlySubscribed: false };
      // If the list was incomplete, avoid inferring a new signup from an upsert.
      newlySubscribed ||= !!membership.data && !membership.data.has_more;
    }
  }
  if (existing.unsubscribed) {
    const result = await resend.contacts.update({ ...audience, email, unsubscribed: false });
    if (result.error) return { error: result.error, newlySubscribed: false };
  }
  return { error: null, newlySubscribed };
}

export async function unsubscribeFromNewsletter(resend: Resend, email: string) {
  const target = contactListTarget();

  if (target?.type === 'audience') {
    return resend.contacts.update({
      audienceId: target.id,
      email,
      unsubscribed: true,
    });
  }

  return resend.contacts.update({
    email,
    unsubscribed: true,
  });
}
