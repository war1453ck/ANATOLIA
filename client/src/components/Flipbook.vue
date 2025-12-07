<template>
  <section class="flipbook" ref="flipbookRef">
    <header class="controls">
      <div class="controls__primary">
        <button class="btn" @click="goPrev" :disabled="currentPage === 1">
          ◀ Prev
        </button>
        <div class="page-indicator">Page {{ currentPage }} / {{ totalPages }}</div>
        <button class="btn" @click="goNext" :disabled="currentPage >= totalPages">
          Next ▶
        </button>
      </div>
      <div class="controls__secondary">
        <label class="control">
          <span>Page</span>
          <input
            type="range"
            min="1"
            :max="sliderMax"
            v-model.number="sliderPage"
            :disabled="!totalPages"
          />
        </label>
        <label class="control">
          <span>Zoom</span>
          <input type="range" min="80" max="200" step="5" v-model.number="zoomPercent" />
        </label>
        <button class="btn" @click="toggleFullscreen">
          {{ isFullscreen ? 'Exit Fullscreen' : 'Fullscreen' }}
        </button>
      </div>
    </header>

    <div
      class="canvas"
      :class="{ single: singlePageMode }"
      :style="{ '--zoom': zoomScale }"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <div
        v-for="page in visiblePages"
        :key="page.pageNumber"
        class="page"
        :class="{ turning: turning && page.pageNumber === currentPage }"
      >
        <img :src="page.url" :alt="`Page ${page.pageNumber}`" loading="lazy" />
        <span class="page-label">{{ page.pageNumber }}</span>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

const props = defineProps({
  pages: {
    type: Array,
    default: () => []
  }
});

const currentPage = ref(1);
const sliderPage = ref(1);
const zoomPercent = ref(100);
const turning = ref(false);
const singlePageMode = ref(false);
const touchStartX = ref(0);
const isFullscreen = ref(false);
const flipbookRef = ref(null);

const totalPages = computed(() => props.pages.length);
const zoomScale = computed(() => zoomPercent.value / 100);
const sliderMax = computed(() => Math.max(totalPages.value, 1));

watch(
  () => props.pages,
  () => {
    currentPage.value = 1;
    sliderPage.value = 1;
  }
);

watch(sliderPage, (value, oldValue) => {
  if (value === oldValue) return;
  goToPage(value);
});

function evaluateLayout() {
  singlePageMode.value = window.innerWidth < 900;
}

function goToPage(target) {
  if (!totalPages.value) return;
  const page = Math.min(Math.max(target, 1), totalPages.value);
  turning.value = true;
  window.setTimeout(() => {
    currentPage.value = page;
    sliderPage.value = page;
    turning.value = false;
  }, 240);
}

function goPrev() {
  goToPage(currentPage.value - 1);
}

function goNext() {
  goToPage(currentPage.value + 1);
}

function onTouchStart(event) {
  touchStartX.value = event.changedTouches[0].screenX;
}

function onTouchEnd(event) {
  const delta = event.changedTouches[0].screenX - touchStartX.value;
  if (Math.abs(delta) < 40) return;
  if (delta < 0) {
    goNext();
  } else {
    goPrev();
  }
}

const visiblePages = computed(() => {
  if (!props.pages.length) return [];
  const current = props.pages[currentPage.value - 1];
  if (!current) return [];
  if (singlePageMode.value) {
    return [current];
  }
  const next = props.pages[currentPage.value];
  return next ? [current, next] : [current];
});

function toggleFullscreen() {
  if (!flipbookRef.value) return;
  if (!document.fullscreenElement) {
    flipbookRef.value.requestFullscreen?.();
    isFullscreen.value = true;
  } else {
    document.exitFullscreen?.();
    isFullscreen.value = false;
  }
}

function fullscreenChanged() {
  isFullscreen.value = Boolean(document.fullscreenElement);
}

onMounted(() => {
  evaluateLayout();
  window.addEventListener('resize', evaluateLayout);
  document.addEventListener('fullscreenchange', fullscreenChanged);
});

onUnmounted(() => {
  window.removeEventListener('resize', evaluateLayout);
  document.removeEventListener('fullscreenchange', fullscreenChanged);
});
</script>

<style scoped>
.flipbook {
  @apply flex flex-col gap-4 rounded-xl bg-white/70 p-4 shadow-lg backdrop-blur;
}
.controls {
  @apply flex flex-col gap-3 md:flex-row md:items-center md:justify-between;
}
.controls__primary,
.controls__secondary {
  @apply flex flex-wrap items-center gap-3;
}
.control {
  @apply flex items-center gap-2 text-sm font-medium;
}
.control input[type='range'] {
  @apply w-32;
}
.btn {
  @apply rounded-md bg-slate-900 px-3 py-1 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-gray-400;
}
.canvas {
  --zoom: 1;
  @apply relative flex min-h-[400px] items-stretch justify-center gap-3 overflow-hidden rounded-xl bg-slate-100 p-4 transition;
}
.canvas .page {
  @apply relative h-full w-full max-w-[420px] origin-left overflow-hidden rounded-lg bg-white shadow-xl transition-transform duration-300;
  transform: scale(var(--zoom));
}
.canvas.single .page {
  @apply origin-center;
}
.page img {
  @apply h-full w-full object-contain;
}
.page-label {
  @apply absolute bottom-2 right-4 rounded bg-black/40 px-2 py-0.5 text-xs text-white;
}
.page.turning {
  animation: flip 0.35s ease;
}
@keyframes flip {
  0% {
    transform: rotateY(0deg) scale(var(--zoom));
  }
  100% {
    transform: rotateY(-180deg) scale(var(--zoom));
  }
}
</style>
