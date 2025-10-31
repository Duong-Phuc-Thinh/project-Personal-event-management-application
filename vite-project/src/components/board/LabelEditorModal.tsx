import { Palette, Tag, X } from 'lucide-react';
import { useState } from 'react';
import type { BoardLabel } from '../../types/boardDetail';

const colorPalette = [
  '#43B47F',
  '#FF6B6B',
  '#FFB347',
  '#8C7AE6',
  '#00B8D9',
  '#6554C0',
  '#36B37E',
  '#FF5630',
  '#FFAB00',
  '#4C9AFF',
];

interface LabelEditorModalProps {
  mode: 'create' | 'edit';
  label?: BoardLabel;
  onClose: () => void;
  onCreate: (payload: { name: string; color: string }) => void;
  onSave: (labelId: string, payload: { name: string; color: string }) => void;
  onDelete: (labelId: string) => void;
}

const LabelEditorModal = ({
  mode,
  label,
  onClose,
  onCreate,
  onSave,
  onDelete,
}: LabelEditorModalProps) => {
  const [name, setName] = useState(label?.name ?? '');
  const [color, setColor] = useState(label?.color ?? colorPalette[0]);

  return (
    <div className="board-modal" role="dialog" aria-modal="true">
      <div className="board-modal__content board-popover board-popover--small">
        <header className="board-modal__header board-popover__header">
          <div className="board-popover__title">
            <Tag size={16} />
            {mode === 'create' ? 'Create label' : 'Edit label'}
          </div>
          <button type="button" className="board-icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </header>
        <div className="board-popover__body board-popover__body--label-editor">
          <label className="board-panel__field">
            Title
            <input
              className="board-input"
              placeholder="Enter label name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          <div className="board-panel__field">
            <span>Select a color</span>
            <div className="board-label-color-grid">
              {colorPalette.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`board-label-color${item === color ? ' selected' : ''}`}
                  style={{ backgroundColor: item }}
                  onClick={() => setColor(item)}
                >
                  {item === color ? <Palette size={14} /> : null}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="board-form-actions board-popover__footer">
          {mode === 'create' ? (
            <button
              type="button"
              className="board-btn board-btn--primary"
              onClick={() => {
                if (!name.trim()) return;
                onCreate({ name: name.trim(), color });
              }}
            >
              Create
            </button>
          ) : (
            <>
              <button
                type="button"
                className="board-btn board-btn--primary"
                onClick={() => {
                  if (!label || !name.trim()) return;
                  onSave(label.id, { name: name.trim(), color });
                }}
              >
                Save
              </button>
              {label ? (
                <button
                  type="button"
                  className="board-btn board-aside-btn--danger"
                  onClick={() => onDelete(label.id)}
                >
                  Delete
                </button>
              ) : null}
            </>
          )}
          <button type="button" className="board-btn board-btn--ghost" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default LabelEditorModal;
