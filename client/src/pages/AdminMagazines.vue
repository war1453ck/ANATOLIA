<template>
  <div class="admin-shell">
    <AdminSidebar />
    <section class="content">
      <header class="header">
        <div>
          <h1>Manage magazines</h1>
          <p>Preview, delete or jump into the reader instantly.</p>
        </div>
        <RouterLink to="/admin/upload" class="btn">Upload new</RouterLink>
      </header>
      <div class="table">
        <div class="table-head">
          <span>Title</span>
          <span>Issue</span>
          <span>Pages</span>
          <span class="actions">Actions</span>
        </div>
        <div v-for="mag in magazines" :key="mag.id" class="table-row">
          <span>{{ mag.title }}</span>
          <span>{{ formatIssue(mag) }}</span>
          <span>{{ mag.pageCount }}</span>
          <span class="actions">
            <RouterLink :to="`/reader/${mag.id}`" class="ghost">Preview</RouterLink>
            <button class="ghost" @click="prepareReplace(mag)">Replace</button>
            <button class="danger" @click="deleteMagazine(mag.id)">
              Delete
            </button>
          </span>
        </div>
        <p v-if="!loading && !magazines.length" class="empty">No magazines uploaded yet.</p>
      </div>
      <p v-if="message" class="message">{{ message }}</p>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AdminSidebar from '@/components/AdminSidebar.vue';
import api from '@/api';

const magazines = ref([]);
const loading = ref(true);
const message = ref('');
const router = useRouter();

function formatIssue(mag) {
  return new Date(2000, (mag.month || 1) - 1, 1).toLocaleString('default', {
    month: 'short',
    year: 'numeric'
  });
}

async function loadMagazines() {
  loading.value = true;
  try {
    const { data } = await api.get('/magazines', { params: { limit: 100 } });
    magazines.value = data.data;
  } finally {
    loading.value = false;
  }
}

function prepareReplace(mag) {
  router.push({
    path: '/admin/upload',
    query: { magazineId: mag.id, title: mag.title, month: mag.month, year: mag.year }
  });
}

async function deleteMagazine(id) {
  if (!confirm('Delete this magazine permanently?')) return;
  try {
    await api.delete(`/magazines/${id}`);
    message.value = 'Magazine deleted.';
    loadMagazines();
  } catch (err) {
    message.value = err.response?.data?.message || 'Delete failed';
  }
}

onMounted(() => {
  loadMagazines();
});
</script>

<style scoped>
.admin-shell {
  @apply grid gap-8 bg-slate-100 p-6 md:grid-cols-[260px,1fr];
}
.content {
  @apply flex flex-col gap-6;
}
.header {
  @apply flex flex-col gap-3 rounded-3xl bg-white p-6 shadow md:flex-row md:items-center md:justify-between;
}
.btn {
  @apply inline-flex items-center justify-center rounded-2xl bg-slate-900 px-4 py-2 text-white;
}
.table {
  @apply rounded-3xl bg-white p-4 shadow;
}
.table-head,
.table-row {
  @apply grid grid-cols-[2fr,1fr,0.6fr,1.2fr] items-center gap-4 px-2 py-3 text-sm;
}
.table-head {
  @apply text-xs font-semibold uppercase tracking-wide text-slate-500;
}
.table-row {
  @apply border-t text-slate-700;
}
.actions {
  @apply flex flex-wrap gap-2;
}
.ghost {
  @apply rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700;
}
.danger {
  @apply rounded-xl border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600;
}
.empty {
  @apply py-4 text-center text-sm text-slate-500;
}
.message {
  @apply text-sm text-emerald-600;
}
</style>
