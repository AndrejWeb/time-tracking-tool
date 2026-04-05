<template>
  <Teleport to="body">
    <div class="fixed top-4 right-4 z-[100] flex flex-col gap-2">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg min-w-[300px]"
          :class="{
            'bg-success-600 text-white': toast.type === 'success',
            'bg-danger-600 text-white': toast.type === 'error',
            'bg-primary-600 text-white': toast.type === 'info',
          }"
        >
          <CheckCircleIcon v-if="toast.type === 'success'" class="h-5 w-5 flex-shrink-0" />
          <ExclamationCircleIcon v-else-if="toast.type === 'error'" class="h-5 w-5 flex-shrink-0" />
          <InformationCircleIcon v-else class="h-5 w-5 flex-shrink-0" />
          <span class="text-sm font-medium">{{ toast.message }}</span>
          <button @click="remove(toast.id)" class="ml-auto flex-shrink-0">
            <XMarkIcon class="h-4 w-4" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { CheckCircleIcon, ExclamationCircleIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/vue/24/solid';
import { useToast } from '../../composables/useToast';

const { toasts, remove } = useToast();
</script>

<style scoped>
.toast-enter-active {
  transition: all 0.3s ease;
}
.toast-leave-active {
  transition: all 0.2s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
