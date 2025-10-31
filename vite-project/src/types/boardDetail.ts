export interface BoardLabel {
  id: string;
  name: string;
  color: string;
}

export interface BoardListCard {
  id: number;
  listId: number;
  title: string;
  description: string;
  completed: boolean;
  labels: string[];
  startDate?: string | null;
  dueDate?: string | null;
}

export interface BoardList {
  id: number;
  boardId: number;
  title: string;
  cards: BoardListCard[];
}

export interface BoardCardData {
  id: number;
  title: string;
  background: string;
  color: string;
  workspace: string;
  ownerId: number;
  isStarred?: boolean;
  isClosed?: boolean;
  labels: BoardLabel[];
  lists: BoardList[];
}

export interface CreateListPayload {
  boardId: number;
  title: string;
}

export interface UpdateListPayload {
  id: number;
  title: string;
}

export interface CreateCardPayload {
  listId: number;
  title: string;
  description?: string;
}

export interface UpdateCardPayload {
  id: number;
  listId: number;
  title?: string;
  description?: string;
  completed?: boolean;
  labels?: string[];
  startDate?: string | null;
  dueDate?: string | null;
  targetListId?: number;
  targetPosition?: number;
}
