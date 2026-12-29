import { PERSONAL_INFO } from './personal';

export type Kind = 'role' | 'project';

// What the two buttons write when someone prefers their own mail app to the form.
const MAIL: Record<Kind, [subject: string, body: string]> = {
  role: ['Editing role for Narottam', 'Hi Narottam,\n\nRole:\nCompany:\nFull-time, contract or freelance:\nStart date:\n'],
  project: ['Video project for Narottam', 'Hi Narottam,\n\nBrand and country:\nWhat the video is for:\nLength:\nDeadline:\nLink to the footage:\n'],
};

/** A link that starts an email. With a text of your own, that text replaces the prepared questions. */
export const mailto = (kind: Kind, about?: string, text?: string) => {
  const [subject, questions] = MAIL[kind];
  const body = text ?? questions;
  return `mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(about ?? subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
};

export const PROJECT_TYPES = ['Short-form (Reels/TikToks)', 'Long-form (YouTube)', 'Commercial / Ad', 'Motion graphics', 'AI-assisted video', 'Agency collaboration', 'Other'];
export const ROLE_TYPE = 'Job opportunity';
export const BUDGETS = ['< $1,000', '$1,000 - $3,000', '$3,000 - $5,000', '$5,000+'];
