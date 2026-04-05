<template>
  <div>
    <LoadingSpinner v-if="loading" />
    <template v-else-if="project">
      <!-- Header -->
      <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-3">
          <div class="h-4 w-4 rounded-full" :style="{ backgroundColor: project.color }" />
          <h1 class="text-2xl font-bold text-gray-900">{{ project.name }}</h1>
          <span
            class="rounded-full px-2.5 py-0.5 text-xs font-medium"
            :class="statusBadge(project.status)"
          >
            {{ project.status }}
          </span>
        </div>
        <router-link
          :to="`/projects/${project.id}/edit`"
          class="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
        >
          <PencilIcon class="h-4 w-4" />
          Edit
        </router-link>
      </div>

      <!-- Info -->
      <div class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm font-medium text-gray-500">Total Hours</p>
          <p class="mt-1 text-2xl font-bold text-gray-900">{{ formatHours(stats.totalHours) }}</p>
        </div>
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm font-medium text-gray-500">Budget Used</p>
          <p class="mt-1 text-2xl font-bold text-gray-900">{{ project.budgetHours ? `${Math.round(stats.totalHours / project.budgetHours * 100)}%` : 'N/A' }}</p>
        </div>
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm font-medium text-gray-500">Billable Amount</p>
          <p class="mt-1 text-2xl font-bold text-gray-900">${{ stats.billableAmount.toFixed(2) }}</p>
        </div>
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm font-medium text-gray-500">Client</p>
          <p class="mt-1 text-lg font-semibold text-gray-900">{{ project.client?.name || 'None' }}</p>
        </div>
      </div>

      <div v-if="project.description" class="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 class="mb-2 text-sm font-semibold text-gray-500">Description</h3>
        <p class="text-sm text-gray-700">{{ project.description }}</p>
      </div>

      <!-- Members -->
      <div v-if="project.members?.length" class="mb-6 rounded-xl border border-gray-200 bg-white shadow-sm">
        <div class="border-b border-gray-200 px-5 py-4">
          <h3 class="text-base font-semibold text-gray-900">Members</h3>
        </div>
        <div class="divide-y divide-gray-100">
          <div v-for="member in project.members" :key="member.id" class="flex items-center gap-3 px-5 py-3">
            <div class="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-xs font-medium text-primary-700">
              {{ member.firstName.charAt(0) }}{{ member.lastName.charAt(0) }}
            </div>
            <div>
              <p class="text-sm font-medium text-gray-900">{{ member.firstName }} {{ member.lastName }}</p>
              <p class="text-xs text-gray-500">{{ member.email }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Time Entries -->
      <div class="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div class="border-b border-gray-200 px-5 py-4">
          <h3 class="text-base font-semibold text-gray-900">Recent Time Entries</h3>
        </div>
        <div v-if="!entries.length" class="p-8 text-center text-sm text-gray-400">No entries yet</div>
        <div v-else class="divide-y divide-gray-100">
          <div v-for="entry in entries" :key="entry.id" class="flex items-center gap-4 px-5 py-3">
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium text-gray-900 truncate">{{ entry.description || 'No description' }}</p>
              <p class="text-xs text-gray-500">{{ entry.user?.firstName }} {{ entry.user?.lastName }}</p>
            </div>
            <div class="text-right">
              <p class="text-sm font-medium text-gray-900">{{ formatDuration(entry.duration || 0) }}</p>
              <p class="text-xs text-gray-500">{{ dayjs(entry.startTime).format('MMM D') }}</p>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { PencilIcon } from '@heroicons/vue/24/outline';
import apiClient from '../../api/client';
import type { Project, TimeEntry } from '../../types';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';
import dayjs from 'dayjs';

const route = useRoute();
const loading = ref(true);
const project = ref<Project | null>(null);
const entries = ref<TimeEntry[]>([]);
const stats = reactive({ totalHours: 0, billableAmount: 0 });

function statusBadge(status: string) {
  switch (status) {
    case 'ACTIVE': return 'bg-success-50 text-success-700';
    case 'COMPLETED': return 'bg-primary-50 text-primary-700';
    case 'ARCHIVED': return 'bg-gray-100 text-gray-600';
    default: return 'bg-gray-100 text-gray-600';
  }
}

function formatHours(hours: number) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

onMounted(async () => {
  try {
    const [projectRes, entriesRes] = await Promise.all([
      apiClient.get(`/projects/${route.params.id}`),
      apiClient.get('/time-entries', { params: { projectId: route.params.id, limit: 10 } }),
    ]);
    project.value = projectRes.data;
    entries.value = entriesRes.data.data || entriesRes.data;

    // Calculate stats from entries
    const allEntries = entries.value;
    const totalSeconds = allEntries.reduce((sum, e) => sum + (e.duration || 0), 0);
    stats.totalHours = totalSeconds / 3600;
    const billableSeconds = allEntries.filter((e) => e.billable).reduce((sum, e) => sum + (e.duration || 0), 0);
    const rate = project.value?.hourlyRate || 0;
    stats.billableAmount = (billableSeconds / 3600) * rate;
  } catch {
    // empty
  } finally {
    loading.value = false;
  }
});
</script>
