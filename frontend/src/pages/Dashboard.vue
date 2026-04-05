<template>
  <div>
    <h1 class="mb-6 text-2xl font-bold text-gray-900">Dashboard</h1>

    <LoadingSpinner v-if="loading" />

    <template v-else>
      <!-- Stats cards -->
      <div class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">Today</p>
              <p class="mt-1 text-2xl font-bold text-gray-900">{{ formatHours(data.todayHours) }}</p>
            </div>
            <div class="rounded-lg bg-primary-50 p-2.5">
              <ClockIcon class="h-5 w-5 text-primary-600" />
            </div>
          </div>
        </div>
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">This Week</p>
              <p class="mt-1 text-2xl font-bold text-gray-900">{{ formatHours(data.weekHours) }}</p>
            </div>
            <div class="rounded-lg bg-success-50 p-2.5">
              <CalendarDaysIcon class="h-5 w-5 text-success-600" />
            </div>
          </div>
        </div>
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">This Month</p>
              <p class="mt-1 text-2xl font-bold text-gray-900">{{ formatHours(data.monthHours) }}</p>
            </div>
            <div class="rounded-lg bg-warning-50 p-2.5">
              <ChartBarIcon class="h-5 w-5 text-warning-600" />
            </div>
          </div>
        </div>
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">Active Projects</p>
              <p class="mt-1 text-2xl font-bold text-gray-900">{{ data.projectBreakdown.length }}</p>
            </div>
            <div class="rounded-lg bg-purple-50 p-2.5">
              <FolderIcon class="h-5 w-5 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      <!-- Charts -->
      <div class="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 class="mb-4 text-base font-semibold text-gray-900">Weekly Trend</h3>
          <div class="h-64">
            <WeeklyChart :data="data.weeklyTrend" />
          </div>
        </div>
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 class="mb-4 text-base font-semibold text-gray-900">Project Breakdown</h3>
          <div class="h-64">
            <ProjectPieChart v-if="data.projectBreakdown.length" :data="data.projectBreakdown" />
            <div v-else class="flex h-full items-center justify-center text-sm text-gray-400">No data yet</div>
          </div>
        </div>
      </div>

      <!-- Recent entries -->
      <div class="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h3 class="text-base font-semibold text-gray-900">Recent Time Entries</h3>
          <router-link to="/time-entries" class="text-sm font-medium text-primary-600 hover:text-primary-700">View all</router-link>
        </div>
        <div v-if="!data.recentEntries.length" class="p-8 text-center text-sm text-gray-400">No entries yet</div>
        <div v-else class="divide-y divide-gray-100">
          <div v-for="entry in data.recentEntries" :key="entry.id" class="flex items-center gap-4 px-5 py-3">
            <div
              class="h-2.5 w-2.5 rounded-full flex-shrink-0"
              :style="{ backgroundColor: entry.project?.color || '#94a3b8' }"
            />
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium text-gray-900 truncate">{{ entry.description || 'No description' }}</p>
              <p class="text-xs text-gray-500">{{ entry.project?.name || 'No project' }}</p>
            </div>
            <div class="text-right">
              <p class="text-sm font-medium text-gray-900">{{ formatDuration(entry.duration || 0) }}</p>
              <p class="text-xs text-gray-500">{{ formatDate(entry.startTime) }}</p>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ClockIcon, CalendarDaysIcon, ChartBarIcon, FolderIcon } from '@heroicons/vue/24/outline';
import client from '../api/client';
import type { DashboardData } from '../types';
import WeeklyChart from '../components/charts/WeeklyChart.vue';
import ProjectPieChart from '../components/charts/ProjectPieChart.vue';
import LoadingSpinner from '../components/ui/LoadingSpinner.vue';
import dayjs from 'dayjs';

const loading = ref(true);
const data = ref<DashboardData>({
  todayHours: 0,
  weekHours: 0,
  monthHours: 0,
  runningTimer: null,
  recentEntries: [],
  projectBreakdown: [],
  weeklyTrend: [],
});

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

function formatDate(date: string) {
  return dayjs(date).format('MMM D, h:mm A');
}

onMounted(async () => {
  try {
    const res = await client.get('/dashboard');
    data.value = res.data;
  } catch {
    // Use defaults
  } finally {
    loading.value = false;
  }
});
</script>
