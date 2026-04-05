<template>
  <div>
    <h1 class="mb-6 text-2xl font-bold text-gray-900">Reports</h1>

    <!-- Date Range & Export -->
    <div class="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div>
        <label class="mb-1 block text-xs font-medium text-gray-500">Start Date</label>
        <input
          v-model="startDate"
          type="date"
          class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-primary-500 focus:outline-none"
        />
      </div>
      <div>
        <label class="mb-1 block text-xs font-medium text-gray-500">End Date</label>
        <input
          v-model="endDate"
          type="date"
          class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-primary-500 focus:outline-none"
        />
      </div>
      <button
        @click="loadReport"
        class="rounded-lg bg-primary-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-primary-700 transition"
      >
        Generate
      </button>
      <div class="flex-1" />
      <button
        @click="exportCsv"
        class="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
      >
        <ArrowDownTrayIcon class="h-4 w-4" />
        Export CSV
      </button>
    </div>

    <LoadingSpinner v-if="loading" />

    <template v-else>
      <!-- Tabs -->
      <div class="mb-6 flex border-b border-gray-200">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          @click="activeTab = tab.key"
          class="px-4 py-2.5 text-sm font-medium transition border-b-2 -mb-px"
          :class="activeTab === tab.key ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Summary Tab -->
      <div v-if="activeTab === 'summary'">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p class="text-sm font-medium text-gray-500">Total Hours</p>
            <p class="mt-1 text-2xl font-bold text-gray-900">{{ formatHours(report.totalHours) }}</p>
          </div>
          <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p class="text-sm font-medium text-gray-500">Billable Hours</p>
            <p class="mt-1 text-2xl font-bold text-gray-900">{{ formatHours(report.billableHours) }}</p>
          </div>
          <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p class="text-sm font-medium text-gray-500">Revenue</p>
            <p class="mt-1 text-2xl font-bold text-gray-900">${{ report.revenue.toFixed(2) }}</p>
          </div>
          <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p class="text-sm font-medium text-gray-500">Entries</p>
            <p class="mt-1 text-2xl font-bold text-gray-900">{{ report.entriesCount }}</p>
          </div>
        </div>
      </div>

      <!-- By Project Tab -->
      <div v-if="activeTab === 'project'">
        <div class="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div class="h-64">
            <Bar :data="projectChartData" :options="barChartOptions" />
          </div>
        </div>
        <div class="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50">
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Project</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Hours</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Billable</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Revenue</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr v-for="row in report.byProject" :key="row.projectId">
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <div class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: row.color }" />
                    <span class="text-sm font-medium text-gray-900">{{ row.projectName }}</span>
                  </div>
                </td>
                <td class="px-4 py-3 text-sm text-gray-600">{{ formatHours(row.hours) }}</td>
                <td class="px-4 py-3 text-sm text-gray-600">{{ formatHours(row.billableHours) }}</td>
                <td class="px-4 py-3 text-sm text-gray-600">${{ row.revenue.toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- By Client Tab -->
      <div v-if="activeTab === 'client'">
        <div class="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div class="h-64">
            <ProjectPieChart v-if="clientPieData.length" :data="clientPieData" />
            <div v-else class="flex h-full items-center justify-center text-sm text-gray-400">No data</div>
          </div>
        </div>
        <div class="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50">
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Client</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Hours</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Billable</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Revenue</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr v-for="row in report.byClient" :key="row.clientId">
                <td class="px-4 py-3 text-sm font-medium text-gray-900">{{ row.clientName }}</td>
                <td class="px-4 py-3 text-sm text-gray-600">{{ formatHours(row.hours) }}</td>
                <td class="px-4 py-3 text-sm text-gray-600">{{ formatHours(row.billableHours) }}</td>
                <td class="px-4 py-3 text-sm text-gray-600">${{ row.revenue.toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- By Day Tab -->
      <div v-if="activeTab === 'day'">
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div class="h-64">
            <Bar :data="dailyChartData" :options="barChartOptions" />
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { ArrowDownTrayIcon } from '@heroicons/vue/24/outline';
import { Bar } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import apiClient, { stripEmpty } from '../../api/client';
import type { ReportData } from '../../types';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';
import ProjectPieChart from '../../components/charts/ProjectPieChart.vue';
import dayjs from 'dayjs';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const loading = ref(true);
const activeTab = ref('summary');
const startDate = ref(dayjs().startOf('month').format('YYYY-MM-DD'));
const endDate = ref(dayjs().endOf('month').format('YYYY-MM-DD'));

const tabs = [
  { key: 'summary', label: 'Summary' },
  { key: 'project', label: 'By Project' },
  { key: 'client', label: 'By Client' },
  { key: 'day', label: 'By Day' },
];

const report = ref<ReportData>({
  totalHours: 0,
  billableHours: 0,
  revenue: 0,
  entriesCount: 0,
  byProject: [],
  byClient: [],
  byDay: [],
});

function formatHours(hours: number) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

const projectChartData = computed(() => ({
  labels: report.value.byProject.map((p) => p.projectName),
  datasets: [
    {
      label: 'Hours',
      data: report.value.byProject.map((p) => p.hours),
      backgroundColor: report.value.byProject.map((p) => p.color),
      borderRadius: 6,
    },
  ],
}));

const clientPieData = computed(() =>
  report.value.byClient.map((c, i) => ({
    name: c.clientName,
    hours: c.hours,
    color: ['#4f46e5', '#06b6d4', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981', '#f97316', '#ec4899'][i % 8],
  }))
);

const dailyChartData = computed(() => ({
  labels: report.value.byDay.map((d) => dayjs(d.date).format('MMM D')),
  datasets: [
    {
      label: 'Total Hours',
      data: report.value.byDay.map((d) => d.hours),
      backgroundColor: '#818cf8',
      borderRadius: 4,
    },
    {
      label: 'Billable Hours',
      data: report.value.byDay.map((d) => d.billableHours),
      backgroundColor: '#4f46e5',
      borderRadius: 4,
    },
  ],
}));

const barChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: true, position: 'top' as const },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { callback: (v: string | number) => `${v}h` },
      grid: { color: '#f1f5f9' },
    },
    x: { grid: { display: false } },
  },
};

async function loadReport() {
  loading.value = true;
  try {
    const params = stripEmpty({
      startDate: startDate.value,
      endDate: endDate.value,
    });
    const res = await apiClient.get('/reports', { params });
    report.value = res.data;
  } catch {
    // Use defaults
  } finally {
    loading.value = false;
  }
}

function exportCsv() {
  const rows = [['Date', 'Hours', 'Billable Hours']];
  report.value.byDay.forEach((d) => {
    rows.push([d.date, d.hours.toFixed(2), d.billableHours.toFixed(2)]);
  });
  const csv = rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `report-${startDate.value}-to-${endDate.value}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

onMounted(() => {
  loadReport();
});
</script>
