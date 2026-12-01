import { useState } from 'react';

const text = (value, fallback = '') => typeof value === 'string' ? value : fallback;

export default function AboutBlock({
  data = {}, blockId, onUpdateBlockField}) {
  const [editingField, setEditingField] = useState(null);
  const handleChange = (field, value) => {onUpdateBlockField?.(blockId, field, value);};
  const renderEditable = (field, value, fallback, Tag) => {
  const content = text(value, fallback);

    if (editingField === field) {
      return (
        <textarea
          autoFocus
          value={content}
          onChange={(event) => handleChange(field, event.target.value)}
          onBlur={() => setEditingField(null)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setEditingField(null);
            }
          }}
          aria-label={`Edit ${field}`}
        />
      );
    }

    return (
      <Tag onDoubleClick={() => setEditingField(field)} title="Double-click to edit">{content}</Tag>);};

  return (
    <section className="sample-section" aria-label="About">
      <div className="sample-section-heading">
        {renderEditable('title', data.title, 'About', 'h2')}
        <p>A little context goes a long way</p>
      </div>

      {renderEditable(
        'description',
        data.description,
        'Add a short introduction to share your background and approach.',
        'p'
      )}
    </section>
  );
}