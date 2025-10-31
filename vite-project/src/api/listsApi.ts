import axiosInstance from './axiosInstance';

export interface ListEntity {
  id: number;
  boardId: number;
  title: string;
}

export const listsApi = {
  async getByBoard(boardId: number) {
    const response = await axiosInstance.get<ListEntity[]>('/lists', { params: { boardId } });
    return response.data;
  },

  async create(payload: { boardId: number; title: string }) {
    const response = await axiosInstance.post<ListEntity>('/lists', payload);
    return response.data;
  },

  async update(listId: number, payload: { title: string }) {
    const response = await axiosInstance.patch<ListEntity>(`/lists/${listId}`, payload);
    return response.data;
  },

  async remove(listId: number) {
    await axiosInstance.delete(`/lists/${listId}`);
  },
};
