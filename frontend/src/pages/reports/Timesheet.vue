<template>
  <div>
    <h1 class="mb-6 text-2xl font-bold text-gray-900">Timesheet</h1>

    <!-- Week Navigation -->
    <div class="mb-6 flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <button
        @click="prevWeek"
        class="rounded-lg border border-gray-300 p-2 hover:bg-gray-50 transition"
      >
        <ChevronLeftIcon class="h-4 w-4 text-gray-600" />
      </button>
      <div class="text-center flex-1">
        <p class="text-sm font-semibold text-gray-900">
          {{ dayjs(weekStart).format('MMM D') }} - {{ dayjs(weekEnd).format('MMM D, YYYY') }}
        </p>
      </div>
      <button
        @click="nextWeek"
        class="rounded-lg border border-gray-300 p-2 hover:bg-gray-50 transition"
      >
        <ChevronRightIcon class="h-4 w-4 text-gray-600" />
      </button>
      <button
        @click="goToCurrentWeek"
        class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
      >
        Today
      </button>
    </div>

    <LoadingSpinner v-if="loading" />

    <div v-else class="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-200 bg-gray-50">
              <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500 min-w-[180px]">Project</th>
              <th
                v-for="day in weekDays"
                :key="day"
                class="px-3 py-3 text-center text-xs font-medium uppercase text-gray-500 min-w-[80px]"
                :class="isToday(day) ? 'bg-primary-50' : ''"
              >
                {{ dayjs(day).format('ddd') }}<br />
                <span class="text-[10px] normal-case text-gray-400">{{ dayjs(day).format('MMM D') }}</span>
              </th>
              <th class="px-3 py-3 text-center text-xs font-medium uppercase text-gray-500 min-w-[80px]">Total</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-for="row in timesheetRows" :key="row.projectId" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <div class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: row.color }" />
                  <span class="text-sm font-medium text-gray-900">{{ row.projectName }}</span>
                </div>
              </td>
              <td
                v-for="day in weekDays"
                :key="day"
                class="px-3 py-3 text-center"
                :class="isToday(day) ? 'bg-primary-50' : ''"
              >
                <button
                  @click="editCell(row.projectId, day)"
                  class="inline-block min-w-[40px] rounded px-2 py-1 text-sm transition"
                  :class="row.entries[day] ? 'font-medium text-gray-900 hover:bg-primary-100' : 'text-gray-300 hover:bg-gray-100'"
                >
                  {{ row.entries[day] ? formatHoursShort(row.entries[day]) : '—' }}
                </button>
              </td>
              <td class="px-3 py-3 text-center text-sm font-semibold text-gray-900">
                {{ formatHoursShort(row.total) }}
              </td>
            </tr>
            <!-- Empty state -->
            <tr v-if="!timesheetRows.length">
              <td :colspan="weekDays.length + 2" class="px-4 py-8 text-center text-sm text-gray-400">
                No entries this week
              </td>
            </tr>
            <!-- Totals Row -->
            <tr v-if="timesheetRows.length" class="border-t-2 border-gray-200 bg-gray-50 font-semibold">
              <td class="px-4 py-3 text-sm text-gray-900">Total</td>
              <td
                v-for="day in weekDays"
                :key="day"
                class="px-3 py-3 text-center text-sm text-gray-900"
                :class="isToday(day) ? 'bg-primary-50' : ''"
              >
                {{ formatHoursShort(dayTotals[day] || 0) }}
              </td>
              <td class="px-3 py-3 text-center text-sm text-primary-700">
                {{ formatHoursShort(weekTotal) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Cell Edit Modal -->
    <Modal v-model="showEditModal" title="Log Time" size="sm">
      <form @submit.prevent="handleCellSave" class="space-y-3">
        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Hours</label>
          <input
            v-model.number="cellForm.hours"
            type="number"
            step="0.25"
            min="0"
            max="24"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Description</label>
          <input
            v-model="cellForm.description"
            type="text"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          />
        </div>
      </form>
      <template #footer>
        <div class="flex justify-end gap-3">
          <button
            @click="showEditModal = false"
            class="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            @click="handleCellSave"
            :disabled="cellSaving"
            class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition disabled:opacity-50"
          >
            {{ cellSaving ? 'Saving...' : 'Save' }}
          </button>
        </div>
      </template>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/vue/24/outline';
import apiClient from '../../api/client';
import type { TimesheetEntry } from '../../types';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';
import Modal from '../../components/ui/Modal.vue';
import { useToast } from '../../composables/useToast';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';

dayjs.extend(isoWeek);

const toast = useToast();
const loading = ref(true);
const currentWeekOffset = ref(0);
const timesheetRows = ref<TimesheetEntry[]>([]);
const showEditModal = ref(false);
const cellSaving = ref(false);

const cellForm = reactive({
  projectId: 0,
  date: '',
  hours: 0,
  description: '',
});

const weekStart = computed(() =>
  dayjs().startOf('isoWeek').add(currentWeekOffset.value * 7, 'day').format('YYYY-MM-DD')
);
const weekEnd = computed(() =>
  dayjs().startOf('isoWeek').add(currentWeekOffset.value * 7 + 6, 'day').format('YYYY-MM-DD')
);

const weekDays = computed(() => {
  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    days.push(dayjs(weekStart.value).add(i, 'day').format('YYYY-MM-DD'));
  }
  return days;
});

const dayTotals = computed(() => {
  const totals: Record<string, number> = {};
  weekDays.value.forEach((day) => {
    totals[day] = timesheetRows.value.reduce((sum, row) => sum + (row.entries[day] || 0), 0);
  });
  return totals;
});

const weekTotal = computed(() =>
  timesheetRows.value.reduce((sum, row) => sum + row.total, 0)
);

function isToday(day: string) {
  return day === dayjs().format('YYYY-MM-DD');
}

function formatHoursShort(hours: number) {
  if (!hours) return '—';
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function prevWeek() {
  currentWeekOffset.value--;
  loadTimesheet();
}

function nextWeek() {
  currentWeekOffset.value++;
  loadTimesheet();
}

function goToCurrentWeek() {
  currentWeekOffset.value = 0;
  loadTimesheet();
}

function editCell(projectId: number, date: string) {
  const row = timesheetRows.value.find((r) => r.projectId === projectId);
  cellForm.projectId = projectId;
  cellForm.date = date;
  cellForm.hours = row?.entries[date] || 0;
  cellForm.description = '';
  showEditModal.value = true;
}

async function handleCellSave() {
  if (cellForm.hours <= 0) {
    showEditModal.value = false;
    return;
  }
  cellSaving.value = true;
  try {
    const startTime = dayjs(cellForm.date).hour(9).toISOString();
    const endTime = dayjs(cellForm.date).hour(9).add(cellForm.hours, 'hour').toISOString();
    await apiClient.post('/time-entries', {
      projectId: cellForm.projectId,
      description: cellForm.description || undefined,
      startTime,
      endTime,
      billable: true,
    });
    toast.success('Time logged');
    showEditModal.value = false;
    loadTimesheet();
  } catch {
    toast.error('Failed to log time');
  } finally {
    cellSaving.value = false;
  }
}

async function loadTimesheet() {
  loading.value = true;
  try {
    const res = await apiClient.get('/timesheet', {
      params: { startDate: weekStart.value, endDate: weekEnd.value },
    });
    timesheetRows.value = res.data || [];
  } catch {
    timesheetRows.value = [];
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadTimesheet();
});
</script>
