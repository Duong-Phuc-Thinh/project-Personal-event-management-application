export interface Board {
  id: number;
  title: string;
  background: string;
  color: string;
  workspace: string;
  isStarred: boolean;
  isClosed: boolean;
  ownerId: number;
  labels?: Array<{
    id: string;
    name: string;
    color: string;
  }>;
}

export type BoardFilter = 'workspace' | 'starred' | 'closed';

export interface SaveBoardPayload {
  title: string;
  background: string;
  color: string;
  workspace?: string;
  isStarred?: boolean;
  isClosed?: boolean;
}
