import { Pencil, Tag, X } from 'lucide-react';
import type { BoardLabel } from '../../types/boardDetail';

interface LabelsPanelProps {
  labels: BoardLabel[];
  selectedLabels: string[];
  onToggle: (labelId: string) => void;
  onCreate: () => void;
  onEdit: (label: BoardLabel) => void;
  onClose: () => void;
}

const LabelsPanel = ({
  labels,
  selectedLabels,
  onToggle,
  onCreate,
  onEdit,
  onClose,
}: LabelsPanelProps) => (
  <div className="board-modal board-modal--floating" role="dialog" aria-modal="true">
    <div className="board-modal__content board-popover">
      <header className="board-modal__header board-popover__header">
        <div className="board-popover__title">
          <Tag size={16} />
          Labels
        </div>
        <button type="button" className="board-icon-btn" onClick={onClose} aria-label="Close labels">
          <X size={16} />
        </button>
      </header>
      <div className="board-popover__body">
        {labels.map((label) => (
          <label key={label.id} className="board-label-option">
            <input
              type="checkbox"
              checked={selectedLabels.includes(label.id)}
              onChange={() => onToggle(label.id)}
            />
            <span className="board-label-option__pill" style={{ backgroundColor: label.color }}>
              {label.name}
            </span>
            <button
              type="button"
              className="board-icon-btn board-icon-btn--tiny"
              onClick={() => onEdit(label)}
              aria-label="Edit label"
            >
              <Pencil size={14} />
            </button>
          </label>
        ))}
      </div>
      <button type="button" className="board-btn board-btn--ghost board-popover__footer" onClick={onCreate}>
        Create a new label
      </button>
    </div>
  </div>
);

export default LabelsPanel;
