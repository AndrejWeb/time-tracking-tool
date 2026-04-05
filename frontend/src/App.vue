<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import AppLayout from './components/layout/AppLayout.vue';

const route = useRoute();
const isAuthPage = computed(() => route.meta.guest === true);
</script>

<template>
  <AppLayout v-if="!isAuthPage">
    <router-view />
  </AppLayout>
  <router-view v-else />
</template>
