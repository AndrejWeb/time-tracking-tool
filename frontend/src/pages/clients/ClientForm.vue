<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">{{ isEdit ? 'Edit Client' : 'New Client' }}</h1>
    </div>

    <div class="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <LoadingSpinner v-if="pageLoading" />
      <form v-else @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="errorMessage" class="rounded-lg bg-danger-50 p-3 text-sm text-danger-700">{{ errorMessage }}</div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Name *</label>
          <input
            v-model="form.name"
            type="text"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          />
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Email</label>
            <input
              v-model="form.email"
              type="email"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Phone</label>
            <input
              v-model="form.phone"
              type="tel"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Company</label>
          <input
            v-model="form.company"
            type="text"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Address</label>
          <textarea
            v-model="form.address"
            rows="2"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Notes</label>
          <textarea
            v-model="form.notes"
            rows="3"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          />
        </div>

        <div class="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
          <router-link
            to="/clients"
            class="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </router-link>
          <button
            type="submit"
            :disabled="saving"
            class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition disabled:opacity-50"
          >
            {{ saving ? 'Saving...' : isEdit ? 'Update Client' : 'Create Client' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import apiClient, { stripEmpty } from '../../api/client';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';
import { useToast } from '../../composables/useToast';

const route = useRoute();
const router = useRouter();
const toast = useToast();

const isEdit = computed(() => !!route.params.id);
const pageLoading = ref(false);
const saving = ref(false);
const errorMessage = ref('');

const form = reactive({
  name: '',
  email: '',
  phone: '',
  company: '',
  address: '',
  notes: '',
});

async function handleSubmit() {
  errorMessage.value = '';
  saving.value = true;
  try {
    const payload = stripEmpty({
      name: form.name,
      email: form.email,
      phone: form.phone,
      company: form.company,
      address: form.address,
      notes: form.notes,
    });

    if (isEdit.value) {
      await apiClient.put(`/clients/${route.params.id}`, payload);
      toast.success('Client updated');
    } else {
      await apiClient.post('/clients', payload);
      toast.success('Client created');
    }
    router.push('/clients');
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } };
    errorMessage.value = error.response?.data?.message || 'Failed to save client';
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  if (isEdit.value) {
    pageLoading.value = true;
    try {
      const res = await apiClient.get(`/clients/${route.params.id}`);
      const client = res.data;
      form.name = client.name;
      form.email = client.email || '';
      form.phone = client.phone || '';
      form.company = client.company || '';
      form.address = client.address || '';
      form.notes = client.notes || '';
    } catch {
      toast.error('Failed to load client');
      router.push('/clients');
    } finally {
      pageLoading.value = false;
    }
  }
});
</script>
