import { useEffect, useMemo, useState } from 'react';
import type { BoardCardData, BoardLabel, BoardListCard } from '../../types/boardDetail';
import LabelsPanel from './LabelsPanel';
import DatesPanel from './DatesPanel';
import LabelEditorModal from './LabelEditorModal';
import MoveCardModal from './MoveCardModal';
import CardDetailHeader from './CardDetailHeader';
import CardDetailDescription from './CardDetailDescription';
import CardDetailSidebar from './CardDetailSidebar';

interface CardDetailModalProps {
  board: BoardCardData;
  listId: number;
  cardId: number;
  onClose: () => void;
  onUpdateCard: (
    listId: number,
    cardId: number,
    updater: (card: BoardListCard) => BoardListCard,
    options?: { targetListId?: number; targetPosition?: number },
  ) => void;
  onDeleteCard: (listId: number, cardId: number) => Promise<void>;
  onCreateLabel: (payload: { name: string; color: string }) => BoardLabel;
  onUpdateLabel: (labelId: string, updates: Partial<BoardLabel>) => void;
  onDeleteLabel: (labelId: string) => void;
}

const CardDetailModal = ({
  board,
  listId,
  cardId,
  onClose,
  onUpdateCard,
  onDeleteCard,
  onCreateLabel,
  onUpdateLabel,
  onDeleteLabel,
}: CardDetailModalProps) => {
  const card = board.lists
    .find((item) => item.id === listId)
    ?.cards.find((item) => item.id === cardId);

  const [title, setTitle] = useState(card?.title ?? '');
  const [selectedListId, setSelectedListId] = useState(listId);
  const [description, setDescription] = useState(card?.description ?? '');
  const [selectedLabels, setSelectedLabels] = useState<string[]>(card?.labels ?? []);
  const [startDate, setStartDate] = useState(card?.startDate ?? '');
  const [dueDate, setDueDate] = useState(card?.dueDate ?? '');

  const [showLabels, setShowLabels] = useState(false);
  const [showDates, setShowDates] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [labelEditor, setLabelEditor] = useState<{ mode: 'create' | 'edit'; label?: BoardLabel } | null>(null);

  useEffect(() => {
    if (!card) return;
    setTitle(card.title);
    setSelectedListId(listId);
    setDescription(card.description ?? '');
    setSelectedLabels(card.labels);
    setStartDate(card.startDate ?? '');
    setDueDate(card.dueDate ?? '');
  }, [card?.id, listId]);

  const handlePersist = (opts?: { listId?: number; position?: number }) => {
    if (!card) return;
    const targetListId = opts?.listId ?? selectedListId;
    onUpdateCard(
      listId,
      cardId,
      (prev) => ({
        ...prev,
        title: title.trim() || prev.title,
        description,
        labels: [...selectedLabels],
        startDate: startDate || undefined,
        dueDate: dueDate || undefined,
      }),
      targetListId !== undefined && targetListId !== listId
        ? { targetListId, targetPosition: opts?.position }
        : undefined,
    );
  };

  const selectedList = useMemo(
    () => board.lists.find((item) => item.id === selectedListId) ?? board.lists[0],
    [board.lists, selectedListId],
  );

  const toggleLabelsPanel = () => {
    setShowLabels((previous) => {
      const next = !previous;
      if (next) {
        setShowDates(false);
        setShowMoveModal(false);
      }
      return next;
    });
  };

  const toggleDatesPanel = () => {
    setShowDates((previous) => {
      const next = !previous;
      if (next) {
        setShowLabels(false);
        setShowMoveModal(false);
      }
      return next;
    });
  };

  const openMoveModal = () => {
    setShowMoveModal(true);
    setShowLabels(false);
    setShowDates(false);
  };

  const handleDelete = async () => {
    await onDeleteCard(listId, cardId);
    onClose();
  };

  const handleDescriptionSave = () => {
    handlePersist();
  };

  if (!card) return null;

  return (
    <div className="board-modal" role="dialog" aria-modal="true">
      <div className="board-modal__content card-modal">
        <CardDetailHeader
          title={title}
          listTitle={selectedList?.title ?? 'Select list'}
          startDate={startDate}
          dueDate={dueDate}
          onTitleChange={setTitle}
          onRequestMove={openMoveModal}
          onClose={onClose}
          isMoveOpen={showMoveModal}
        />

        <div className="board-modal__body card-modal__body">
          <div className="board-modal__main card-modal__main">
            <CardDetailDescription
              description={description}
              onChange={setDescription}
              onSave={handleDescriptionSave}
              onCancel={onClose}
            />
          </div>

          <CardDetailSidebar
            onToggleLabels={toggleLabelsPanel}
            onToggleDates={toggleDatesPanel}
            onOpenMove={openMoveModal}
            onDelete={handleDelete}
            labelsOpen={showLabels}
            datesOpen={showDates}
          />
        </div>

        {showLabels ? (
          <LabelsPanel
            labels={board.labels}
            selectedLabels={selectedLabels}
            onToggle={(labelId) =>
              setSelectedLabels((prev) =>
                prev.includes(labelId) ? prev.filter((id) => id !== labelId) : [...prev, labelId],
              )
            }
            onCreate={() => setLabelEditor({ mode: 'create' })}
            onEdit={(label) => setLabelEditor({ mode: 'edit', label })}
            onClose={() => setShowLabels(false)}
          />
        ) : null}

        {showDates ? (
          <DatesPanel
            startDate={startDate}
            dueDate={dueDate}
            onSave={(nextStart, nextDue) => {
              setStartDate(nextStart);
              setDueDate(nextDue);
              handlePersist();
              setShowDates(false);
            }}
            onRemove={() => {
              setStartDate('');
              setDueDate('');
              onUpdateCard(listId, cardId, (prev) => ({ ...prev, startDate: undefined, dueDate: undefined }));
              setShowDates(false);
            }}
            onClose={() => setShowDates(false)}
          />
        ) : null}

        {labelEditor ? (
          <LabelEditorModal
            mode={labelEditor.mode}
            label={labelEditor.label}
            onClose={() => setLabelEditor(null)}
            onCreate={(payload) => {
              const newLabel = onCreateLabel(payload);
              setSelectedLabels((prev) => [...prev, newLabel.id]);
              setLabelEditor(null);
            }}
            onSave={(labelId, payload) => {
              onUpdateLabel(labelId, payload);
              setLabelEditor(null);
            }}
            onDelete={(labelId) => {
              onDeleteLabel(labelId);
              setSelectedLabels((prev) => prev.filter((id) => id !== labelId));
              setLabelEditor(null);
            }}
          />
        ) : null}

        {showMoveModal && selectedList ? (
          <MoveCardModal
            lists={board.lists}
            currentListId={listId}
            targetListId={selectedListId}
            boardTitle={board.title}
            onClose={() => setShowMoveModal(false)}
            onMove={(targetListId, position) => {
              handlePersist({ listId: targetListId, position });
              setSelectedListId(targetListId);
              setShowMoveModal(false);
            }}
          />
        ) : null}
      </div>
    </div>
  );
};

export default CardDetailModal;
