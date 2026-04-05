<template>
  <div class="flex items-center gap-3">
    <template v-if="timerStore.isRunning">
      <div class="flex items-center gap-2 rounded-lg bg-success-50 px-3 py-1.5">
        <span class="relative flex h-2 w-2">
          <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-500 opacity-75"></span>
          <span class="relative inline-flex h-2 w-2 rounded-full bg-success-600"></span>
        </span>
        <span class="text-xs font-medium text-gray-600 max-w-[120px] truncate">
          {{ timerStore.runningEntry?.project?.name || 'Timer' }}
        </span>
        <span class="font-mono text-sm font-semibold text-success-700">{{ timerStore.formatted }}</span>
        <button
          @click="handleStop"
          class="rounded bg-danger-600 p-1 text-white hover:bg-danger-700 transition"
          title="Stop timer"
        >
          <StopIcon class="h-3.5 w-3.5" />
        </button>
      </div>
    </template>
    <template v-else>
      <router-link
        to="/timer"
        class="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 transition"
      >
        <PlayIcon class="h-4 w-4" />
        <span class="hidden sm:inline">Start Timer</span>
      </router-link>
    </template>
  </div>
</template>

<script setup lang="ts">
import { PlayIcon, StopIcon } from '@heroicons/vue/24/solid';
import { useTimerStore } from '../../stores/timer';
import { useToast } from '../../composables/useToast';

const timerStore = useTimerStore();
const toast = useToast();

async function handleStop() {
  try {
    await timerStore.stop();
    toast.success('Timer stopped');
  } catch {
    toast.error('Failed to stop timer');
  }
}
</script>
