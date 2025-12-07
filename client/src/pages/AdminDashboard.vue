<template>
  <div class="admin-shell">
    <AdminSidebar />
    <section class="content">
      <header class="hero">
        <div>
          <p class="eyebrow">Welcome back</p>
          <h1>Control your monthly issues</h1>
          <p class="muted">Upload, preview and manage every Anatoliad release.</p>
        </div>
        <RouterLink to="/admin/upload" class="primary">Upload New PDF</RouterLink>
      </header>

      <section class="stats">
        <article>
          <p>Total Magazines</p>
          <h2>{{ stats.total }}</h2>
        </article>
        <article>
          <p>Latest Issue</p>
          <h2>{{ stats.latestLabel }}</h2>
        </article>
        <article>
          <p>Pages Converted</p>
          <h2>{{ stats.totalPages }}</h2>
        </article>
      </section>

      <section class="list">
        <div class="list-head">
          <h3>Recent uploads</h3>
          <RouterLink to="/admin/magazines">See all</RouterLink>
        </div>
        <ul>
          <li v-for="mag in magazines" :key="mag.id">
            <div>
              <strong>{{ mag.title }}</strong>
              <span>{{ formatIssue(mag) }}</span>
            </div>
            <RouterLink :to="`/reader/${mag.id}`">Open</RouterLink>
          </li>
        </ul>
      </section>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import AdminSidebar from '@/components/AdminSidebar.vue';
import api from '@/api';

const magazines = ref([]);
const stats = ref({ total: 0, totalPages: 0, latestLabel: '—' });

function formatIssue(mag) {
  return new Date(2000, (mag.month || 1) - 1, 1).toLocaleString('default', {
    month: 'long',
    year: 'numeric'
  });
}

async function loadDashboard() {
  try {
    const { data } = await api.get('/magazines', { params: { limit: 5 } });
    magazines.value = data.data;
    const totalPages = data.data.reduce((sum, mag) => sum + (mag.pageCount || 0), 0);
    const latest = data.data[0];
    stats.value = {
      total: data.meta.total,
      totalPages,
      latestLabel: latest ? formatIssue(latest) : '—'
    };
  } catch (error) {
    magazines.value = [];
    stats.value = { total: 0, totalPages: 0, latestLabel: '—' };
  }
}

onMounted(() => {
  loadDashboard();
});
</script>

<style scoped>
.admin-shell {
  @apply grid gap-8 p-6 md:grid-cols-[260px,1fr] bg-slate-100 min-h-screen;
}
.content {
  @apply flex flex-col gap-8;
}
.hero {
  @apply flex flex-col justify-between gap-4 rounded-3xl bg-slate-900 p-8 text-white lg:flex-row lg:items-center;
}
.eyebrow {
  @apply text-xs uppercase tracking-[0.3em] text-white/60;
}
.hero h1 {
  @apply text-3xl font-semibold;
}
.primary {
  @apply inline-flex items-center justify-center rounded-2xl bg-white px-5 py-3 font-semibold text-slate-900;
}
.stats {
  @apply grid gap-4 sm:grid-cols-3;
}
.stats article {
  @apply rounded-2xl bg-white p-6 shadow;
}
.stats h2 {
  @apply text-3xl font-bold;
}
.list {
  @apply rounded-2xl bg-white p-6 shadow;
}
.list-head {
  @apply mb-4 flex items-center justify-between;
}
.list ul {
  @apply flex flex-col divide-y;
}
.list li {
  @apply flex items-center justify-between py-3;
}
.list span {
  @apply text-sm text-slate-500;
}
</style>
