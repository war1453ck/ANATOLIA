<template>
  <aside class="sidebar">
    <h2 class="logo">Anatoliad Admin</h2>
    <nav>
      <RouterLink to="/admin" class="link" :class="{ active: isActive('/admin') }">Dashboard</RouterLink>
      <RouterLink to="/admin/magazines" class="link" :class="{ active: isActive('/admin/magazines') }">Magazines</RouterLink>
      <RouterLink to="/admin/upload" class="link" :class="{ active: isActive('/admin/upload') }">Upload PDF</RouterLink>
    </nav>
    <button class="logout" @click="logout">Logout</button>
  </aside>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();

function logout() {
  localStorage.removeItem('anatoliad_token');
  localStorage.removeItem('anatoliad_user');
  router.push('/admin/login');
}

function isActive(path) {
  return route.path === path;
}
</script>

<style scoped>
.sidebar {
  @apply flex h-full min-h-[80vh] w-full max-w-xs flex-col gap-6 rounded-2xl bg-white p-6 shadow-lg;
}
.logo {
  @apply text-xl font-bold text-slate-900;
}
nav {
  @apply flex flex-col gap-2;
}
.link {
  @apply rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100;
}
.link.active {
  @apply bg-slate-900 text-white;
}
.logout {
  @apply mt-auto rounded-lg bg-rose-500 px-3 py-2 text-white transition hover:bg-rose-600;
}
</style>
