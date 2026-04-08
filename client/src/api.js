import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:4000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function loginUser(credentials) {
  return API.post('/auth/login', credentials).then((res) => res.data);
}

export async function signupUser(data) {
  return API.post('/auth/signup', data).then((res) => res.data);
}

export async function fetchMe() {
  return API.get('/auth/me').then((res) => res.data);
}

export async function getChats() {
  return API.get('/users/chats').then((res) => res.data);
}

export async function getContacts(query) {
  return API.get('/users/contacts').then((res) => res.data);
}

export async function searchUsers(query) {
  return API.get('/users/search', { params: { q: query } }).then((res) => res.data);
}

export async function addContact(contactId) {
  return API.post('/chats/contacts', { contactId }).then((res) => res.data);
}

export async function createDirectChat(userId) {
  return API.post('/chats/direct', { userId }).then((res) => res.data);
}

export async function createGroupChat(data) {
  return API.post('/chats/group', data).then((res) => res.data);
}

export async function sendMessage(data) {
  return API.post('/messages', data).then((res) => res.data);
}

export async function getMessages(chatId) {
  return API.get(`/chats/${chatId}/messages`).then((res) => res.data);
}

export async function registerFcmToken(token) {
  return API.post('/users/token', { token }).then((res) => res.data);
}

export async function uploadMedia(file) {
  const form = new FormData();
  form.append('file', file);
  return API.post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then((res) => res.data);
}

export default API;
