<template>
  <div>
    <LoadingSpinner v-if="loading" />
    <template v-else-if="clientData">
      <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 class="text-2xl font-bold text-gray-900">{{ clientData.name }}</h1>
        <router-link
          :to="`/clients/${clientData.id}/edit`"
          class="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
        >
          <PencilIcon class="h-4 w-4" />
          Edit
        </router-link>
      </div>

      <!-- Client Info -->
      <div class="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p class="text-xs font-medium text-gray-500">Company</p>
            <p class="mt-1 text-sm text-gray-900">{{ clientData.company || '—' }}</p>
          </div>
          <div>
            <p class="text-xs font-medium text-gray-500">Email</p>
            <p class="mt-1 text-sm text-gray-900">{{ clientData.email || '—' }}</p>
          </div>
          <div>
            <p class="text-xs font-medium text-gray-500">Phone</p>
            <p class="mt-1 text-sm text-gray-900">{{ clientData.phone || '—' }}</p>
          </div>
          <div>
            <p class="text-xs font-medium text-gray-500">Address</p>
            <p class="mt-1 text-sm text-gray-900">{{ clientData.address || '—' }}</p>
          </div>
        </div>
        <div v-if="clientData.notes" class="mt-4 border-t border-gray-100 pt-4">
          <p class="text-xs font-medium text-gray-500">Notes</p>
          <p class="mt-1 text-sm text-gray-700">{{ clientData.notes }}</p>
        </div>
      </div>

      <!-- Stats -->
      <div class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm font-medium text-gray-500">Total Projects</p>
          <p class="mt-1 text-2xl font-bold text-gray-900">{{ clientData.projects?.length || 0 }}</p>
        </div>
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm font-medium text-gray-500">Total Hours</p>
          <p class="mt-1 text-2xl font-bold text-gray-900">{{ formatHours(totalHours) }}</p>
        </div>
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm font-medium text-gray-500">Revenue</p>
          <p class="mt-1 text-2xl font-bold text-gray-900">${{ revenue.toFixed(2) }}</p>
        </div>
      </div>

      <!-- Projects -->
      <div class="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div class="border-b border-gray-200 px-5 py-4">
          <h3 class="text-base font-semibold text-gray-900">Projects</h3>
        </div>
        <div v-if="!clientData.projects?.length" class="p-8 text-center text-sm text-gray-400">No projects yet</div>
        <div v-else class="divide-y divide-gray-100">
          <router-link
            v-for="project in clientData.projects"
            :key="project.id"
            :to="`/projects/${project.id}`"
            class="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition"
          >
            <div class="h-3 w-3 rounded-full" :style="{ backgroundColor: project.color }" />
            <div class="flex-1">
              <p class="text-sm font-medium text-gray-900">{{ project.name }}</p>
            </div>
            <span
              class="rounded-full px-2 py-0.5 text-xs font-medium"
              :class="project.status === 'ACTIVE' ? 'bg-success-50 text-success-700' : 'bg-gray-100 text-gray-600'"
            >
              {{ project.status }}
            </span>
          </router-link>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { PencilIcon } from '@heroicons/vue/24/outline';
import apiClient from '../../api/client';
import type { Client } from '../../types';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';

const route = useRoute();
const loading = ref(true);
const clientData = ref<Client | null>(null);
const totalHours = ref(0);
const revenue = ref(0);

function formatHours(hours: number) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

onMounted(async () => {
  try {
    const res = await apiClient.get(`/clients/${route.params.id}`);
    clientData.value = res.data;
    // Try loading summary stats
    try {
      const statsRes = await apiClient.get(`/clients/${route.params.id}/stats`);
      totalHours.value = statsRes.data.totalHours || 0;
      revenue.value = statsRes.data.revenue || 0;
    } catch {
      // Stats endpoint may not exist
    }
  } catch {
    // empty
  } finally {
    loading.value = false;
  }
});
</script>
