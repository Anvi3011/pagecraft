import { useRef, useState } from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';

const text = (value, fallback = '') =>
  typeof value === 'string' ? value : fallback;

export default function HeaderBlock({
  data = {},
  blockId,
  onUpdateBlockField,
}) {
  const [editingField, setEditingField] = useState(null);
  const fileInputRef = useRef(null);

  const handleChange = (field, value) => {
    onUpdateBlockField?.(blockId, field, value);
  };

  // Handle profile image upload
  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a JPG, PNG, or WebP image.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleChange('image', reader.result);
      }
    };

    reader.onerror = () => {
      alert('Unable to read this image. Please try another file.');
    };

    reader.readAsDataURL(file);

    // Allow selecting the same image again
    event.target.value = '';
  };

  const renderEditable = (
    field,
    value,
    fallback,
    Tag,
    multiline = false
  ) => {
    const content = text(value, fallback);

    if (editingField === field) {
      const Input = multiline ? 'textarea' : 'input';

      return (
        <Input
          autoFocus
          type={multiline ? undefined : 'text'}
          value={content}
          onChange={(event) =>
            handleChange(field, event.target.value)
          }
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
      <Tag
        onDoubleClick={() => setEditingField(field)}
        title="Double-click to edit"
      >
        {content}
      </Tag>
    );
  };

  return (
    <>
      <nav className="preview-banner" aria-label="Portfolio navigation">
        <div className="preview-brand">
          <span className="preview-mark">
            <Layers size={10} />
          </span>

          {renderEditable(
            'name',
            data.name,
            'Portfolio',
            'span'
          )}
        </div>

        <div className="preview-nav">
          <span>Work</span>
          <span>About</span>
          <span>Contact</span>
          <span className="preview-contact">Let's talk</span>
        </div>
      </nav>

      <section
  className="sample-hero"
  aria-label="Portfolio introduction"
>
  {/* Text Content */}
  <div>
    <div className="sample-kicker">
      {renderEditable(
        'location',
        data.location,
        'Independent creative',
        'span'
      )}
    </div>

    {renderEditable(
      'headline',
      data.headline,
      'Thoughtful design for a changing world.',
      'h1',
      true
    )}

    {renderEditable(
      'intro',
      data.intro,
      'I partner with ambitious teams to build thoughtful products and memorable brands.',
      'p',
      true
    )}

    <div className="sample-hero-actions">
      <button
        type="button"
        className="sample-primary"
        onClick={(event) => {
          event.stopPropagation();
          document
            .querySelector('[data-block-type="projects"]')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      >
        Explore my work <ArrowUpRight size={11} />
      </button>

      <button
        type="button"
        className="sample-secondary"
        onClick={(event) => {
          event.stopPropagation();
          document
            .querySelector('[data-block-type="about"]')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      >
        About me
      </button>
    </div>
  </div>

  {/* Profile Image */}
  <div className="sample-portrait-wrap">
    <input
      type="file"
      accept="image/jpeg,image/png,image/webp"
      ref={fileInputRef}
      onChange={handleImageUpload}
      hidden
    />

    <button
      type="button"
      className="profile-image-upload"
      onClick={() => fileInputRef.current?.click()}
      title="Click to upload or change profile photo"
      aria-label="Upload or change profile photo"
    >
      {data.image ? (
        <img
          src={data.image}
          alt="Portfolio profile"
          className="profile-uploaded-image"
        />
      ) : (
        <div className="sample-portrait">
          <div className="portrait-hair" />
          <div className="portrait-head" />
          <div className="portrait-body" />
        </div>
      )}

      <span className="upload-image-overlay">
        {data.image ? 'Change Photo' : 'Upload Photo'}
      </span>
    </button>
  </div>
</section>
    </>
  );
}