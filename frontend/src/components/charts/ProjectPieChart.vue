<template>
  <div>
    <Doughnut :data="chartData" :options="chartOptions" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Doughnut } from 'vue-chartjs';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const props = defineProps<{
  data: { name: string; hours: number; color: string }[];
}>();

const chartData = computed(() => ({
  labels: props.data.map((d) => d.name),
  datasets: [
    {
      data: props.data.map((d) => d.hours),
      backgroundColor: props.data.map((d) => d.color),
      borderWidth: 0,
      hoverOffset: 4,
    },
  ],
}));

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: { padding: 16, usePointStyle: true, pointStyleWidth: 8 },
    },
    tooltip: {
      callbacks: {
        label: (ctx: { label: string; parsed: number }) => `${ctx.label}: ${ctx.parsed.toFixed(1)}h`,
      },
    },
  },
  cutout: '65%',
};
</script>
