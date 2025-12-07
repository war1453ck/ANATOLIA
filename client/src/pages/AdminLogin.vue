<template>
  <section class="auth">
    <form class="panel" @submit.prevent="handleSubmit">
      <h1>Admin Login</h1>
      <p class="subtitle">Access the Anatoliad control room.</p>
      <label>
        Email
        <input v-model="email" type="email" required />
      </label>
      <label>
        Password
        <input v-model="password" type="password" required minlength="6" />
      </label>
      <button type="submit" :disabled="loading">
        {{ loading ? 'Signing in...' : 'Sign In' }}
      </button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>
  </section>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '@/api';

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');
const router = useRouter();
const route = useRoute();

async function handleSubmit() {
  error.value = '';
  loading.value = true;
  try {
    const { data } = await api.post('/auth/login', { email: email.value, password: password.value });
    localStorage.setItem('anatoliad_token', data.token);
    localStorage.setItem('anatoliad_user', JSON.stringify(data.user));
    const redirect = route.query.redirect || '/admin';
    router.push(redirect);
  } catch (err) {
    error.value = err.response?.data?.message || 'Unable to login';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.auth {
  @apply flex min-h-[80vh] items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-600 px-4;
}
.panel {
  @apply flex w-full max-w-md flex-col gap-4 rounded-3xl bg-white/95 p-10 shadow-2xl;
}
.panel h1 {
  @apply text-3xl font-bold text-slate-900;
}
.subtitle {
  @apply text-sm text-slate-500;
}
label {
  @apply flex flex-col gap-2 text-sm font-semibold text-slate-700;
}
input {
  @apply rounded-xl border border-slate-200 px-3 py-2 text-base focus:border-slate-500 focus:outline-none;
}
button {
  @apply rounded-xl bg-slate-900 py-3 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-500;
}
.error {
  @apply text-sm text-rose-600;
}
</style>
