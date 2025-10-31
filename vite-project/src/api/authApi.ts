import axiosInstance from './axiosInstance';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface User {
  id: number;
  name?: string;
  email: string;
  password: string;
}

const USERS_ENDPOINT = '/users';

const normaliseEmail = (email: string) => email.trim().toLowerCase();

const fetchUsersByEmail = async (email: string) => {
  const response = await axiosInstance.get<User[]>(USERS_ENDPOINT, {
    params: { email: normaliseEmail(email) },
  });
  return response.data;
};

export const authApi = {
  async register(payload: RegisterPayload) {
    const response = await axiosInstance.post<User>(USERS_ENDPOINT, {
      ...payload,
      email: normaliseEmail(payload.email),
    });
    return response.data;
  },

  async findByEmail(email: string) {
    const users = await fetchUsersByEmail(email);
    return users[0] ?? null;
  },

  async login(payload: LoginPayload) {
    const users = await fetchUsersByEmail(payload.email);
    return users.find((user) => user.password === payload.password) ?? null;
  },

  async getUserById(userId: number) {
    const response = await axiosInstance.get<User>(`${USERS_ENDPOINT}/${userId}`);
    return response.data;
  },
};
