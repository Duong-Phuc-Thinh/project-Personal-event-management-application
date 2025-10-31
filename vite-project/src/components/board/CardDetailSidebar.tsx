import { CalendarClock, MoveRight, Tag, Trash2 } from 'lucide-react';

interface CardDetailSidebarProps {
  onToggleLabels: () => void;
  onToggleDates: () => void;
  onOpenMove: () => void;
  onDelete: () => void;
  labelsOpen: boolean;
  datesOpen: boolean;
}

const CardDetailSidebar = ({
  onToggleLabels,
  onToggleDates,
  onOpenMove,
  onDelete,
  labelsOpen,
  datesOpen,
}: CardDetailSidebarProps) => {
  return (
    <aside className="board-modal__aside card-modal__aside">
      <button
        type="button"
        className="card-aside-btn"
        onClick={onToggleLabels}
        aria-pressed={labelsOpen}
        aria-expanded={labelsOpen}
      >
        <Tag size={16} />
        Labels
      </button>
      <button
        type="button"
        className="card-aside-btn"
        onClick={onToggleDates}
        aria-pressed={datesOpen}
        aria-expanded={datesOpen}
      >
        <CalendarClock size={16} />
        Dates
      </button>
      <button type="button" className="card-aside-btn" onClick={onOpenMove}>
        <MoveRight size={16} />
        Move
      </button>
      <button type="button" className="card-aside-btn card-aside-btn--danger" onClick={onDelete}>
        <Trash2 size={16} />
        Delete
      </button>
    </aside>
  );
};

export default CardDetailSidebar;
