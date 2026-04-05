<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">{{ isEdit ? 'Edit Project' : 'New Project' }}</h1>
    </div>

    <div class="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <LoadingSpinner v-if="pageLoading" />
      <form v-else @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="errorMessage" class="rounded-lg bg-danger-50 p-3 text-sm text-danger-700">{{ errorMessage }}</div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Name *</label>
          <input
            v-model="form.name"
            type="text"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Description</label>
          <textarea
            v-model="form.description"
            rows="3"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          />
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Client</label>
            <select
              v-model="form.clientId"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            >
              <option :value="null">No client</option>
              <option v-for="c in clients" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Status</label>
            <select
              v-model="form.status"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            >
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Color</label>
            <div class="flex items-center gap-2">
              <input
                v-model="form.color"
                type="color"
                class="h-9 w-12 cursor-pointer rounded border border-gray-300"
              />
              <input
                v-model="form.color"
                type="text"
                class="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Hourly Rate ($)</label>
            <input
              v-model.number="form.hourlyRate"
              type="number"
              step="0.01"
              min="0"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Budget Hours</label>
            <input
              v-model.number="form.budgetHours"
              type="number"
              min="0"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Start Date</label>
            <input
              v-model="form.startDate"
              type="date"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">End Date</label>
          <input
            v-model="form.endDate"
            type="date"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none sm:max-w-[50%]"
          />
        </div>

        <!-- Members -->
        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Members</label>
          <div class="flex flex-wrap gap-2 mb-2">
            <span
              v-for="member in form.members"
              :key="member.id"
              class="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700"
            >
              {{ member.firstName }} {{ member.lastName }}
              <button @click="removeMember(member.id)" type="button" class="hover:text-primary-900">×</button>
            </span>
          </div>
          <select
            @change="addMember($event)"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          >
            <option value="">Add a member...</option>
            <option
              v-for="u in availableUsers"
              :key="u.id"
              :value="u.id"
            >
              {{ u.firstName }} {{ u.lastName }}
            </option>
          </select>
        </div>

        <div class="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
          <router-link
            to="/projects"
            class="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </router-link>
          <button
            type="submit"
            :disabled="saving"
            class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition disabled:opacity-50"
          >
            {{ saving ? 'Saving...' : isEdit ? 'Update Project' : 'Create Project' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import apiClient, { stripEmpty } from '../../api/client';
import type { Client, User } from '../../types';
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
const clients = ref<Client[]>([]);
const users = ref<User[]>([]);

const form = reactive({
  name: '',
  description: '',
  clientId: null as number | null,
  color: '#4f46e5',
  status: 'ACTIVE' as 'ACTIVE' | 'COMPLETED' | 'ARCHIVED',
  budgetHours: null as number | null,
  hourlyRate: null as number | null,
  startDate: '',
  endDate: '',
  members: [] as User[],
});

const availableUsers = computed(() =>
  users.value.filter((u) => !form.members.some((m) => m.id === u.id))
);

function addMember(event: Event) {
  const select = event.target as HTMLSelectElement;
  const userId = Number(select.value);
  if (!userId) return;
  const user = users.value.find((u) => u.id === userId);
  if (user) form.members.push(user);
  select.value = '';
}

function removeMember(id: number) {
  form.members = form.members.filter((m) => m.id !== id);
}

async function handleSubmit() {
  errorMessage.value = '';
  saving.value = true;
  try {
    const payload = stripEmpty({
      name: form.name,
      description: form.description,
      clientId: form.clientId,
      color: form.color,
      status: form.status,
      budgetHours: form.budgetHours,
      hourlyRate: form.hourlyRate,
      startDate: form.startDate,
      endDate: form.endDate,
      memberIds: form.members.map((m) => m.id),
    });

    if (isEdit.value) {
      await apiClient.put(`/projects/${route.params.id}`, payload);
      toast.success('Project updated');
    } else {
      await apiClient.post('/projects', payload);
      toast.success('Project created');
    }
    router.push('/projects');
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } };
    errorMessage.value = error.response?.data?.message || 'Failed to save project';
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  try {
    const [clientsRes, usersRes] = await Promise.all([
      apiClient.get('/clients', { params: { limit: 100 } }),
      apiClient.get('/users', { params: { limit: 100 } }).catch(() => ({ data: { data: [] } })),
    ]);
    clients.value = clientsRes.data.data || clientsRes.data;
    users.value = usersRes.data.data || usersRes.data;
  } catch {
    // empty
  }

  if (isEdit.value) {
    pageLoading.value = true;
    try {
      const res = await apiClient.get(`/projects/${route.params.id}`);
      const project = res.data;
      form.name = project.name;
      form.description = project.description || '';
      form.clientId = project.clientId || null;
      form.color = project.color || '#4f46e5';
      form.status = project.status;
      form.budgetHours = project.budgetHours || null;
      form.hourlyRate = project.hourlyRate || null;
      form.startDate = project.startDate ? dayjs(project.startDate).format('YYYY-MM-DD') : '';
      form.endDate = project.endDate ? dayjs(project.endDate).format('YYYY-MM-DD') : '';
      form.members = project.members || [];
    } catch {
      toast.error('Failed to load project');
      router.push('/projects');
    } finally {
      pageLoading.value = false;
    }
  }
});
</script>
