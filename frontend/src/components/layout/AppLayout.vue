<template>
  <div class="flex min-h-screen bg-gray-50">
    <Sidebar :collapsed="sidebarCollapsed" @toggle="sidebarCollapsed = !sidebarCollapsed" />
    <div class="flex flex-1 flex-col" :class="sidebarCollapsed ? 'ml-0 md:ml-16' : 'ml-0 md:ml-64'">
      <!-- Topbar -->
      <header class="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 shadow-sm md:px-6">
        <button class="md:hidden" @click="sidebarCollapsed = !sidebarCollapsed">
          <Bars3Icon class="h-6 w-6 text-gray-600" />
        </button>
        <div class="flex-1" />
        <div class="flex items-center gap-4">
          <TimerWidget />
          <div class="relative" ref="dropdownRef">
            <button
              @click="showDropdown = !showDropdown"
              class="flex items-center gap-2 rounded-lg px-3 py-1.5 hover:bg-gray-100 transition"
            >
              <div class="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-sm font-medium text-white">
                {{ authStore.initials }}
              </div>
              <span class="hidden text-sm font-medium text-gray-700 md:block">{{ authStore.fullName }}</span>
            </button>
            <div
              v-if="showDropdown"
              class="absolute right-0 mt-2 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
            >
              <router-link to="/settings" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" @click="showDropdown = false">Settings</router-link>
              <button @click="handleLogout" class="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">Logout</button>
            </div>
          </div>
        </div>
      </header>

      <!-- Mobile overlay -->
      <div v-if="!sidebarCollapsed" class="fixed inset-0 z-30 bg-black/50 md:hidden" @click="sidebarCollapsed = true" />

      <!-- Main content -->
      <main class="flex-1 p-4 md:p-6">
        <router-view />
      </main>
    </div>
    <Toast />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { Bars3Icon } from '@heroicons/vue/24/outline';
import Sidebar from './Sidebar.vue';
import TimerWidget from '../timer/TimerWidget.vue';
import Toast from '../ui/Toast.vue';
import { useAuthStore } from '../../stores/auth';
import { useTimerStore } from '../../stores/timer';

const authStore = useAuthStore();
const timerStore = useTimerStore();
const router = useRouter();
const sidebarCollapsed = ref(false);
const showDropdown = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);

function handleClickOutside(e: MouseEvent) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) {
    showDropdown.value = false;
  }
}

function handleLogout() {
  authStore.logout();
  router.push('/login');
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  timerStore.fetchRunning();
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>
