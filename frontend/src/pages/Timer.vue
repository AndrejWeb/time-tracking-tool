<template>
  <div>
    <h1 class="mb-6 text-2xl font-bold text-gray-900">Timer</h1>

    <!-- Timer Display -->
    <div class="mb-6 rounded-xl border border-gray-200 bg-white p-8 shadow-sm text-center">
      <div class="mb-6 font-mono text-6xl font-bold text-gray-900 tracking-wider">
        {{ timerStore.isRunning ? timerStore.formatted : localTimer }}
      </div>

      <div class="mx-auto mb-6 max-w-md space-y-3">
        <select
          v-model="form.projectId"
          :disabled="timerStore.isRunning"
          class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none disabled:bg-gray-50"
        >
          <option :value="0">Select Project</option>
          <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
        <input
          v-model="form.description"
          :disabled="timerStore.isRunning"
          type="text"
          placeholder="What are you working on?"
          class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none disabled:bg-gray-50"
        />
      </div>

      <button
        v-if="!timerStore.isRunning"
        @click="handleStart"
        :disabled="!form.projectId"
        class="inline-flex items-center gap-2 rounded-full bg-success-600 px-8 py-3 text-base font-semibold text-white hover:bg-success-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <PlayIcon class="h-5 w-5" />
        Start
      </button>
      <button
        v-else
        @click="handleStop"
        class="inline-flex items-center gap-2 rounded-full bg-danger-600 px-8 py-3 text-base font-semibold text-white hover:bg-danger-700 transition"
      >
        <StopIcon class="h-5 w-5" />
        Stop
      </button>
    </div>

    <!-- Quick Manual Entry -->
    <div class="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 class="mb-4 text-base font-semibold text-gray-900">Quick Manual Entry</h3>
      <form @submit.prevent="handleManualEntry" class="grid grid-cols-1 gap-3 sm:grid-cols-6">
        <select
          v-model="manual.projectId"
          required
          class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none sm:col-span-1"
        >
          <option :value="0" disabled>Project</option>
          <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
        <input
          v-model="manual.description"
          type="text"
          placeholder="Description"
          class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none sm:col-span-2"
        />
        <input
          v-model="manual.startTime"
          type="datetime-local"
          required
          class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
        />
        <input
          v-model="manual.endTime"
          type="datetime-local"
          required
          class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
        />
        <button
          type="submit"
          :disabled="manualLoading"
          class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition disabled:opacity-50"
        >
          {{ manualLoading ? 'Adding...' : 'Add Entry' }}
        </button>
      </form>
    </div>

    <!-- Today's Entries -->
    <div class="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div class="border-b border-gray-200 px-5 py-4">
        <h3 class="text-base font-semibold text-gray-900">Today's Entries</h3>
      </div>
      <LoadingSpinner v-if="entriesLoading" />
      <div v-else-if="!todayEntries.length" class="p-8 text-center text-sm text-gray-400">No entries today</div>
      <div v-else class="divide-y divide-gray-100">
        <div v-for="entry in todayEntries" :key="entry.id" class="flex items-center gap-4 px-5 py-3">
          <div class="h-2.5 w-2.5 rounded-full flex-shrink-0" :style="{ backgroundColor: entry.project?.color || '#94a3b8' }" />
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium text-gray-900 truncate">{{ entry.description || 'No description' }}</p>
            <p class="text-xs text-gray-500">{{ entry.project?.name || 'No project' }}</p>
          </div>
          <div class="text-right">
            <p class="text-sm font-medium text-gray-900">{{ formatDuration(entry.duration || 0) }}</p>
            <p class="text-xs text-gray-500">
              {{ dayjs(entry.startTime).format('h:mm A') }}
              <template v-if="entry.endTime"> - {{ dayjs(entry.endTime).format('h:mm A') }}</template>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { PlayIcon, StopIcon } from '@heroicons/vue/24/solid';
import { useTimerStore } from '../stores/timer';
import { useToast } from '../composables/useToast';
import apiClient from '../api/client';
import type { Project, TimeEntry } from '../types';
import LoadingSpinner from '../components/ui/LoadingSpinner.vue';
import dayjs from 'dayjs';

const timerStore = useTimerStore();
const toast = useToast();

const localTimer = ref('00:00:00');
const projects = ref<Project[]>([]);
const todayEntries = ref<TimeEntry[]>([]);
const entriesLoading = ref(true);
const manualLoading = ref(false);

const form = reactive({ projectId: 0, description: '' });
const manual = reactive({
  projectId: 0,
  description: '',
  startTime: '',
  endTime: '',
});

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

async function handleStart() {
  try {
    await timerStore.start(form.projectId, form.description);
    toast.success('Timer started');
  } catch {
    toast.error('Failed to start timer');
  }
}

async function handleStop() {
  try {
    await timerStore.stop();
    toast.success('Timer stopped');
    loadTodayEntries();
  } catch {
    toast.error('Failed to stop timer');
  }
}

async function handleManualEntry() {
  if (!manual.projectId) return;
  manualLoading.value = true;
  try {
    await apiClient.post('/time-entries', {
      projectId: manual.projectId,
      description: manual.description || undefined,
      startTime: new Date(manual.startTime).toISOString(),
      endTime: new Date(manual.endTime).toISOString(),
      billable: true,
    });
    toast.success('Entry added');
    manual.description = '';
    manual.startTime = '';
    manual.endTime = '';
    loadTodayEntries();
  } catch {
    toast.error('Failed to add entry');
  } finally {
    manualLoading.value = false;
  }
}

async function loadTodayEntries() {
  entriesLoading.value = true;
  try {
    const today = dayjs().format('YYYY-MM-DD');
    const res = await apiClient.get('/time-entries', {
      params: { startDate: today, endDate: today, limit: 50 },
    });
    todayEntries.value = res.data.data || res.data;
  } catch {
    // empty
  } finally {
    entriesLoading.value = false;
  }
}

onMounted(async () => {
  try {
    const res = await apiClient.get('/projects', { params: { status: 'ACTIVE', limit: 100 } });
    projects.value = res.data.data || res.data;
  } catch {
    // empty
  }
  loadTodayEntries();
});
</script>
