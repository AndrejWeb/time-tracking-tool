<template>
  <div>
    <h1 class="mb-6 text-2xl font-bold text-gray-900">Settings</h1>

    <div class="mx-auto max-w-2xl space-y-6">
      <!-- Profile -->
      <div class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 class="mb-4 text-lg font-semibold text-gray-900">Profile</h2>
        <form @submit.prevent="handleProfileUpdate" class="space-y-4">
          <div v-if="profileSuccess" class="rounded-lg bg-success-50 p-3 text-sm text-success-700">Profile updated successfully</div>
          <div v-if="profileError" class="rounded-lg bg-danger-50 p-3 text-sm text-danger-700">{{ profileError }}</div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">First Name</label>
              <input
                v-model="profile.firstName"
                type="text"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
              />
            </div>
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Last Name</label>
              <input
                v-model="profile.lastName"
                type="text"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Email</label>
            <input
              v-model="profile.email"
              type="email"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Hourly Rate ($)</label>
            <input
              v-model.number="profile.hourlyRate"
              type="number"
              step="0.01"
              min="0"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none sm:max-w-[200px]"
            />
          </div>

          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="profileSaving"
              class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition disabled:opacity-50"
            >
              {{ profileSaving ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Change Password -->
      <div class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 class="mb-4 text-lg font-semibold text-gray-900">Change Password</h2>
        <form @submit.prevent="handlePasswordChange" class="space-y-4">
          <div v-if="passwordSuccess" class="rounded-lg bg-success-50 p-3 text-sm text-success-700">Password changed successfully</div>
          <div v-if="passwordError" class="rounded-lg bg-danger-50 p-3 text-sm text-danger-700">{{ passwordError }}</div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Current Password</label>
            <input
              v-model="passwords.current"
              type="password"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">New Password</label>
            <input
              v-model="passwords.new"
              type="password"
              required
              minlength="6"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Confirm New Password</label>
            <input
              v-model="passwords.confirm"
              type="password"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            />
          </div>

          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="passwordSaving"
              class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition disabled:opacity-50"
            >
              {{ passwordSaving ? 'Changing...' : 'Change Password' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();

const profileSaving = ref(false);
const profileSuccess = ref(false);
const profileError = ref('');
const passwordSaving = ref(false);
const passwordSuccess = ref(false);
const passwordError = ref('');

const profile = reactive({
  firstName: '',
  lastName: '',
  email: '',
  hourlyRate: 0,
});

const passwords = reactive({
  current: '',
  new: '',
  confirm: '',
});

async function handleProfileUpdate() {
  profileSuccess.value = false;
  profileError.value = '';
  profileSaving.value = true;
  try {
    await authStore.updateProfile({
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      hourlyRate: profile.hourlyRate || undefined,
    });
    profileSuccess.value = true;
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } };
    profileError.value = error.response?.data?.message || 'Failed to update profile';
  } finally {
    profileSaving.value = false;
  }
}

async function handlePasswordChange() {
  passwordSuccess.value = false;
  passwordError.value = '';
  if (passwords.new !== passwords.confirm) {
    passwordError.value = 'Passwords do not match';
    return;
  }
  passwordSaving.value = true;
  try {
    await authStore.changePassword(passwords.current, passwords.new);
    passwordSuccess.value = true;
    passwords.current = '';
    passwords.new = '';
    passwords.confirm = '';
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } };
    passwordError.value = error.response?.data?.message || 'Failed to change password';
  } finally {
    passwordSaving.value = false;
  }
}

onMounted(() => {
  if (authStore.user) {
    profile.firstName = authStore.user.firstName;
    profile.lastName = authStore.user.lastName;
    profile.email = authStore.user.email;
    profile.hourlyRate = authStore.user.hourlyRate || 0;
  }
});
</script>
