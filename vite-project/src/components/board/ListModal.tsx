import { useEffect, useState, type FormEvent } from 'react';
import { X, Plus } from 'lucide-react';

interface ListModalProps {
  mode: 'create' | 'edit';
  initialTitle?: string;
  onSubmit: (title: string) => Promise<void>;
  onClose: () => void;
}

const ListModal = ({ mode, initialTitle = '', onSubmit, onClose }: ListModalProps) => {
  const [title, setTitle] = useState(initialTitle);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTitle(initialTitle ?? '');
    setError(null);
  }, [initialTitle, mode]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('List title is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit(trimmed);
    } catch (err) {
      const message = typeof err === 'string' ? err : (err as Error)?.message ?? 'Unable to save list.';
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
            {mode === 'create' ? <Plus size={16} /> : null}
            {mode === 'create' ? 'Add list' : 'Edit list'}
          </div>
          <button type="button" className="board-icon-btn" onClick={onClose} aria-label="Close list modal">
            <X size={16} />
          </button>
        </header>

        <form className="board-popover__body board-card-form" onSubmit={handleSubmit}>
          <label className="board-panel__field">
            Title
            <input
              className="board-input"
              placeholder="Enter list name..."
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              autoFocus
            />
          </label>
          {error ? (
            <p className="board-form-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="board-form-actions board-popover__footer">
            <button type="submit" className="board-btn board-btn--primary" disabled={isSubmitting}>
              {mode === 'create' ? 'Create list' : 'Save changes'}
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

export default ListModal;
