import { useEffect, useMemo, useState } from 'react';
import '../css/CreateBoardModal.css';

interface CreateBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (board: { title: string; color: string; background: string }) => Promise<void> | void;
  initialData?: { title: string; color: string; background: string };
}

const backgroundOptions = [
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=60',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=60',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=60',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=60',
];

const colorOptions = ['#ff7a00', '#7000ff', '#00e676', '#00b0ff', '#ffeb3b', '#ff00c3'];

export default function CreateBoardModal({
  isOpen,
  onClose,
  onCreate,
  initialData,
}: CreateBoardModalProps) {
  const defaultBackground = useMemo(() => initialData?.background ?? backgroundOptions[0], [initialData]);
  const defaultColor = useMemo(() => initialData?.color ?? colorOptions[0], [initialData]);

  const [selectedBackground, setSelectedBackground] = useState(defaultBackground);
  const [selectedColor, setSelectedColor] = useState(defaultColor);
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedBackground(defaultBackground);
      setSelectedColor(defaultColor);
      setTitle(initialData?.title ?? '');
      setError(null);
    }
  }, [isOpen, defaultBackground, defaultColor, initialData]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Please provide a valid board title.');
      return;
    }

    try {
      setIsSaving(true);
      await onCreate({
        title: title.trim(),
        color: selectedColor,
        background: selectedBackground,
      });
      onClose();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Unable to save this board. Please try again.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-box">
        <header className="modal-header">
          <h3>{initialData ? 'Edit Board' : 'Create Board'}</h3>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close modal">
            &times;
          </button>
        </header>

        <section className="modal-section">
          <p>Background</p>
          <div className="option-grid">
            {backgroundOptions.map((background) => (
              <button
                key={background}
                type="button"
                className={`option-thumb${selectedBackground === background ? ' selected' : ''}`}
                style={{ backgroundImage: `url(${background})` }}
                onClick={() => setSelectedBackground(background)}
              >
                {selectedBackground === background ? <span className="check">&#10003;</span> : null}
              </button>
            ))}
          </div>
        </section>

        <hr />

        <section className="modal-section">
          <p>Color</p>
          <div className="option-grid">
            {colorOptions.map((color) => (
              <button
                key={color}
                type="button"
                className={`color-dot${selectedColor === color ? ' selected' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => setSelectedColor(color)}
              >
                {selectedColor === color ? <span className="check">&#10003;</span> : null}
              </button>
            ))}
          </div>
        </section>

        <section className="modal-section">
          <label htmlFor="board-title-input">
            Board title <span className="required">*</span>
          </label>
          <input
            id="board-title-input"
            type="text"
            placeholder="E.g. Year-end party planning"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setError(null);
            }}
          />
          {error ? <p className="error">{error}</p> : null}
        </section>

        <footer className="modal-footer">
          <button type="button" className="btn-cancel" onClick={onClose} disabled={isSaving}>
            Cancel
          </button>
          <button type="button" className="btn-create" onClick={handleSubmit} disabled={isSaving}>
            {isSaving ? 'Saving...' : initialData ? 'Save changes' : 'Create'}
          </button>
        </footer>
      </div>
    </div>
  );
}
