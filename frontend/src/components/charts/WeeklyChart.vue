<template>
  <div>
    <Bar :data="chartData" :options="chartOptions" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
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

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const props = defineProps<{
  data: { day: string; hours: number }[];
}>();

const chartData = computed(() => ({
  labels: props.data.map((d) => d.day),
  datasets: [
    {
      label: 'Hours',
      data: props.data.map((d) => d.hours),
      backgroundColor: '#818cf8',
      borderRadius: 6,
      barThickness: 32,
    },
  ],
}));

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx: unknown) => {
          const item = ctx as { parsed: { y: number | null } };
          return `${(item.parsed.y ?? 0).toFixed(1)}h`;
        },
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { callback: (v: string | number) => `${v}h` },
      grid: { color: '#f1f5f9' },
    },
    x: {
      grid: { display: false },
    },
  },
} as const;
</script>
