<template>
  <div class="admin-shell">
    <AdminSidebar />
    <section class="content">
      <header>
        <h1>Upload magazine PDF</h1>
        <p>PDFs convert automatically into flipbook-ready images.</p>
      </header>
      <form class="card" @submit.prevent="handleUpload">
        <label>
          Title
          <input v-model="form.title" type="text" required />
        </label>
        <div class="form-grid">
          <label>
            Month
            <select v-model.number="form.month" required>
              <option v-for="m in 12" :key="m" :value="m">{{ monthName(m) }}</option>
            </select>
          </label>
          <label>
            Year
            <input v-model.number="form.year" type="number" min="2000" required />
          </label>
        </div>
        <label>
          PDF file
          <input type="file" accept="application/pdf" @change="onFileChange" required />
        </label>
        <label>
          Replace existing issue (optional)
          <select v-model.number="form.magazineId">
            <option value="">Create new issue</option>
            <option v-for="mag in magazines" :key="mag.id" :value="mag.id">
              {{ mag.title }} ({{ monthName(mag.month) }} {{ mag.year }})
            </option>
          </select>
        </label>
        <button type="submit" :disabled="loading">
          {{ loading ? 'Processing…' : 'Start conversion' }}
        </button>
        <p v-if="message" class="status">{{ message }}</p>
      </form>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AdminSidebar from '@/components/AdminSidebar.vue';
import api from '@/api';

const magazines = ref([]);
const loading = ref(false);
const message = ref('');
const file = ref(null);
const route = useRoute();

const form = ref({
  title: '',
  month: 1,
  year: new Date().getFullYear(),
  magazineId: ''
});

function monthName(value) {
  return new Date(2000, value - 1, 1).toLocaleString('default', { month: 'long' });
}

function onFileChange(event) {
  file.value = event.target.files?.[0] || null;
}

async function loadMagazines() {
  const { data } = await api.get('/magazines', { params: { limit: 100 } });
  magazines.value = data.data;
}

function hydrateFromQuery() {
  const { title, month, year, magazineId } = route.query;
  if (title) form.value.title = title;
  if (month) form.value.month = Number(month);
  if (year) form.value.year = Number(year);
  if (magazineId) form.value.magazineId = Number(magazineId);
}

async function handleUpload() {
  if (!file.value) {
    message.value = 'Please select a PDF file.';
    return;
  }
  message.value = '';
  loading.value = true;
  const body = new FormData();
  body.append('title', form.value.title);
  body.append('month', String(form.value.month));
  body.append('year', String(form.value.year));
  body.append('pdf', file.value);
  if (form.value.magazineId) {
    body.append('magazineId', String(form.value.magazineId));
  }

  try {
    await api.post('/magazines/upload', body, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    message.value = 'Upload successful. Conversion complete!';
    loadMagazines();
  } catch (err) {
    message.value = err.response?.data?.message || 'Upload failed';
  } finally {
    loading.value = false;
  }
}

watch(
  () => route.query,
  () => hydrateFromQuery(),
  { immediate: true }
);

onMounted(() => {
  loadMagazines();
});
</script>

<style scoped>
.admin-shell {
  @apply grid gap-8 bg-slate-100 p-6 md:grid-cols-[260px,1fr];
}
.content header {
  @apply mb-6;
}
.card {
  @apply flex flex-col gap-4 rounded-3xl bg-white p-8 shadow;
}
label {
  @apply flex flex-col gap-2 text-sm font-semibold text-slate-700;
}
input,
select {
  @apply rounded-xl border border-slate-200 px-3 py-2 focus:border-slate-500 focus:outline-none;
}
.form-grid {
  @apply grid gap-4 md:grid-cols-2;
}
button {
  @apply rounded-xl bg-slate-900 py-3 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed;
}
.status {
  @apply text-sm text-emerald-600;
}
</style>
