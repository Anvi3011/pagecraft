import { useState } from 'react';

const text = (value, fallback = '') =>
typeof value === 'string' ? value : fallback;

const items = (value) =>
Array.isArray(value)
? value.filter(
(item) => typeof item === 'string' && item.trim()
)
: [];

export default function SkillsBlock({
data = {},
blockId,
onUpdateBlockField,
}) {
const [editingTitle, setEditingTitle] = useState(false);
const [editingIndex, setEditingIndex] = useState(null);
const [draft, setDraft] = useState('');
const [newSkill, setNewSkill] = useState('');

const skills = items(data.items);

// Update the skills array in the parent portfolio state
const updateSkills = (updatedSkills) => {
onUpdateBlockField?.(blockId, 'items', updatedSkills);
};

// Save an edited skill
const saveSkill = (index) => {
const value = draft.trim();

if (value) {
  const updatedSkills = [...skills];
  updatedSkills[index] = value;
  updateSkills(updatedSkills);
}

setEditingIndex(null);
setDraft('');

};

// Add a new skill
const addSkill = () => {
const value = newSkill.trim();

if (!value) return;

updateSkills([...skills, value]);
setNewSkill('');

};

// Delete a skill
const deleteSkill = (index) => {
updateSkills(
skills.filter((_, currentIndex) => currentIndex !== index)
);

if (editingIndex === index) {
  setEditingIndex(null);
  setDraft('');
}

};

return (
<section className="sample-section" aria-label="Skills">

  {/* Section heading */}
  <div className="sample-section-heading">
    {editingTitle ? (
      <input
        autoFocus
        value={text(data.title, 'Skills')}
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
        aria-label="Edit skills heading"
      />
    ) : (
      <h2
        onDoubleClick={() => setEditingTitle(true)}
        title="Double-click to edit"
      >
        {text(data.title, 'Skills')}
      </h2>
    )}

    <p>Curiosity is part of the process</p>
  </div>

  {/* Skills list */}
  {skills.length > 0 ? (
    <div className="skill-list">
      {skills.map((skill, index) => (
        <span className="skill-pill" key={`${index}-${skill}`}>
          {editingIndex === index ? (
            <input autoFocus value={draft}
              onChange={(event) => setDraft(event.target.value)} onBlur={() => saveSkill(index)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {saveSkill(index);}
                if (event.key === 'Escape') {setEditingIndex(null);setDraft('');}}}
              aria-label={`Edit skill ${skill}`}
            />
          ) : (
            <span onDoubleClick={() => {setDraft(skill);setEditingIndex(index);}}title="Double-click to edit">{skill}</span>
          )}

          <button type="button" onClick={() => deleteSkill(index)} aria-label={`Delete ${skill}`} title="Delete skill"> × </button>
        </span>
      ))}
    </div>
  ) : (
    <p className="about-copy"> Add skills to show what you bring to the work.</p>
  )}

  {/* Add new skill */}
  <div className="add-skill-control">
    <input type="text" placeholder="Add a new skill..." value={newSkill} onChange={(event) => setNewSkill(event.target.value)} onKeyDown={(event) => {if (event.key === 'Enter') { addSkill();}}}aria-label="New skill"/>
    <button type="button" onClick={addSkill}> + Add Skill </button>
  </div>

</section>

);
}