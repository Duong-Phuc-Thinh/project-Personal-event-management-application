import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useMemo, useState } from 'react';

type ActiveField = 'start' | 'due';

interface CalendarDay {
  date: Date;
  inCurrentMonth: boolean;
}

interface DatesPanelProps {
  startDate: string;
  dueDate: string;
  onSave: (start: string, due: string) => void;
  onRemove: () => void;
  onClose: () => void;
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const toISODate = (date: Date): string => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const extractIsoDate = (value: string) => (value ? value.split('T')[0] ?? '' : '');

const extractIsoTime = (value: string) => {
  if (!value.includes('T')) return '';
  const [, rawTime = ''] = value.split('T');
  const [hours = '', minutesWithZone = ''] = rawTime.split(':');
  if (!hours || !minutesWithZone) return '';
  const cleanedMinutes = minutesWithZone.replace(/\D.*/, '');
  if (!cleanedMinutes) return `${hours.padStart(2, '0')}:00`;
  return `${hours.padStart(2, '0')}:${cleanedMinutes.padStart(2, '0')}`;
};

const parseISODate = (value: string): Date | null => {
  const datePortion = extractIsoDate(value);
  if (!datePortion) return null;
  const [rawYear, rawMonth, rawDay] = datePortion.split('-').map(Number);
  if (
    Number.isNaN(rawYear) ||
    Number.isNaN(rawMonth) ||
    Number.isNaN(rawDay)
  ) {
    return null;
  }
  return new Date(rawYear, rawMonth - 1, rawDay);
};

const combineDateAndTime = (date: string, time: string) => {
  if (!date) return '';
  if (!time.trim()) return date;
  return `${date}T${time.trim()}`;
};

const createCalendarDays = (year: number, month: number): CalendarDay[] => {
  const firstDayOfMonth = new Date(year, month, 1);
  const startOffset = firstDayOfMonth.getDay();

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(year, month, index - startOffset + 1);
    return {
      date,
      inCurrentMonth: date.getMonth() === month,
    };
  });
};

const formatMonthLabel = (year: number, month: number): string =>
  new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(
    new Date(year, month, 1),
  );

const formatDisplayDate = (value: string): string => {
  const parsed = parseISODate(value);
  if (!parsed) return '';
  const month = parsed.getMonth() + 1;
  const day = parsed.getDate();
  const year = parsed.getFullYear();
  return `${month}/${day}/${year}`;
};

const parseDisplayDateString = (value: string): Date | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (!match) return null;
  const [, monthStr, dayStr, yearStr] = match;
  const month = Number(monthStr);
  const day = Number(dayStr);
  const year = Number(yearStr);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return null;
  }
  return candidate;
};

