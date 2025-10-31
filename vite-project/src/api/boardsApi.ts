import axiosInstance from './axiosInstance';
import type { Board, SaveBoardPayload } from '../types/board';

const BOARDS_ENDPOINT = '/boards';

export const boardsApi = {
  async getBoards(ownerId: number) {
    const response = await axiosInstance.get<Board[]>(BOARDS_ENDPOINT, { params: { ownerId } });
    return response.data;
  },

  async getBoard(boardId: number) {
    const response = await axiosInstance.get<Board>(`${BOARDS_ENDPOINT}/${boardId}`);
    return response.data;
  },

  async createBoard(ownerId: number, payload: SaveBoardPayload) {
    const response = await axiosInstance.post<Board>(BOARDS_ENDPOINT, {
      workspace: 'Your Workspaces',
      isStarred: false,
      isClosed: false,
      ...payload,
      ownerId,
    });
    return response.data;
  },

  async updateBoard(boardId: number, payload: Partial<SaveBoardPayload>) {
    const response = await axiosInstance.patch<Board>(`${BOARDS_ENDPOINT}/${boardId}`, payload);
    return response.data;
  },

  async deleteBoard(boardId: number) {
    await axiosInstance.delete(`${BOARDS_ENDPOINT}/${boardId}`);
  },
};
