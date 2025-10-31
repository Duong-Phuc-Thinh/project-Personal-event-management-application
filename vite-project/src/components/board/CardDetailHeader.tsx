import { CalendarClock, Circle, ChevronDown, X } from 'lucide-react';

interface CardDetailHeaderProps {
  title: string;
  listTitle: string;
  startDate?: string;
  dueDate?: string;
  onTitleChange: (value: string) => void;
  onRequestMove: () => void;
  onClose: () => void;
  isMoveOpen: boolean;
}

const CardDetailHeader = ({
  title,
  listTitle,
  startDate,
  dueDate,
  onTitleChange,
  onRequestMove,
  onClose,
  isMoveOpen,
}: CardDetailHeaderProps) => {
  const formatScheduleLabel = (value?: string) => {
    if (!value) return null;
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return null;
    const hasTime = value.includes('T');
    const options: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    };
    if (hasTime) {
      options.hour = '2-digit';
      options.minute = '2-digit';
    }
    return new Intl.DateTimeFormat(undefined, options).format(parsed);
  };

  const startLabel = formatScheduleLabel(startDate);
  const dueLabel = formatScheduleLabel(dueDate);

  return (
    <>
      <header className="board-modal__header card-modal__header">
        <div className="card-modal__title">
          <Circle size={18} className="card-modal__title-icon" />
          <input
            className="card-modal__title-input"
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="Card title"
          />
        </div>
        <button type="button" className="board-icon-btn" onClick={onClose} aria-label="Close modal">
          <X size={18} />
        </button>
      </header>

      <div className="card-modal__meta">
        <span>in list</span>
        <button
          type="button"
          className="card-meta__list-trigger"
          onClick={onRequestMove}
          aria-haspopup="dialog"
          aria-expanded={isMoveOpen}
        >
          {listTitle.toUpperCase()}
          <ChevronDown size={14} aria-hidden />
        </button>
      </div>

      <div className="card-modal__schedule" aria-live="polite">
        <CalendarClock size={16} />
        {startLabel ? (
          <span className="card-modal__chip">
            Start
            <strong>{startLabel}</strong>
          </span>
        ) : null}
        {dueLabel ? (
          <span className="card-modal__chip card-modal__chip--due">
            Due
            <strong>{dueLabel}</strong>
          </span>
        ) : null}
        {!startLabel && !dueLabel ? (
          <span className="card-modal__schedule-placeholder">No schedule set</span>
        ) : null}
      </div>
    </>
  );
};

export default CardDetailHeader;