const DatesPanel = ({ startDate, dueDate, onSave, onRemove, onClose }: DatesPanelProps) => {
  const initialStart = parseISODate(startDate);
  const initialDue = parseISODate(dueDate);
  const initialFocus = initialDue ?? initialStart ?? new Date();
  const initialStartValue = extractIsoDate(startDate);
  const initialDueValue = extractIsoDate(dueDate);

  const [viewYear, setViewYear] = useState(initialFocus.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialFocus.getMonth());
  const [enableStart, setEnableStart] = useState(Boolean(startDate));
  const [enableDue, setEnableDue] = useState(Boolean(dueDate));
  const [start, setStart] = useState(initialStartValue);
  const [due, setDue] = useState(initialDueValue);
  const [startInput, setStartInput] = useState(() => formatDisplayDate(startDate));
  const [dueInput, setDueInput] = useState(() => formatDisplayDate(dueDate));
  const [dueTime, setDueTime] = useState(() => extractIsoTime(dueDate));
  const [activeField, setActiveField] = useState<ActiveField>(
    initialDue ? 'due' : initialStart ? 'start' : 'due',
  );

  const calendarDays = useMemo(
    () => createCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth],
  );
  const monthLabel = useMemo(
    () => formatMonthLabel(viewYear, viewMonth),
    [viewYear, viewMonth],
  );
  const todayIso = useMemo(() => toISODate(new Date()), []);

  const updateStart = (next: string) => {
    setStart(next);
    setStartInput(next ? formatDisplayDate(next) : '');
  };

  const updateDue = (next: string) => {
    setDue(next);
    setDueInput(next ? formatDisplayDate(next) : '');
  };

  const startIso = enableStart ? start : '';
  const dueIso = enableDue ? due : '';
  const hasRange = startIso && dueIso && startIso <= dueIso;
  const rangeStart = hasRange ? startIso : '';
  const rangeEnd = hasRange ? dueIso : '';

  const alignViewToDate = (date: Date) => {
    setViewYear(date.getFullYear());
    setViewMonth(date.getMonth());
  };

  const adjustForStartBoundary = (nextStart: string, currentDue: string) => {
    if (enableDue && currentDue && nextStart > currentDue) {
      updateDue(nextStart);
    }
  };

  const adjustForDueBoundary = (currentStart: string, nextDue: string) => {
    if (enableStart && currentStart && nextDue < currentStart) {
      updateStart(nextDue);
    }
  };

  const handleSelectDate = (date: Date) => {
    const iso = toISODate(date);
    if (activeField === 'start') {
      if (!enableStart) setEnableStart(true);
      updateStart(iso);
      adjustForStartBoundary(iso, dueIso);
    } else {
      if (!enableDue) {
        setEnableDue(true);
        if (!dueTime) setDueTime('09:00');
      }
      updateDue(iso);
      adjustForDueBoundary(startIso, iso);
    }
    alignViewToDate(date);
  };

  const handleMonthChange = (offset: number) => {
    const next = new Date(viewYear, viewMonth + offset, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleStartToggle = (checked: boolean) => {
    setEnableStart(checked);
    if (checked) {
      setActiveField('start');
      const reference = parseISODate(start) ?? parseISODate(due) ?? new Date();
      if (!start) {
        updateStart(toISODate(reference));
      }
      alignViewToDate(reference);
    } else if (activeField === 'start') {
      setActiveField(enableDue ? 'due' : 'start');
    }
  };

  const handleDueToggle = (checked: boolean) => {
    setEnableDue(checked);
    if (checked) {
      setActiveField('due');
      const reference = parseISODate(due) ?? parseISODate(start) ?? new Date();
      if (!due) {
        updateDue(toISODate(reference));
      }
      if (!dueTime) {
        setDueTime('09:00');
      }
      alignViewToDate(reference);
    } else {
      setDueTime('');
      if (activeField === 'due') {
        setActiveField(enableStart ? 'start' : 'due');
      }
    }
  };

  const handleStartInputChange = (value: string) => {
    setStartInput(value);
    if (!value.trim()) {
      updateStart('');
      return;
    }
    const parsed = parseDisplayDateString(value);
    if (parsed) {
      const iso = toISODate(parsed);
      updateStart(iso);
      adjustForStartBoundary(iso, dueIso);
      alignViewToDate(parsed);
    }
  };

  const handleDueInputChange = (value: string) => {
    setDueInput(value);
    if (!value.trim()) {
      updateDue('');
      setDueTime('');
      return;
    }
    const parsed = parseDisplayDateString(value);
    if (parsed) {
      const iso = toISODate(parsed);
      updateDue(iso);
      adjustForDueBoundary(startIso, iso);
      alignViewToDate(parsed);
    }
  };

  const handleRemove = () => {
    setEnableStart(false);
    setEnableDue(false);
    updateStart('');
    updateDue('');
    setDueTime('');
    setActiveField('due');
    onRemove();
  };

  return (
    <div className="board-modal board-modal--floating board-modal--centered" role="dialog" aria-modal="true">
      <div className="board-modal__content board-popover board-popover--dates">
        <header className="board-modal__header board-popover__header">
          <div className="board-popover__title">
            <Calendar size={16} />
            Dates
          </div>
          <button type="button" className="board-icon-btn" onClick={onClose} aria-label="Close dates">
            <X size={16} />
          </button>
        </header>

        <div className="board-popover__body board-popover__body--dates">
          <div className="board-popover__calendar">
            <div className="calendar-header">
              <button
                type="button"
                className="calendar-nav"
                aria-label="Previous month"
                onClick={() => handleMonthChange(-1)}
              >
                <ChevronLeft size={16} />
              </button>
              <span>{monthLabel}</span>
              <button
                type="button"
                className="calendar-nav"
                aria-label="Next month"
                onClick={() => handleMonthChange(1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <div className="calendar-grid calendar-grid--interactive">
              {DAY_LABELS.map((day) => (
                <span key={day} className="calendar-grid__day">
                  {day}
                </span>
              ))}

              {calendarDays.map(({ date, inCurrentMonth }) => {
                const iso = toISODate(date);
                const isStartSelected = enableStart && startIso === iso;
                const isDueSelected = enableDue && dueIso === iso;
                const isRange =
                  rangeStart &&
                  rangeEnd &&
                  iso > rangeStart &&
                  iso < rangeEnd;

                const classNames = ['calendar-grid__cell'];
                if (!inCurrentMonth) classNames.push('calendar-grid__cell--outside');
                if (iso === todayIso) classNames.push('calendar-grid__cell--today');
                if (isRange) classNames.push('calendar-grid__cell--range');
                if (isStartSelected) classNames.push('calendar-grid__cell--selected-start');
                if (isDueSelected) classNames.push('calendar-grid__cell--selected-due');

                return (
                  <button
                    key={iso}
                    type="button"
                    className={classNames.join(' ')}
                    onClick={() => handleSelectDate(date)}
                    aria-pressed={isStartSelected || isDueSelected}
                    aria-current={iso === todayIso ? 'date' : undefined}
                  >
                    <span className="calendar-grid__number">{date.getDate()}</span>
                  </button>
                );
              })}
            </div>
          </div>

            <div className="board-popover__fields">
              <div className={`date-field${activeField === 'start' ? ' date-field--active' : ''}`}>
                <label className="date-field__label">
                  <input
                    type="checkbox"
                  checked={enableStart}
                  onChange={(event) => handleStartToggle(event.target.checked)}
                />
                <span>Start date</span>
              </label>
              <div className="date-field__inputs date-field__inputs--single">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="M/D/YYYY"
                  value={startInput}
                  onFocus={() => setActiveField('start')}
                  onChange={(event) => handleStartInputChange(event.target.value)}
                  disabled={!enableStart}
                />
              </div>
            </div>

            <div className={`date-field${activeField === 'due' ? ' date-field--active' : ''}`}>
              <label className="date-field__label">
                <input
                  type="checkbox"
                  checked={enableDue}
                  onChange={(event) => handleDueToggle(event.target.checked)}
                />
                <span>Due date</span>
              </label>
              <div className="date-field__inputs date-field__inputs--dual">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="M/D/YYYY"
                  value={dueInput}
                  onFocus={() => setActiveField('due')}
                  onChange={(event) => handleDueInputChange(event.target.value)}
                  disabled={!enableDue}
                />
                <input
                  type="time"
                  value={dueTime}
                  onChange={(event) => setDueTime(event.target.value)}
                  disabled={!enableDue}
                  step={60}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="board-form-actions board-popover__footer">
          <button
            type="button"
            className="board-btn board-btn--primary"
            onClick={() => onSave(enableStart ? start : '', enableDue ? combineDateAndTime(due, dueTime) : '')}
          >
            Save
          </button>
          <button type="button" className="board-btn board-btn--ghost" onClick={handleRemove}>
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default DatesPanel;
