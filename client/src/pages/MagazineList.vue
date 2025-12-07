<template>
  <main class="landing">
    <section class="hero">
      <div>
        <p class="eyebrow">Anatoliad Archive</p>
        <h1>Immerse in every digital issue</h1>
        <p class="muted">Swipe-ready flipbooks, curated per month with immersive reading controls.</p>
      </div>
      <RouterLink to="/admin/login" class="admin-link">Admin sign in</RouterLink>
    </section>
    <section class="filters">
      <label>
        Year
        <select v-model="filters.year" @change="loadMagazines">
          <option value="">All years</option>
          <option v-for="year in yearOptions" :key="year" :value="year">{{ year }}</option>
        </select>
      </label>
      <label>
        Month
        <select v-model="filters.month" @change="loadMagazines">
          <option value="">All months</option>
          <option v-for="month in 12" :key="month" :value="month">
            {{ monthName(month) }}
          </option>
        </select>
      </label>
    </section>
    <section>
      <div v-if="loading" class="loading">Loading magazines…</div>
      <div v-else-if="!magazines.length" class="empty">No magazines found for the selected filters.</div>
      <div v-else class="cards">
        <MagazineCard v-for="magazine in magazines" :key="magazine.id" :magazine="magazine" />
      </div>
    </section>
  </main>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import MagazineCard from '@/components/MagazineCard.vue';
import api from '@/api';

const magazines = ref([]);
const loading = ref(true);
const filters = reactive({ year: '', month: '' });
const yearOptions = ref([]);

function monthName(value) {
  return new Date(2000, value - 1, 1).toLocaleString('default', { month: 'long' });
}

async function loadMagazines() {
  loading.value = true;
  try {
    const params = {};
    if (filters.year) params.year = filters.year;
    if (filters.month) params.month = filters.month;
    params.limit = 100;
    const { data } = await api.get('/magazines', { params });
    magazines.value = data.data;
    if (!yearOptions.value.length) {
      const years = new Set(data.data.map((mag) => mag.year));
      yearOptions.value = Array.from(years).sort((a, b) => b - a);
    }
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadMagazines();
});
</script>

<style scoped>
.landing {
  @apply flex min-h-screen flex-col gap-8 bg-gradient-to-b from-slate-50 to-white p-6 md:p-12;
}
.hero {
  @apply flex flex-col gap-4 rounded-3xl bg-slate-900 p-8 text-white lg:flex-row lg:items-center lg:justify-between;
}
.hero h1 {
  @apply text-4xl font-semibold;
}
.eyebrow {
  @apply text-xs uppercase tracking-[0.2em] text-white/70;
}
.muted {
  @apply text-white/80;
}
.admin-link {
  @apply inline-flex items-center justify-center rounded-2xl bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20;
}
.filters {
  @apply grid gap-4 rounded-3xl bg-white p-6 shadow md:grid-cols-2 lg:grid-cols-3;
}
label {
  @apply flex flex-col gap-2 text-sm font-semibold uppercase tracking-wide text-slate-600;
}
select {
  @apply rounded-2xl border border-slate-200 px-3 py-2 focus:border-slate-500 focus:outline-none;
}
.cards {
  @apply grid gap-6 sm:grid-cols-2 lg:grid-cols-3;
}
.loading,
.empty {
  @apply rounded-3xl bg-white p-10 text-center text-slate-500 shadow;
}
</style>
