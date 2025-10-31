import { Filter, Search, X } from 'lucide-react';
import { useState } from 'react';
import type { BoardLabel } from '../../types/boardDetail';
import { createDefaultFilters, type FilterState } from './utils';

interface FilterModalProps {
  filters: FilterState;
  labels: BoardLabel[];
  onApply: (filters: FilterState) => void;
  onClose: () => void;
}

const FilterModal = ({ filters, labels, onApply, onClose }: FilterModalProps) => {
  const [draft, setDraft] = useState<FilterState>({ ...filters });

  return (
    <div className="board-modal" role="dialog" aria-modal="true">
      <div className="board-modal__content board-popover board-popover--filter">
        <header className="board-modal__header board-popover__header">
          <div className="board-popover__title">
            <Filter size={16} />
            Filter
          </div>
          <button type="button" className="board-icon-btn" onClick={onClose} aria-label="Close filter modal">
            <X size={16} />
          </button>
        </header>

        <div className="board-popover__body board-popover__body--filter">
          <div className="board-panel__field">
            <label>
              <Search size={14} />
              <span>Keyword</span>
            </label>
            <input
              className="board-input"
              placeholder="Enter a keyword..."
              value={draft.keyword}
              onChange={(event) => setDraft((prev) => ({ ...prev, keyword: event.target.value }))}
            />
          </div>

          <section className="board-filter-section">
            <header>Card status</header>
            <FilterRadio
              label="All cards"
              checked={draft.status === 'all'}
              onChange={() => setDraft((prev) => ({ ...prev, status: 'all' }))}
            />
            <FilterRadio
              label="Marked as complete"
              checked={draft.status === 'complete'}
              onChange={() => setDraft((prev) => ({ ...prev, status: 'complete' }))}
            />
            <FilterRadio
              label="Not marked as complete"
              checked={draft.status === 'incomplete'}
              onChange={() => setDraft((prev) => ({ ...prev, status: 'incomplete' }))}
            />
          </section>

          <section className="board-filter-section">
            <header>Due date</header>
            <FilterRadio
              label="Any due date"
              checked={draft.due === 'all'}
              onChange={() => setDraft((prev) => ({ ...prev, due: 'all' }))}
            />
            <FilterRadio
              label="No dates"
              checked={draft.due === 'no-date'}
              onChange={() => setDraft((prev) => ({ ...prev, due: 'no-date' }))}
            />
            <FilterRadio
              label="Overdue"
              checked={draft.due === 'overdue'}
              onChange={() => setDraft((prev) => ({ ...prev, due: 'overdue' }))}
            />
            <FilterRadio
              label="Due in the next day"
              checked={draft.due === 'next-day'}
              onChange={() => setDraft((prev) => ({ ...prev, due: 'next-day' }))}
            />
          </section>

          <section className="board-filter-section">
            <header>Labels</header>
            <label className="board-filter-option">
              <input
                type="checkbox"
                checked={!draft.labels.length}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    labels: event.target.checked ? [] : prev.labels,
                  }))
                }
              />
              No labels
            </label>
            {labels.map((label) => (
              <label key={label.id} className="board-filter-option board-filter-option--label">
                <input
                  type="checkbox"
                  checked={draft.labels.includes(label.id)}
                  onChange={() =>
                    setDraft((prev) => {
                      const exists = prev.labels.includes(label.id);
                      return {
                        ...prev,
                        labels: exists
                          ? prev.labels.filter((id) => id !== label.id)
                          : [...prev.labels.filter((id) => labels.some((l) => l.id === id)), label.id],
                      };
                    })
                  }
                />
                <span className="label-badge" style={{ backgroundColor: label.color }}>
                  {label.name}
                </span>
              </label>
            ))}
          </section>
        </div>

        <div className="board-form-actions board-popover__footer">
          <button
            type="button"
            className="board-btn board-btn--primary"
            onClick={() => onApply({ ...draft, labels: [...draft.labels] })}
          >
            Apply
          </button>
          <button
            type="button"
            className="board-btn board-btn--ghost"
            onClick={() => {
              const reset = createDefaultFilters();
              setDraft(reset);
              onApply(reset);
            }}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

const FilterRadio = ({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) => (
  <label className="board-filter-option">
    <input type="radio" checked={checked} onChange={onChange} />
    {label}
  </label>
);

export default FilterModal;
