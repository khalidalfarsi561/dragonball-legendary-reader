<template>
  <div class="reader-engine bg-dbBackground min-h-screen text-white relative font-sans leading-arabic overflow-hidden">
    <!-- Top Navigation Bar -->
    <transition name="fade">
      <div
        v-show="!zenMode"
        class="fixed top-0 left-0 w-full bg-black/90 backdrop-blur-md p-4 flex justify-between items-center z-50 border-b border-gray-800 shadow-lg"
      >
        <h1 class="font-display font-black text-2xl text-dbOrange">
          {{ seriesTitle }} - الفصل
          <span class="font-numbers">{{ chapterNumber }}</span>
        </h1>
        <div class="controls flex gap-4 items-center">
          <button
            @click="toggleViewMode"
            class="bg-dbOrange hover:bg-yellow-500 transition-colors text-black px-6 py-2 rounded-md font-bold shadow-md"
          >
            {{ viewMode === 'webtoon' ? 'التبديل لـ التصفح (RTL)' : 'التبديل لـ التمرير العمودي' }}
          </button>
          <button
            @click="toggleZenMode"
            class="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-md font-bold"
          >
            وضع القراءة الصافي
          </button>
        </div>
      </div>
    </transition>

    <!-- Canvas Container -->
    <div
      class="canvas-container mx-auto flex"
      :class="viewMode === 'webtoon' ? 'flex-col items-center' : 'flex-row-reverse justify-center items-center h-screen'"
      @click="toggleZenMode"
      @wheel="handleZoom"
      style="touch-action: none;"
    >
      <div
        v-for="(page, index) in pages"
        :key="page.id"
        class="relative canvas-wrapper group"
        :style="viewMode === 'webtoon' ? 'margin: 0; padding: 0; display: block;' : 'margin: 0 10px;'"
        :class="{ hidden: viewMode === 'rtl' && currentPage !== index }"
      >
        <canvas
          :ref="(el) => setCanvasRef(index, el)"
          class="manga-canvas max-w-full transition-transform duration-200"
          :style="{ transform: 'scale(' + zoomLevel + ')' }"
        ></canvas>

        <!-- Invisible Wall - blocks right-click save -->
        <div
          class="invisible-wall absolute top-0 left-0 w-full h-full z-10 cursor-pointer"
          style="background-image: url('/transparent-wall.png'); position: absolute; pointer-events: auto;"
        ></div>
      </div>
    </div>

    <!-- Bottom Navigation (RTL mode only) -->
    <transition name="fade">
      <div
        v-if="viewMode === 'rtl' && !zenMode"
        class="fixed bottom-8 left-1/2 transform -translate-x-1/2 flex gap-6 z-50 bg-black/80 px-6 py-3 rounded-full backdrop-blur-sm border border-gray-700"
      >
        <button @click.stop="prevPage" class="text-dbOrange font-bold hover:text-white transition-colors">السابق</button>
        <span class="font-numbers text-lg">{{ currentPage + 1 }} / {{ pages.length }}</span>
        <button @click.stop="nextPage" class="text-dbOrange font-bold hover:text-white transition-colors">التالي</button>
      </div>
    </transition>

    <!-- Loading State -->
    <div v-if="pages.length === 0 && !loadingError" class="fixed inset-0 flex items-center justify-center z-40 bg-dbBackground">
      <div class="text-center">
        <svg class="animate-spin h-16 w-16 text-dbOrange mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
        <p class="text-gray-400 font-display text-xl">جاري تحميل الفصل...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-if="loadingError" class="fixed inset-0 flex items-center justify-center z-40 bg-dbBackground">
      <div class="text-center max-w-md">
        <p class="text-red-500 text-xl mb-2 font-bold">خطأ في تحميل الصفحات</p>
        <p class="text-gray-400 mb-6">{{ loadingError }}</p>
        <button @click="loadAndRenderPages" class="bg-dbOrange hover:bg-yellow-500 text-black font-bold py-3 px-8 rounded-lg">إعادة المحاولة</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue';

const props = defineProps<{
  chapterId: string;
  seriesTitle: string;
  chapterNumber: number;
  mangaId: string;
}>();

