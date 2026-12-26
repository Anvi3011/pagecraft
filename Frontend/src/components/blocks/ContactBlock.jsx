import { MoveUpRight } from 'lucide-react';

const text = (value, fallback = '') => typeof value === 'string' ? value : fallback;

export function createContactMailto(email) {
  const address = typeof email === 'string' ? email.trim() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return null;
  return `mailto:${address}?subject=${encodeURIComponent("Let's connect")}`;
}

export default function ContactBlock({ data = {} }) {
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const mailto = createContactMailto(email);
  const description = text(data.description);
  const templateId = typeof data.templateId === 'string' ? data.templateId : 'contact-default';
  return <section className={`sample-contact contact-template-${templateId}`} aria-label="Contact">
    <div><h2>{text(data.title, 'Let’s work together')}</h2>{description && <p>{description}</p>}{mailto ? <a href={mailto}>{email}</a> : <p>Add a valid contact email</p>}</div>
    {mailto && <a className="contact-button" href={mailto} aria-label={`Say hello to ${email}`}>Say hello <MoveUpRight size={11} aria-hidden="true" /></a>}
  </section>;
}
