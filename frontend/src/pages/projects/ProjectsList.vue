<template>
  <div>
    <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <h1 class="text-2xl font-bold text-gray-900">Projects</h1>
      <router-link
        to="/projects/new"
        class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
      >
        <PlusIcon class="h-4 w-4" />
        New Project
      </router-link>
    </div>

    <!-- Filters -->
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <input
        v-model="search"
        type="text"
        placeholder="Search projects..."
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
        @input="loadProjects"
      />
      <select
        v-model="statusFilter"
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
        @change="loadProjects"
      >
        <option value="">All Statuses</option>
        <option value="ACTIVE">Active</option>
        <option value="COMPLETED">Completed</option>
        <option value="ARCHIVED">Archived</option>
      </select>
    </div>

    <LoadingSpinner v-if="loading" />
    <EmptyState
      v-else-if="!projects.length"
      title="No projects"
      message="Create your first project to start tracking time."
      :icon="FolderIcon"
    >
      <router-link
        to="/projects/new"
        class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
      >
        <PlusIcon class="h-4 w-4" />
        New Project
      </router-link>
    </EmptyState>

    <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="project in projects"
        :key="project.id"
        class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition cursor-pointer"
        @click="$router.push(`/projects/${project.id}`)"
      >
        <div class="mb-3 flex items-start justify-between">
          <div class="flex items-center gap-2">
            <div class="h-3 w-3 rounded-full" :style="{ backgroundColor: project.color }" />
            <h3 class="font-semibold text-gray-900">{{ project.name }}</h3>
          </div>
          <span
            class="rounded-full px-2 py-0.5 text-xs font-medium"
            :class="statusBadge(project.status)"
          >
            {{ project.status }}
          </span>
        </div>
        <p v-if="project.client" class="mb-3 text-sm text-gray-500">{{ project.client.name }}</p>
        <p v-if="project.description" class="mb-3 text-sm text-gray-600 line-clamp-2">{{ project.description }}</p>
        <div v-if="project.budgetHours" class="mt-3">
          <div class="mb-1 flex items-center justify-between text-xs text-gray-500">
            <span>Budget</span>
            <span>{{ project.budgetHours }}h</span>
          </div>
          <div class="h-2 w-full rounded-full bg-gray-100">
            <div
              class="h-full rounded-full transition-all"
              :class="budgetPercent(project) > 90 ? 'bg-danger-500' : budgetPercent(project) > 70 ? 'bg-warning-500' : 'bg-primary-500'"
              :style="{ width: `${Math.min(budgetPercent(project), 100)}%` }"
            />
          </div>
        </div>
        <div class="mt-4 flex items-center justify-end gap-1">
          <router-link
            :to="`/projects/${project.id}/edit`"
            class="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
            @click.stop
          >
            <PencilIcon class="h-4 w-4" />
          </router-link>
        </div>
      </div>
    </div>

    <div class="mt-4">
      <Pagination :current-page="page" :total="total" :per-page="perPage" @page-change="goToPage" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { PlusIcon, PencilIcon, FolderIcon } from '@heroicons/vue/24/outline';
import apiClient, { stripEmpty } from '../../api/client';
import type { Project } from '../../types';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import Pagination from '../../components/ui/Pagination.vue';
import { useToast } from '../../composables/useToast';

const toast = useToast();
const loading = ref(true);
const projects = ref<Project[]>([]);
const search = ref('');
const statusFilter = ref('');
const page = ref(1);
const total = ref(0);
const perPage = 12;

function statusBadge(status: string) {
  switch (status) {
    case 'ACTIVE': return 'bg-success-50 text-success-700';
    case 'COMPLETED': return 'bg-primary-50 text-primary-700';
    case 'ARCHIVED': return 'bg-gray-100 text-gray-600';
    default: return 'bg-gray-100 text-gray-600';
  }
}

function budgetPercent(_project: Project) {
  // Budget percentage would come from API; use 0 as default
  return 0;
}

async function loadProjects() {
  loading.value = true;
  try {
    const params = stripEmpty({
      page: page.value,
      limit: perPage,
      search: search.value,
      status: statusFilter.value,
    });
    const res = await apiClient.get('/projects', { params });
    if (res.data.data) {
      projects.value = res.data.data;
      total.value = res.data.meta?.total || res.data.data.length;
    } else {
      projects.value = Array.isArray(res.data) ? res.data : [];
      total.value = projects.value.length;
    }
  } catch {
    toast.error('Failed to load projects');
  } finally {
    loading.value = false;
  }
}

function goToPage(p: number) {
  page.value = p;
  loadProjects();
}

onMounted(() => {
  loadProjects();
});
</script>
