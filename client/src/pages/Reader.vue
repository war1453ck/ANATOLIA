<template>
  <main class="reader">
    <RouterLink to="/" class="back">← Back to archive</RouterLink>
    <section v-if="loading" class="state">Preparing flipbook…</section>
    <section v-else-if="error" class="state error">{{ error }}</section>
    <section v-else class="content">
      <header>
        <div>
          <p class="eyebrow">Issue</p>
          <h1>{{ magazine.title }}</h1>
          <p>{{ issueLabel }}</p>
        </div>
        <span class="badge">{{ magazine.pageCount }} pages</span>
      </header>
      <Flipbook :pages="magazine.pages" />
    </section>
  </main>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import Flipbook from '@/components/Flipbook.vue';
import api from '@/api';

const route = useRoute();
const magazine = ref(null);
const loading = ref(true);
const error = ref('');

const issueLabel = computed(() => {
  if (!magazine.value) return '';
  return new Date(2000, (magazine.value.month || 1) - 1, 1).toLocaleString('default', {
    month: 'long',
    year: 'numeric'
  });
});

async function loadMagazine() {
  try {
    const { data } = await api.get(`/magazines/${route.params.id}`);
    magazine.value = data;
  } catch (err) {
    error.value = err.response?.data?.message || 'Unable to load magazine';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadMagazine();
});
</script>

<style scoped>
.reader {
  @apply min-h-screen bg-slate-100 p-4 md:p-10;
}
.back {
  @apply mb-4 inline-flex items-center text-sm font-semibold text-slate-600;
}
.content {
  @apply flex flex-col gap-6;
}
header {
  @apply flex flex-col gap-3 rounded-3xl bg-white p-6 shadow md:flex-row md:items-center md:justify-between;
}
.eyebrow {
  @apply text-xs uppercase tracking-[0.3em] text-slate-500;
}
.badge {
  @apply rounded-full bg-slate-900 px-4 py-1 text-sm font-semibold text-white;
}
.state {
  @apply rounded-3xl bg-white p-10 text-center text-slate-500 shadow;
}
.state.error {
  @apply text-rose-500;
}
</style>
