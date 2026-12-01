import { useState } from 'react';
import { Layers, PenTool, Sparkles } from 'lucide-react';

const artIcons = [Layers, Sparkles, PenTool];

const text = (value, fallback = '') =>
  typeof value === 'string' ? value : fallback;

const items = (value) =>
  Array.isArray(value)
    ? value.filter((item) => item && typeof item === 'object' && !Array.isArray(item))
    : [];

export default function ProjectsBlock({data = {}, blockId, onUpdateBlockField }) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [draft, setDraft] = useState('');
  const projects = items(data.items);

  const updateProjects = (updatedProjects) => {onUpdateBlockField?.(blockId, 'items', updatedProjects)};

  const saveProjectField = () => {if (!editingField) return;

    const { index, field } = editingField;
    const value = draft.trim();

    if (value) {const updatedProjects = [...projects];
      updatedProjects[index] = {...updatedProjects[index], [field]: value};
      updateProjects(updatedProjects);
    }

    setEditingField(null);
    setDraft('');
  };

  const startEditing = (index, field, currentValue) => {setDraft(text(currentValue)); setEditingField({ index, field })};

  const addProject = () => {
    const newProject = {id: `project-${Date.now()}`, name: 'New project', description: 'Add a short description of this project.'};
    updateProjects([...projects, newProject]);
  };

  const deleteProject = (index) => {
    updateProjects(projects.filter((_, currentIndex) => currentIndex !== index));

    if (editingField?.index === index) {setEditingField(null); setDraft('')}};

  const renderEditable = (index, field, value, fallback, Tag) => { const isEditing = editingField?.index === index && editingField?.field === field;

    if (isEditing) {
      return (
        <textarea autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={saveProjectField}
          onKeyDown={(event) => {if (event.key === 'Enter' && !event.shiftKey) {event.preventDefault(); saveProjectField()}

            if (event.key === 'Escape') {setEditingField(null); setDraft('')}}}
          aria-label={`Edit project ${field}`}
        />
      );
    }

    return (
      <Tag
        onDoubleClick={() => startEditing(index, field, value)}
        title="Double-click to edit"
      >
        {text(value, fallback)}
      </Tag>
    );
  };

  return (
    <section className="sample-section" aria-label="Projects">

      {/* Section heading */}
      <div className="sample-section-heading">
        {editingTitle ? (
          <input autoFocus value={text(data.title, 'Selected work')} onChange={(event) => onUpdateBlockField?.( blockId, 'title', event.target.value)}
            onBlur={() => setEditingTitle(false)}
            onKeyDown={(event) => {if (event.key === 'Enter' || event.key === 'Escape') {setEditingTitle(false)}}}
            aria-label="Edit projects heading"
          />
        ) : (
          <h2 onDoubleClick={() => setEditingTitle(true)}
            title="Double-click to edit">
            {text(data.title, 'Selected work')}
          </h2>
        )}

        <p>A few things I have helped bring to life</p>
      </div>

      {/* Project cards */}
      {projects.length > 0 ? (
        <div className="project-grid">
          {projects.map((project, index) => {const Icon = artIcons[index % artIcons.length];

            return (
              <article
                className="project-card" key={text(project.id, `${text(project.name, 'project')}-${index}`)}>
                <div className={`project-art art-${(index % artIcons.length) + 1}`}> <Icon size={23} /> </div>
                <div className="project-card-copy">

                  {renderEditable(index, 'name', project.name, 'Untitled project', 'strong')}
                  {renderEditable(index, 'description', project.description, 'Add a short description of this project.', 'p')}
                  <button type="button" className="delete-project-button" onClick={() => deleteProject(index)}> Delete project </button>

                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="about-copy"> Add projects to showcase your work. </p>
      )}

      {/* Add project */}
      <button type="button" className="add-project-button" onClick={addProject} > + Add Project </button>

    </section>
  );
}