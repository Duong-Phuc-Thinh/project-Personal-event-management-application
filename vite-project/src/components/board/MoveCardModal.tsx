import { ArrowRight, Layers, ListOrdered, MoveRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { BoardList } from '../../types/boardDetail';

interface MoveCardModalProps {
  lists: BoardList[];
  currentListId: number;
  targetListId: number;
  boardTitle: string;
  onClose: () => void;
  onMove: (listId: number, position: number) => void;
}

const MoveCardModal = ({
  lists,
  currentListId,
  targetListId,
  boardTitle,
  onClose,
  onMove,
}: MoveCardModalProps) => {
  const [destinationListId, setDestinationListId] = useState(targetListId);
  const destinationList = lists.find((item) => item.id === destinationListId) ?? lists[0];
  const [position, setPosition] = useState(0);

  useEffect(() => {
    setDestinationListId(targetListId);
  }, [targetListId]);

  useEffect(() => {
    if (!destinationList) return;
    setPosition(destinationList.id === currentListId ? 0 : destinationList.cards.length);
  }, [destinationList?.id, currentListId]);

  return (
    <div className="board-modal" role="dialog" aria-modal="true">
      <div className="board-modal__content board-popover board-popover--small">
        <header className="board-modal__header board-popover__header">
          <div className="board-popover__title">
            <MoveRight size={16} />
            Move card
          </div>
          <button type="button" className="board-icon-btn" onClick={onClose} aria-label="Close move modal">
            <X size={16} />
          </button>
        </header>
        <div className="board-popover__body board-popover__body--move">
          <p className="move-modal__subtitle">Select destination</p>
          <div className="move-modal__field">
            <label>
              <Layers size={14} />
              <span>Board</span>
            </label>
            <input className="move-modal__input" value={boardTitle} readOnly />
          </div>
          <div className="move-modal__row">
            <div className="move-modal__field">
              <label>
                <ListOrdered size={14} />
                <span>List</span>
              </label>
              <select
                className="move-modal__select"
                value={destinationListId}
                onChange={(event) => setDestinationListId(Number(event.target.value))}
              >
                {lists.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="move-modal__field">
              <label>
                <ArrowRight size={14} />
                <span>Position</span>
              </label>
              <select
                className="move-modal__select"
                value={position}
                onChange={(event) => setPosition(Number(event.target.value))}
              >
                {destinationList
                  ? Array.from({ length: destinationList.cards.length + 1 }, (_, index) => (
                      <option key={index} value={index}>
                        {index + 1}
                      </option>
                    ))
                  : null}
              </select>
            </div>
          </div>
        </div>
        <div className="board-form-actions board-popover__footer">
          <button
            type="button"
            className="board-btn board-btn--primary"
            onClick={() => onMove(destinationListId, position)}
          >
            Move
          </button>
          <button type="button" className="board-btn board-btn--ghost" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default MoveCardModal;
