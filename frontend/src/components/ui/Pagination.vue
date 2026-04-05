<template>
  <div v-if="totalPages > 1" class="flex items-center justify-between">
    <p class="text-sm text-gray-600">
      Showing {{ (currentPage - 1) * perPage + 1 }} to {{ Math.min(currentPage * perPage, total) }} of {{ total }} results
    </p>
    <nav class="flex items-center gap-1">
      <button
        @click="$emit('page-change', currentPage - 1)"
        :disabled="currentPage <= 1"
        class="rounded-lg px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
        :class="currentPage <= 1 ? 'text-gray-400' : 'text-gray-700 hover:bg-gray-100'"
      >
        Previous
      </button>
      <template v-for="page in visiblePages" :key="page">
        <span v-if="page === '...'" class="px-2 text-gray-400">...</span>
        <button
          v-else
          @click="$emit('page-change', page as number)"
          class="rounded-lg px-3 py-1.5 text-sm font-medium transition"
          :class="page === currentPage ? 'bg-primary-600 text-white' : 'text-gray-700 hover:bg-gray-100'"
        >
          {{ page }}
        </button>
      </template>
      <button
        @click="$emit('page-change', currentPage + 1)"
        :disabled="currentPage >= totalPages"
        class="rounded-lg px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
        :class="currentPage >= totalPages ? 'text-gray-400' : 'text-gray-700 hover:bg-gray-100'"
      >
        Next
      </button>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  currentPage: number;
  total: number;
  perPage: number;
}>();

defineEmits<{ 'page-change': [page: number] }>();

const totalPages = computed(() => Math.ceil(props.total / props.perPage));

const visiblePages = computed(() => {
  const pages: (number | string)[] = [];
  const tp = totalPages.value;
  const cp = props.currentPage;

  if (tp <= 7) {
    for (let i = 1; i <= tp; i++) pages.push(i);
  } else {
    pages.push(1);
    if (cp > 3) pages.push('...');
    for (let i = Math.max(2, cp - 1); i <= Math.min(tp - 1, cp + 1); i++) {
      pages.push(i);
    }
    if (cp < tp - 2) pages.push('...');
    pages.push(tp);
  }
  return pages;
});
</script>
