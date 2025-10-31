import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { Star, Trash2 } from 'lucide-react';

interface BoardCardProps {
  id: string | number;
  title: string;
  image: string;
  ctaLabel?: string;
  onOpen?: (boardId: string | number) => void;
  onEdit?: (boardId: string | number) => void;
  onDelete?: (boardId: string | number) => void;
  onToggleStar?: () => void;
  isStarred?: boolean;
  actions?: ReactNode;
}

export default function BoardCard({
  id,
  title,
  image,
  ctaLabel,
  onOpen,
  onEdit,
  onDelete,
  onToggleStar,
  isStarred,
  actions,
}: BoardCardProps) {
  const backgroundImage = image.startsWith('url(') ? image : `url(${image})`;

  const handleOpen = () => {
    onOpen?.(id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOpen();
    }
  };

  const handleEdit = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onEdit?.(id);
  };
 
  const handleDelete = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onDelete?.(id);
  };

  const handleToggleStar = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onToggleStar?.();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className="board-card"
      style={{ backgroundImage }}
      onClick={handleOpen}
      onKeyDown={handleKeyDown}
    >
      <div className="board-card__overlay" />
      <div className="board-card__content">
        <div className="board-card__top">
          <button
            type="button"
            className={`board-card__star${isStarred ? ' board-card__star--active' : ''}`}
            onClick={handleToggleStar}
            aria-label={isStarred ? 'Unstar board' : 'Star board'}
          >
            <Star size={16} />
          </button>

          {onDelete ? (
            <button type="button" className="board-card__delete" onClick={handleDelete} aria-label="Delete board">
              <Trash2 size={14} />
            </button>
          ) : null}
        </div>

        <h5 className="board-card__title">{title}</h5>

        <div className="board-card__footer">
          {ctaLabel ? (
            <button type="button" className="board-card__cta" onClick={handleEdit}>
              {ctaLabel}
            </button>
          ) : null}
          {actions}
        </div>
      </div>
    </div>
  );
}
