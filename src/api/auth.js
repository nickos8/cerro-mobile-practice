import { api } from './client';

const post = async (path, body) => (await api.post(path, body)).data;

export const login = (email, password) => post('/api/login', { email, password }); // { token, user }
export const signUp = (form) => post('/api/sign-up', form);
export const forgotPassword = (email) => post('/api/forgot-password', { email });
export const changePassword = (current_password, new_password) =>
  post('/api/change-password', { current_password, new_password });
