import AboutBlock from './AboutBlock.jsx';
import ContactBlock from './ContactBlock.jsx';
import ExperienceBlock from './ExperienceBlock.jsx';
import HeaderBlock from './HeaderBlock.jsx';
import ProjectsBlock from './ProjectsBlock.jsx';
import SkillsBlock from './SkillsBlock.jsx';

const blockComponents = {
  header: HeaderBlock, about: AboutBlock, skills: SkillsBlock, projects: ProjectsBlock, experience: ExperienceBlock, contact: ContactBlock };

const isRecord = (value) =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value);

export default function BlockRenderer({block, selected, onSelect, onUpdateBlockField}) {
  const safeBlock = isRecord(block) ? block : {};

  const BlockComponent =
    typeof safeBlock.type === 'string' &&
    Object.hasOwn(blockComponents, safeBlock.type)
      ? blockComponents[safeBlock.type]
      : undefined;

  if (!BlockComponent) {
    return (
      <div className="unknown-block" role="note">
        Unsupported portfolio block.
      </div>
    );
  }

  const data = isRecord(safeBlock.data) ? safeBlock.data : {};

  return (
    <div
      className={`portfolio-block ${selected ? 'is-selected' : ''}`}
      data-block-id={safeBlock.id}
      data-block-type={safeBlock.type}
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.();
      }}
    >
      <BlockComponent
        data={data}
        blockId={safeBlock.id}
        selected={selected}
        onUpdateBlockField={onUpdateBlockField}
      />
    </div>
  );
}