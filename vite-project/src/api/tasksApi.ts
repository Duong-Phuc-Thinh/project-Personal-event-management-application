import axiosInstance from './axiosInstance';

export interface TaskEntity {
  id: number;
  listId: number;
  title: string;
  description: string;
  completed: boolean;
  labels: string[];
  startDate?: string | null;
  dueDate?: string | null;
}

export const tasksApi = {
  async getByLists(listIds: number[]) {
    if (!listIds.length) return [];
    const params = new URLSearchParams();
    listIds.forEach((id) => params.append('listId', String(id)));
    const response = await axiosInstance.get<TaskEntity[]>(`/tasks?${params.toString()}`);
    return response.data;
  },

  async create(payload: Omit<TaskEntity, 'id'>) {
    const response = await axiosInstance.post<TaskEntity>('/tasks', payload);
    return response.data;
  },

  async update(taskId: number, payload: Partial<Omit<TaskEntity, 'id'>>) {
    const response = await axiosInstance.patch<TaskEntity>(`/tasks/${taskId}`, payload);
    return response.data;
  },

  async remove(taskId: number) {
    await axiosInstance.delete(`/tasks/${taskId}`);
  },
};
