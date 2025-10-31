import Swal from 'sweetalert2';
import type { BoardLabel, BoardListCard } from '../../types/boardDetail';

export const formatISODate = (value?: string) => {
  if (!value) return '';
  const directPart = value.split('T')[0];
  if (directPart) {
    const sanitised = directPart.trim();
    if (sanitised) return sanitised;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

export const evaluateDue = (card: BoardListCard) => {
  if (!card.dueDate) return 'none';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(card.dueDate);
  due.setHours(0, 0, 0, 0);
  if (due < today) return 'overdue';
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (due.getTime() === tomorrow.getTime() || due.getTime() === today.getTime()) return 'next-day';
  return 'future';
};

export interface FilterState {
  keyword: string;
  status: 'all' | 'complete' | 'incomplete';
  due: 'all' | 'no-date' | 'overdue' | 'next-day';
  labels: string[];
}

export const defaultFilters: FilterState = {
  keyword: '',
  status: 'all',
  due: 'all',
  labels: [],
};

export const createDefaultFilters = (): FilterState => ({ ...defaultFilters, labels: [] });

export const isDefaultFilters = (filters: FilterState) =>
  filters.keyword === '' &&
  filters.status === 'all' &&
  filters.due === 'all' &&
  filters.labels.length === 0;

export const cardMatchesFilters = (card: BoardListCard, filters: FilterState) => {
  const keyword = filters.keyword.trim().toLowerCase();
  if (
    keyword &&
    !card.title.toLowerCase().includes(keyword) &&
    !(card.description ?? '').toLowerCase().includes(keyword)
  ) {
    return false;
  }

  if (filters.status === 'complete' && !card.completed) return false;
  if (filters.status === 'incomplete' && card.completed) return false;

  const dueStatus = evaluateDue(card);
  if (filters.due === 'no-date' && (card.startDate || card.dueDate)) return false;
  if (filters.due === 'overdue' && dueStatus !== 'overdue') return false;
  if (filters.due === 'next-day' && dueStatus !== 'next-day') return false;

  if (filters.labels.length && !filters.labels.some((label) => card.labels.includes(label))) {
    return false;
  }

  return true;
};

export const confirmDeletion = async ({
  title,
  text,
  confirmButtonText,
}: {
  title: string;
  text: string;
  confirmButtonText: string;
}) => {
  const result = await Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#0c66e4',
    cancelButtonColor: '#d33',
    reverseButtons: true,
  });

  return result.isConfirmed;
};

export const findLabel = (labels: BoardLabel[], labelId: string) =>
  labels.find((label) => label.id === labelId);
