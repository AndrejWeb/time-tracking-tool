<template>
  <aside
    class="fixed inset-y-0 left-0 z-40 flex flex-col bg-slate-900 text-white transition-all duration-300"
    :class="collapsed ? '-translate-x-full md:translate-x-0 md:w-16' : 'w-64'"
  >
    <!-- Logo -->
    <div class="flex h-16 items-center gap-3 border-b border-slate-700 px-4">
      <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-sm font-bold">TT</div>
      <span v-if="!collapsed" class="text-lg font-semibold">TimeTracker</span>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto px-2 py-4">
      <ul class="space-y-1">
        <li v-for="item in navItems" :key="item.to">
          <router-link
            :to="item.to"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
            :class="isActive(item.to) ? 'bg-primary-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'"
            @click="$emit('toggle')"
          >
            <component :is="item.icon" class="h-5 w-5 flex-shrink-0" />
            <span v-if="!collapsed" class="hidden md:inline">{{ item.label }}</span>
            <span v-if="collapsed" class="md:hidden">{{ item.label }}</span>
          </router-link>
        </li>
      </ul>
    </nav>

    <!-- Bottom nav -->
    <div class="border-t border-slate-700 px-2 py-4">
      <router-link
        to="/settings"
        class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
        :class="isActive('/settings') ? 'bg-primary-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'"
        @click="$emit('toggle')"
      >
        <Cog6ToothIcon class="h-5 w-5 flex-shrink-0" />
        <span v-if="!collapsed" class="hidden md:inline">Settings</span>
        <span v-if="collapsed" class="md:hidden">Settings</span>
      </router-link>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import {
  HomeIcon,
  ClockIcon,
  ListBulletIcon,
  FolderIcon,
  UserGroupIcon,
  ChartBarIcon,
  TableCellsIcon,
  Cog6ToothIcon,
} from '@heroicons/vue/24/outline';

defineProps<{ collapsed: boolean }>();
defineEmits<{ toggle: [] }>();

const route = useRoute();

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: HomeIcon },
  { to: '/timer', label: 'Timer', icon: ClockIcon },
  { to: '/time-entries', label: 'Time Entries', icon: ListBulletIcon },
  { to: '/projects', label: 'Projects', icon: FolderIcon },
  { to: '/clients', label: 'Clients', icon: UserGroupIcon },
  { to: '/reports', label: 'Reports', icon: ChartBarIcon },
  { to: '/timesheet', label: 'Timesheet', icon: TableCellsIcon },
];

function isActive(path: string) {
  return route.path === path || route.path.startsWith(path + '/');
}
</script>
