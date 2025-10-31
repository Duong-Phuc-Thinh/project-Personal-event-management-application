import { useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';

interface TaskModalProps {
  listTitle: string;
  onSubmit: (payload: { title: string; description?: string }) => Promise<void>;
  onClose: () => void;
}

const TaskModal = ({ listTitle, onSubmit, onClose }: TaskModalProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Task title is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit({ title: trimmed, description: description.trim() || undefined });
      setTitle('');
      setDescription('');
    } catch (err) {
      const message = typeof err === 'string' ? err : (err as Error)?.message ?? 'Unable to create task.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="board-modal" role="dialog" aria-modal="true">
      <div className="board-modal__content board-popover board-popover--small">
        <header className="board-modal__header board-popover__header">
          <div className="board-popover__title">
            <Plus size={16} />
            Add card
          </div>
          <button type="button" className="board-icon-btn" onClick={onClose} aria-label="Close task modal">
            <X size={16} />
          </button>
        </header>

        <form className="board-popover__body board-card-form" onSubmit={handleSubmit}>
          <p className="board-popover__subtitle">Adding to list: {listTitle}</p>

          <label className="board-panel__field">
            Title
            <input
              className="board-input"
              placeholder="Enter a title for this card..."
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              autoFocus
            />
          </label>

          <label className="board-panel__field">
            Description (optional)
            <textarea
              className="board-textarea"
              placeholder="Add more details..."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>

          {error ? (
            <p className="board-form-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="board-form-actions board-popover__footer">
            <button type="submit" className="board-btn board-btn--primary" disabled={isSubmitting}>
              Add card
            </button>
            <button type="button" className="board-btn board-btn--ghost" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
