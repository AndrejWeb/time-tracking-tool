<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">{{ isEdit ? 'Edit Time Entry' : 'New Time Entry' }}</h1>
    </div>

    <div class="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <LoadingSpinner v-if="pageLoading" />
      <form v-else @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="errorMessage" class="rounded-lg bg-danger-50 p-3 text-sm text-danger-700">{{ errorMessage }}</div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Project *</label>
          <select
            v-model="form.projectId"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          >
            <option :value="0" disabled>Select a project</option>
            <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Description</label>
          <textarea
            v-model="form.description"
            rows="3"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            placeholder="What did you work on?"
          />
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Start Time *</label>
            <input
              v-model="form.startTime"
              type="datetime-local"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">End Time *</label>
            <input
              v-model="form.endTime"
              type="datetime-local"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            />
          </div>
        </div>

        <div v-if="calculatedDuration" class="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
          Duration: <span class="font-semibold text-gray-900">{{ calculatedDuration }}</span>
        </div>

        <div class="flex items-center gap-2">
          <input
            v-model="form.billable"
            type="checkbox"
            id="billable"
            class="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          <label for="billable" class="text-sm font-medium text-gray-700">Billable</label>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Tags</label>
          <input
            v-model="form.tagNames"
            type="text"
            placeholder="Comma-separated tags (e.g. design, review)"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          />
        </div>

        <div class="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
          <router-link
            to="/time-entries"
            class="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </router-link>
          <button
            type="submit"
            :disabled="saving"
            class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition disabled:opacity-50"
          >
            {{ saving ? 'Saving...' : isEdit ? 'Update Entry' : 'Create Entry' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import apiClient from '../../api/client';
import type { Project } from '../../types';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';
import { useToast } from '../../composables/useToast';
import dayjs from 'dayjs';

const route = useRoute();
const router = useRouter();
const toast = useToast();

const isEdit = computed(() => !!route.params.id);
const pageLoading = ref(false);
const saving = ref(false);
const errorMessage = ref('');
const projects = ref<Project[]>([]);

const form = reactive({
  projectId: 0,
  description: '',
  startTime: '',
  endTime: '',
  billable: true,
  tagNames: '',
});

const calculatedDuration = computed(() => {
  if (!form.startTime || !form.endTime) return '';
  const start = new Date(form.startTime).getTime();
  const end = new Date(form.endTime).getTime();
  if (end <= start) return '';
  const seconds = Math.floor((end - start) / 1000);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
});

async function handleSubmit() {
  errorMessage.value = '';
  if (!form.projectId) {
    errorMessage.value = 'Please select a project';
    return;
  }
  saving.value = true;
  try {
    const payload: Record<string, unknown> = {
      projectId: form.projectId,
      description: form.description || undefined,
      startTime: new Date(form.startTime).toISOString(),
      endTime: new Date(form.endTime).toISOString(),
      billable: form.billable,
    };
    if (form.tagNames.trim()) {
      payload.tags = form.tagNames.split(',').map((t) => t.trim()).filter(Boolean);
    }

    if (isEdit.value) {
      await apiClient.put(`/time-entries/${route.params.id}`, payload);
      toast.success('Entry updated');
    } else {
      await apiClient.post('/time-entries', payload);
      toast.success('Entry created');
    }
    router.push('/time-entries');
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } };
    errorMessage.value = error.response?.data?.message || 'Failed to save entry';
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  try {
    const res = await apiClient.get('/projects', { params: { limit: 100 } });
    projects.value = res.data.data || res.data;
  } catch {
    // empty
  }

  if (isEdit.value) {
    pageLoading.value = true;
    try {
      const res = await apiClient.get(`/time-entries/${route.params.id}`);
      const entry = res.data;
      form.projectId = entry.projectId;
      form.description = entry.description || '';
      form.startTime = dayjs(entry.startTime).format('YYYY-MM-DDTHH:mm');
      form.endTime = entry.endTime ? dayjs(entry.endTime).format('YYYY-MM-DDTHH:mm') : '';
      form.billable = entry.billable;
      form.tagNames = entry.tags?.map((t: { name: string }) => t.name).join(', ') || '';
    } catch {
      toast.error('Failed to load entry');
      router.push('/time-entries');
    } finally {
      pageLoading.value = false;
    }
  }
});
</script>
