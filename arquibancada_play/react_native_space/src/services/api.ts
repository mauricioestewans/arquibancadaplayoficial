import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Atualize para o seu IP atual da rede local
const API_URL = 'http://192.168.1.12:3000'; 

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  config.headers = config.headers || {};
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: async (data: any) => (await api.post('/auth/login', data)).data,
  register: async (data: any) => (await api.post('/auth/register', data)).data,
  getMe: async () => (await api.get('/auth/me')).data,
  updateProfile: async (data: any) => (await api.put('/auth/profile', data)).data,
};

export const songsAPI = {
  getAll: async () => (await api.get('/songs')).data,
  getTop: async (limit?: number) => (await api.get(`/songs/top${limit ? `?limit=${limit}` : ''}`)).data,
  getById: async (id: string) => (await api.get(`/songs/${id}`)).data,
  registerPlay: async (id: string) => (await api.post(`/songs/${id}/play`)).data,
};

export const favoritesAPI = {
  getAll: async () => (await api.get('/favorites')).data,
  add: async (songId: string) => (await api.post('/favorites', { songId })).data,
  remove: async (songId: string) => (await api.delete(`/favorites/${songId}`)).data,
  check: async (songId: string) => (await api.get(`/favorites/check/${songId}`)).data,
};

export const teamsAPI = {
  getAll: async () => (await api.get('/teams')).data,
  getById: async (id: string) => (await api.get(`/teams/${id}`)).data,
  getSongs: async (id: string) => (await api.get(`/teams/${id}/songs`)).data,
};

export const playlistsAPI = {
  getAll: async () => (await api.get('/playlists')).data,
  getById: async (id: string) => (await api.get(`/playlists/${id}`)).data,
  create: async (data: any) => (await api.post('/playlists', data)).data,
  update: async (id: string, data: any) => (await api.put(`/playlists/${id}`, data)).data,
  remove: async (id: string) => (await api.delete(`/playlists/${id}`)).data,
  addSong: async (id: string, songId: string) => (await api.post(`/playlists/${id}/songs`, { songId })).data,
  removeSong: async (id: string, songId: string) => (await api.delete(`/playlists/${id}/songs/${songId}`)).data,
};

export const homeAPI = {
  getData: async () => (await api.get('/home')).data,
};

export const searchAPI = {
  search: async (query: string) => (await api.get(`/search?q=${query}`)).data,
};

export const historyAPI = {
  getAll: async (params?: { limit?: number }) => {
    const query = params?.limit ? `?limit=${params.limit}` : '';
    return (await api.get(`/history${query}`)).data;
  },
};