<template>
  <div>
    <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <h1 class="text-2xl font-bold text-gray-900">Clients</h1>
      <router-link
        to="/clients/new"
        class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
      >
        <PlusIcon class="h-4 w-4" />
        New Client
      </router-link>
    </div>

    <!-- Search -->
    <div class="mb-4">
      <input
        v-model="search"
        type="text"
        placeholder="Search clients..."
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
        @input="loadClients"
      />
    </div>

    <div class="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <LoadingSpinner v-if="loading" />
      <EmptyState
        v-else-if="!clients.length"
        title="No clients"
        message="Add your first client to organize your projects."
        :icon="UserGroupIcon"
      >
        <router-link
          to="/clients/new"
          class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
        >
          <PlusIcon class="h-4 w-4" />
          New Client
        </router-link>
      </EmptyState>
      <div v-else class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-200 bg-gray-50">
              <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Name</th>
              <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Company</th>
              <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Email</th>
              <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Projects</th>
              <th class="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr
              v-for="client in clients"
              :key="client.id"
              class="hover:bg-gray-50 transition cursor-pointer"
              @click="$router.push(`/clients/${client.id}`)"
            >
              <td class="px-4 py-3 text-sm font-medium text-gray-900">{{ client.name }}</td>
              <td class="px-4 py-3 text-sm text-gray-600">{{ client.company || '—' }}</td>
              <td class="px-4 py-3 text-sm text-gray-600">{{ client.email || '—' }}</td>
              <td class="px-4 py-3 text-sm text-gray-600">{{ client.projects?.length || 0 }}</td>
              <td class="whitespace-nowrap px-4 py-3 text-right" @click.stop>
                <div class="flex items-center justify-end gap-1">
                  <router-link
                    :to="`/clients/${client.id}/edit`"
                    class="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
                  >
                    <PencilIcon class="h-4 w-4" />
                  </router-link>
                  <button
                    @click="confirmDelete(client)"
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
    </div>

    <div class="mt-4">
      <Pagination :current-page="page" :total="total" :per-page="perPage" @page-change="goToPage" />
    </div>

    <ConfirmDialog
      v-model="showDeleteDialog"
      title="Delete Client"
      message="Are you sure you want to delete this client? All associated data may be affected."
      @confirm="handleDelete"
      :loading="deleteLoading"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { PlusIcon, PencilIcon, TrashIcon, UserGroupIcon } from '@heroicons/vue/24/outline';
import apiClient, { stripEmpty } from '../../api/client';
import type { Client } from '../../types';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import Pagination from '../../components/ui/Pagination.vue';
import ConfirmDialog from '../../components/ui/ConfirmDialog.vue';
import { useToast } from '../../composables/useToast';

const toast = useToast();
const loading = ref(true);
const clients = ref<Client[]>([]);
const search = ref('');
const page = ref(1);
const total = ref(0);
const perPage = 20;

const showDeleteDialog = ref(false);
const deleteLoading = ref(false);
const deleteTarget = ref<Client | null>(null);

async function loadClients() {
  loading.value = true;
  try {
    const params = stripEmpty({
      page: page.value,
      limit: perPage,
      search: search.value,
    });
    const res = await apiClient.get('/clients', { params });
    if (res.data.data) {
      clients.value = res.data.data;
      total.value = res.data.meta?.total || res.data.data.length;
    } else {
      clients.value = Array.isArray(res.data) ? res.data : [];
      total.value = clients.value.length;
    }
  } catch {
    toast.error('Failed to load clients');
  } finally {
    loading.value = false;
  }
}

function goToPage(p: number) {
  page.value = p;
  loadClients();
}

function confirmDelete(client: Client) {
  deleteTarget.value = client;
  showDeleteDialog.value = true;
}

async function handleDelete() {
  if (!deleteTarget.value) return;
  deleteLoading.value = true;
  try {
    await apiClient.delete(`/clients/${deleteTarget.value.id}`);
    toast.success('Client deleted');
    showDeleteDialog.value = false;
    loadClients();
  } catch {
    toast.error('Failed to delete client');
  } finally {
    deleteLoading.value = false;
  }
}

onMounted(() => {
  loadClients();
});
</script>