const emit = defineEmits<{
  (e: 'progress', page: number): void;
}>();

interface Page {
  id: string;
  page_number: number;
  image_data: string;
  encrypted: boolean;
}

const pages = ref<Page[]>([]);
const canvasRefs = ref<Record<number, HTMLCanvasElement | null>>({});
const viewMode = ref<'webtoon' | 'rtl'>('webtoon');
const zenMode = ref(false);
const currentPage = ref(0);
const zoomLevel = ref(1.0);
const loadingError = ref<string | null>(null);

const XOR_KEY = 0xab;

function setCanvasRef(index: number, el: unknown) {
  canvasRefs.value[index] = el as HTMLCanvasElement | null;
}

const API_BASE = 'https://api.dbreader.com';

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('pb_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function loadAndRenderPages() {
  loadingError.value = null;
  pages.value = [];

  try {
    const response = await fetch(
      `${API_BASE}/api/collections/pages/records?filter=(chapter_id='${props.chapterId}')&sort=page_number&perPage=500`,
      { headers: getAuthHeaders() }
    );

    if (!response.ok) {
      throw new Error(`فشل جلب الصفحات: ${response.status}`);
    }

    const data = await response.json();
    pages.value = data.items || data;

    if (pages.value.length === 0) {
      throw new Error('لا توجد صفحات في هذا الفصل');
    }

    await nextTick();

    const processPromises = pages.value.map(async (page, index) => {
      try {
        const imgRes = await fetch(
          `${API_BASE}/api/files/pages/${page.id}/${page.image_data}`,
          { headers: getAuthHeaders() }
        );

        if (!imgRes.ok) {
          throw new Error(`فشل تحميل الصفحة ${index + 1}`);
        }

        const arrayBuffer = await imgRes.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);

        // Decrypt XOR in-memory
        for (let i = 0; i < bytes.length; i++) {
          bytes[i] = bytes[i] ^ XOR_KEY;
        }

        const blob = new Blob([bytes], { type: 'image/webp' });
        const img = new Image();
        const url = URL.createObjectURL(blob);

        return new Promise<void>((resolve) => {
          img.onload = () => {
            const canvas = canvasRefs.value[index];
            if (canvas) {
              const ctx = canvas.getContext('2d');
              if (ctx) {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);
              }
            }
            URL.revokeObjectURL(url);
            resolve();
          };
          img.onerror = () => {
            URL.revokeObjectURL(url);
            resolve();
          };
          img.src = url;
        });
      } catch {
        // skip failed pages
      }
    });

    await Promise.all(processPromises);
  } catch (err) {
    loadingError.value = err instanceof Error ? err.message : 'حدث خطأ غير متوقع';
  }
}

function toggleViewMode() {
  viewMode.value = viewMode.value === 'webtoon' ? 'rtl' : 'webtoon';
  zoomLevel.value = 1.0;
}

function toggleZenMode() {
  zenMode.value = !zenMode.value;
}

function handleZoom(e: WheelEvent) {
  if (e.ctrlKey) {
    e.preventDefault();
    const zoomAmount = e.deltaY * -0.01;
    zoomLevel.value = Math.min(Math.max(1, zoomLevel.value + zoomAmount), 4);
  }
}

function nextPage() {
  if (currentPage.value < pages.value.length - 1) {
    currentPage.value++;
    emit('progress', currentPage.value);
  }
}

function prevPage() {
  if (currentPage.value > 0) {
    currentPage.value--;
    emit('progress', currentPage.value);
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (viewMode.value === 'rtl') {
    if (e.key === 'ArrowRight') prevPage();
    else if (e.key === 'ArrowLeft') nextPage();
  } else {
    if (e.key === 'ArrowDown' || e.key === ' ') window.scrollBy(0, window.innerHeight * 0.8);
    else if (e.key === 'ArrowUp') window.scrollBy(0, -window.innerHeight * 0.8);
  }
  if (e.key === 'Escape') zenMode.value = false;
}

onMounted(() => {
  loadAndRenderPages();
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.backdrop-blur-md {
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.canvas-wrapper {
  display: block;
  line-height: 0;
  font-size: 0;
}

.manga-canvas {
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  pointer-events: none;
}
</style>
