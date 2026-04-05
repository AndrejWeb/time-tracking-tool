<template>
  <div class="flex flex-col items-center justify-center py-12 text-center">
    <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
      <component :is="icon" class="h-8 w-8 text-gray-400" />
    </div>
    <h3 class="mb-1 text-lg font-semibold text-gray-900">{{ title }}</h3>
    <p class="mb-6 max-w-sm text-sm text-gray-500">{{ message }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { InboxIcon } from '@heroicons/vue/24/outline';
import type { Component } from 'vue';

withDefaults(
  defineProps<{
    title: string;
    message: string;
    icon?: Component;
  }>(),
  { icon: () => InboxIcon }
);
</script>
