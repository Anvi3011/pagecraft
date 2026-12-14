import { useState } from 'react';
import { MoveUpRight } from 'lucide-react';

const text = (value, fallback = '') =>
  typeof value === 'string' ? value : fallback;

export default function ContactBlock({
  data = {},
  blockId,
  onUpdateBlockField,
}) {
  const [editingField, setEditingField] = useState(null);

  const updateField = (field, value) => {
    onUpdateBlockField?.(blockId, field, value);
  };

  const renderEditable = (field, value, fallback, Tag) => {
    const content = text(value, fallback);

    if (editingField === field) {
      return (
        <input
          autoFocus
          type="text"
          value={content}
          onChange={(event) =>
            updateField(field, event.target.value)
          }
          onBlur={() => setEditingField(null)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === 'Escape') {
              setEditingField(null);
            }
          }}
          aria-label={`Edit contact ${field}`}
        />
      );
    }

    return (
      <Tag
        onDoubleClick={() => setEditingField(field)}
        title="Double-click to edit"
      >
        {content}
      </Tag>
    );
  };

  const email = text(data.email, '').trim();

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return (
    <section className="sample-contact" aria-label="Contact">
      <div>
        {renderEditable(
          'title',
          data.title,
          'Let’s work together',
          'h2'
        )}

        {renderEditable(
          'email',
          data.email,
          'Add your contact email',
          'p'
        )}
      </div>

      <a
        className="contact-button"
        href={
          validEmail
            ? `mailto:${email}?subject=${encodeURIComponent("Let's connect!")}`
            : undefined
        }
        onClick={(event) => {
          if (!validEmail) {
            event.preventDefault();
            alert('Please add a valid contact email first.');
          }
        }}
        aria-label="Send an email"
      >
        {renderEditable(
          'buttonText',
          data.buttonText,
          'Say hello',
          'span'
        )}

        <MoveUpRight size={11} />
      </a>
    </section>
  );
}