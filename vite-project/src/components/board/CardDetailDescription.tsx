import {
  AlignLeft,
  Bold,
  CheckSquare,
  Code,
  Heading,
  HelpCircle,
  Image,
  Italic,
  Link,
  List,
  ListOrdered,
  Paperclip,
  Save,
  Strikethrough,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface CardDetailDescriptionProps {
  description: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

const TOOLBAR_GROUPS: Array<Array<{ id: string; icon: LucideIcon; label: string }>> = [
  [
    { id: 'heading', icon: Heading, label: 'Heading styles' },
    { id: 'bold', icon: Bold, label: 'Bold' },
    { id: 'italic', icon: Italic, label: 'Italic' },
    { id: 'strike', icon: Strikethrough, label: 'Strikethrough' },
  ],
  [
    { id: 'bullet', icon: List, label: 'Bullet list' },
    { id: 'numbered', icon: ListOrdered, label: 'Numbered list' },
    { id: 'checklist', icon: CheckSquare, label: 'Checklist' },
  ],
  [
    { id: 'link', icon: Link, label: 'Insert link' },
    { id: 'image', icon: Image, label: 'Insert image' },
    { id: 'attachment', icon: Paperclip, label: 'Attach files' },
    { id: 'code', icon: Code, label: 'Code snippet' },
    { id: 'help', icon: HelpCircle, label: 'Formatting help' },
  ],
];

const CardDetailDescription = ({ description, onChange, onSave, onCancel }: CardDetailDescriptionProps) => {
  return (
    <section className="card-section">
      <header className="card-section__header">
        <AlignLeft size={16} />
        Description
      </header>
      <div className="card-toolbar" role="toolbar" aria-label="Description formatting options">
        {TOOLBAR_GROUPS.map((group, groupIndex) => (
          <div key={`toolbar-group-${groupIndex}`} className="card-toolbar__group">
            {group.map(({ id, icon: Icon, label }) => (
              <button key={id} type="button" className="card-toolbar__button" aria-label={label} title={label}>
                <Icon size={16} />
              </button>
            ))}
          </div>
        ))}
      </div>
      <textarea
        className="board-textarea board-textarea--large"
        placeholder="Add a more detailed description..."
        value={description}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className="board-form-actions">
        <button type="button" className="board-btn board-btn--primary" onClick={onSave}>
          <Save size={16} />
          Save
        </button>
        <button type="button" className="board-btn board-btn--ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </section>
  );
};

export default CardDetailDescription;
