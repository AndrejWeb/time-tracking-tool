<template>
  <div>
    <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <h1 class="text-2xl font-bold text-gray-900">Time Entries</h1>
      <router-link
        to="/time-entries/new"
        class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
      >
        <PlusIcon class="h-4 w-4" />
        New Entry
      </router-link>
    </div>

    <!-- Filters -->
    <div class="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div>
        <label class="mb-1 block text-xs font-medium text-gray-500">Start Date</label>
        <input
          v-model="filters.startDate"
          type="date"
          class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-primary-500 focus:outline-none"
          @change="loadEntries"
        />
      </div>
      <div>
        <label class="mb-1 block text-xs font-medium text-gray-500">End Date</label>
        <input
          v-model="filters.endDate"
          type="date"
          class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-primary-500 focus:outline-none"
          @change="loadEntries"
        />
      </div>
      <div>
        <label class="mb-1 block text-xs font-medium text-gray-500">Project</label>
        <select
          v-model="filters.projectId"
          class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-primary-500 focus:outline-none"
          @change="loadEntries"
        >
          <option value="">All Projects</option>
          <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </div>
      <div>
        <label class="mb-1 block text-xs font-medium text-gray-500">Billable</label>
        <select
          v-model="filters.billable"
          class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-primary-500 focus:outline-none"
          @change="loadEntries"
        >
          <option value="">All</option>
          <option value="true">Billable</option>
          <option value="false">Non-billable</option>
        </select>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <LoadingSpinner v-if="loading" />
      <template v-else>
        <EmptyState
          v-if="!entries.length"
          title="No time entries"
          message="Start tracking time or create a manual entry."
        >
          <router-link
            to="/time-entries/new"
            class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
          >
            <PlusIcon class="h-4 w-4" />
            New Entry
          </router-link>
        </EmptyState>
        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50">
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Date</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Project</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Description</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Start</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">End</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Duration</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Billable</th>
                <th class="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr v-for="entry in entries" :key="entry.id" class="hover:bg-gray-50 transition">
                <td class="whitespace-nowrap px-4 py-3 text-sm text-gray-900">{{ dayjs(entry.startTime).format('MMM D, YYYY') }}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <div class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: entry.project?.color || '#94a3b8' }" />
                    <span class="text-sm text-gray-900">{{ entry.project?.name || '—' }}</span>
                  </div>
                </td>
                <td class="max-w-[200px] truncate px-4 py-3 text-sm text-gray-600">{{ entry.description || '—' }}</td>
                <td class="whitespace-nowrap px-4 py-3 text-sm text-gray-600">{{ dayjs(entry.startTime).format('h:mm A') }}</td>
                <td class="whitespace-nowrap px-4 py-3 text-sm text-gray-600">{{ entry.endTime ? dayjs(entry.endTime).format('h:mm A') : 'Running' }}</td>
                <td class="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">{{ formatDuration(entry.duration || 0) }}</td>
                <td class="px-4 py-3">
                  <span
                    class="inline-flex rounded-full px-2 py-0.5 text-xs font-medium"
                    :class="entry.billable ? 'bg-success-50 text-success-700' : 'bg-gray-100 text-gray-600'"
                  >
                    {{ entry.billable ? 'Yes' : 'No' }}
                  </span>
                </td>
                <td class="whitespace-nowrap px-4 py-3 text-right">
                  <div class="flex items-center justify-end gap-1">
                    <router-link
                      :to="`/time-entries/${entry.id}/edit`"
                      class="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
                    >
                      <PencilIcon class="h-4 w-4" />
                    </router-link>
                    <button
                      @click="confirmDelete(entry)"
                      class="rounded p-1 text-gray-400 hover:bg-danger-50 hover:text-danger-600 transition"
                    >
                      <TrashIcon class="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>

    <!-- Pagination -->
    <div class="mt-4">
      <Pagination
        :current-page="page"
        :total="total"
        :per-page="perPage"
        @page-change="goToPage"
      />
    </div>

    <ConfirmDialog
      v-model="showDeleteDialog"
      @confirm="handleDelete"
      :loading="deleteLoading"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/vue/24/outline';
import apiClient, { stripEmpty } from '../../api/client';
import type { TimeEntry, Project } from '../../types';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import Pagination from '../../components/ui/Pagination.vue';
import ConfirmDialog from '../../components/ui/ConfirmDialog.vue';
import { useToast } from '../../composables/useToast';
import dayjs from 'dayjs';

const toast = useToast();
const loading = ref(true);
const entries = ref<TimeEntry[]>([]);
const projects = ref<Project[]>([]);
const page = ref(1);
const total = ref(0);
const perPage = 20;

const filters = reactive({
  startDate: '',
  endDate: '',
  projectId: '',
  billable: '',
});

const showDeleteDialog = ref(false);
const deleteLoading = ref(false);
const deleteTarget = ref<TimeEntry | null>(null);

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

async function loadEntries() {
  loading.value = true;
  try {
    const params = stripEmpty({
      page: page.value,
      limit: perPage,
      startDate: filters.startDate,
      endDate: filters.endDate,
      projectId: filters.projectId,
      billable: filters.billable,
    });
    const res = await apiClient.get('/time-entries', { params });
    if (res.data.data) {
      entries.value = res.data.data;
      total.value = res.data.meta?.total || res.data.data.length;
    } else {
      entries.value = Array.isArray(res.data) ? res.data : [];
      total.value = entries.value.length;
    }
  } catch {
    toast.error('Failed to load time entries');
  } finally {
    loading.value = false;
  }
}

function goToPage(p: number) {
  page.value = p;
  loadEntries();
}

function confirmDelete(entry: TimeEntry) {
  deleteTarget.value = entry;
  showDeleteDialog.value = true;
}

async function handleDelete() {
  if (!deleteTarget.value) return;
  deleteLoading.value = true;
  try {
    await apiClient.delete(`/time-entries/${deleteTarget.value.id}`);
    toast.success('Entry deleted');
    showDeleteDialog.value = false;
    loadEntries();
  } catch {
    toast.error('Failed to delete entry');
  } finally {
    deleteLoading.value = false;
  }
}

onMounted(async () => {
  try {
    const res = await apiClient.get('/projects', { params: { limit: 100 } });
    projects.value = res.data.data || res.data;
  } catch {
    // empty
  }
  loadEntries();
});
</script>
