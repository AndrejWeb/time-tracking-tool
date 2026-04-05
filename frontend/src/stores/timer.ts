import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import client from '../api/client';
import type { TimeEntry } from '../types';

export const useTimerStore = defineStore('timer', () => {
  const runningEntry = ref<TimeEntry | null>(null);
  const elapsedSeconds = ref(0);
  let interval: ReturnType<typeof setInterval> | null = null;

  const isRunning = computed(() => !!runningEntry.value);

  const formatted = computed(() => {
    const h = Math.floor(elapsedSeconds.value / 3600);
    const m = Math.floor((elapsedSeconds.value % 3600) / 60);
    const s = elapsedSeconds.value % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  });

  function tick() {
    if (runningEntry.value) {
      const start = new Date(runningEntry.value.startTime).getTime();
      elapsedSeconds.value = Math.floor((Date.now() - start) / 1000);
    }
  }

  function startTicking() {
    stopTicking();
    tick();
    interval = setInterval(tick, 1000);
  }

  function stopTicking() {
    if (interval) {
      clearInterval(interval);
      interval = null;
    }
  }

  async function fetchRunning() {
    try {
      const res = await client.get('/time-entries/running');
      runningEntry.value = res.data || null;
      if (runningEntry.value) {
        startTicking();
      } else {
        stopTicking();
        elapsedSeconds.value = 0;
      }
    } catch {
      runningEntry.value = null;
      stopTicking();
    }
  }

  async function start(projectId: number, description: string) {
    const res = await client.post('/time-entries/start', {
      projectId,
      description: description || undefined,
    });
    runningEntry.value = res.data;
    startTicking();
  }

  async function stop() {
    if (!runningEntry.value) return null;
    const res = await client.patch(`/time-entries/${runningEntry.value.id}/stop`);
    runningEntry.value = null;
    stopTicking();
    elapsedSeconds.value = 0;
    return res.data;
  }

  return {
    runningEntry,
    elapsedSeconds,
    isRunning,
    formatted,
    fetchRunning,
    start,
    stop,
    tick,
  };
});
