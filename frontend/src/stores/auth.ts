import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import client from '../api/client';
import type { User } from '../types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('token'));
  const loading = ref(false);

  const isAuthenticated = computed(() => !!token.value);
  const fullName = computed(() =>
    user.value ? `${user.value.firstName} ${user.value.lastName}` : ''
  );
  const initials = computed(() =>
    user.value
      ? `${user.value.firstName.charAt(0)}${user.value.lastName.charAt(0)}`.toUpperCase()
      : ''
  );

  async function login(email: string, password: string) {
    loading.value = true;
    try {
      const res = await client.post('/auth/login', { email, password });
      token.value = res.data.token || res.data.access_token;
      localStorage.setItem('token', token.value!);
      await fetchMe();
    } finally {
      loading.value = false;
    }
  }

  async function register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    loading.value = true;
    try {
      const res = await client.post('/auth/register', data);
      token.value = res.data.token || res.data.access_token;
      localStorage.setItem('token', token.value!);
      await fetchMe();
    } finally {
      loading.value = false;
    }
  }

  async function fetchMe() {
    if (!token.value) return;
    try {
      const res = await client.get('/auth/me');
      user.value = res.data;
    } catch (err: unknown) {
      // Clear auth state silently — don't let the 401 interceptor cause redirects during boot
      token.value = null;
      user.value = null;
      localStorage.removeItem('token');
    }
  }

  function logout() {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
  }

  async function updateProfile(data: Partial<User>) {
    const res = await client.put('/auth/profile', data);
    user.value = res.data;
  }

  async function changePassword(currentPassword: string, newPassword: string) {
    await client.put('/auth/password', { currentPassword, newPassword });
  }

  return {
    user,
    token,
    loading,
    isAuthenticated,
    fullName,
    initials,
    login,
    register,
    fetchMe,
    logout,
    updateProfile,
    changePassword,
  };
});
