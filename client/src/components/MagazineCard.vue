<template>
  <article class="card">
    <img :src="magazine.coverImageUrl" :alt="magazine.title" class="cover" loading="lazy" />
    <div class="body">
      <h3>{{ magazine.title }}</h3>
      <p class="meta">{{ monthName }} {{ magazine.year }}</p>
      <p class="pages">{{ magazine.pageCount }} pages</p>
      <div class="actions">
        <RouterLink :to="`/reader/${magazine.id}`" class="btn">
          Read
        </RouterLink>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  magazine: {
    type: Object,
    required: true
  }
});

const monthName = computed(() => {
  return new Date(2000, (props.magazine.month || 1) - 1, 1).toLocaleString('default', {
    month: 'long'
  });
});
</script>

<style scoped>
.card {
  @apply flex flex-col overflow-hidden rounded-2xl bg-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl;
}
.cover {
  @apply h-56 w-full object-cover;
}
.body {
  @apply flex flex-1 flex-col gap-2 p-4;
}
.meta {
  @apply text-sm font-medium text-slate-600;
}
.pages {
  @apply text-xs uppercase tracking-wide text-slate-500;
}
.actions {
  @apply mt-auto;
}
.btn {
  @apply inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-white transition hover:bg-slate-800;
}
</style>
