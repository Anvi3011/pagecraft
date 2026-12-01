import { useState } from 'react';

const text = (value, fallback = '') => typeof value === 'string' ? value : fallback;

const items = (value) => Array.isArray(value)
    ? value.filter((item) => item && typeof item === 'object' && !Array.isArray(item))
    : [];

export default function ExperienceBlock({data = {}, blockId, onUpdateBlockField,}) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [draft, setDraft] = useState('');

  const roles = items(data.items);

  const updateRoles = (updatedRoles) => {onUpdateBlockField?.(blockId, 'items', updatedRoles);};

  const startEditing = (index, field, value) => {setDraft(text(value)); setEditingField({ index, field });
  };

  const saveField = () => {if (!editingField) return;

    const { index, field } = editingField;
    const updatedRoles = [...roles];

    updatedRoles[index] = {...updatedRoles[index], [field]: draft.trim(),};

    updateRoles(updatedRoles);
    setEditingField(null);
    setDraft('');
  };

  const cancelEditing = () => {setEditingField(null);setDraft('');};

  const addExperience = () => {
    const newRole = {id: `experience-${Date.now()}`, role: 'New Position', company: 'Company Name', startDate: '2026', endDate: 'Present', description: 'Add your responsibilities and achievements.',};

    updateRoles([...roles, newRole]);
  };

  const deleteExperience = (index) => {updateRoles(roles.filter((_, currentIndex) => currentIndex !== index));

    if (editingField?.index === index) {cancelEditing();}};

  const renderEditable = (index, field, value, fallback, className) => {const isEditing = editingField?.index === index && editingField?.field === field;

    if (isEditing) {
      return (
        <input
          autoFocus
          className={className}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={saveField}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              saveField();
            }

            if (event.key === 'Escape') {
              event.preventDefault();
              cancelEditing();
            }
          }}
          aria-label={`Edit ${field}`}
        />
      );
    }

    return (
      <span
        className={className}
        onDoubleClick={() => startEditing(index, field, value)}
        title="Double-click to edit"
      >
        {text(value, fallback)}
      </span>
    );
  };

  return (
    <section className="sample-section" aria-label="Experience">

      {/* Section heading */}
      <div className="sample-section-heading">
        {editingTitle ? (
          <input
            autoFocus
            value={text(data.title, 'Experience')}
            onChange={(event) =>
              onUpdateBlockField?.(
                blockId,
                'title',
                event.target.value
              )
            }
            onBlur={() => setEditingTitle(false)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === 'Escape') {
                setEditingTitle(false);
              }
            }}
            aria-label="Edit experience heading"
          />
        ) : (
          <h2
            onDoubleClick={() => setEditingTitle(true)}
            title="Double-click to edit"
          >
            {text(data.title, 'Experience')}
          </h2>
        )}

        <p>Good work comes from good teams</p>
      </div>

      {/* Experience entries */}
      {roles.length > 0 ? (
        roles.map((item, index) => (
          <div
            className="experience-row"
            key={text(
              item.id,
              `${text(item.company, 'role')}-${index}`
            )}
          >
            <div className="experience-date">
              {renderEditable(
                index,
                'startDate',
                item.startDate,
                '—',
                'experience-start-date'
              )}

              {' — '}

              {renderEditable(
                index,
                'endDate',
                item.endDate,
                'Present',
                'experience-end-date'
              )}
            </div>

            <div>
              <div className="experience-title">
                {renderEditable(
                  index,
                  'role',
                  item.role,
                  'Role',
                  'experience-role'
                )}
              </div>

              <div className="experience-subtitle">
                {renderEditable(index, 'company', item.company, 'Company', 'experience-company')}
              </div>

              {renderEditable(
                index,
                'description',
                item.description,
                'Add responsibilities and achievements.',
                'experience-description'
              )}

              <button type="button" className="delete-experience-button" onClick={() => deleteExperience(index)}> Delete experience </button>
            </div>
          </div>
        ))
      ) : (
        <p className="about-copy"> Add roles and dates to outline your experience.</p>
      )}

      {/* Add experience */}
      <button type="button" className="add-experience-button" onClick={addExperience}> + Add Experience </button>

    </section>
  );
}