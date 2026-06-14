<template>
  <div class="chapter-reader-page min-h-screen bg-dbBackground">
    <!-- Loading State -->
    <div
      v-if="loading"
      class="fixed inset-0 flex items-center justify-center bg-dbBackground z-50"
    >
      <div class="text-center">
        <svg class="animate-spin h-16 w-16 text-dbOrange mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
        <p class="text-gray-400 font-display text-xl">جاري تحميل بيانات الفصل...</p>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-if="error && !loading"
      class="fixed inset-0 flex items-center justify-center bg-dbBackground z-50"
    >
      <div class="text-center max-w-md p-8">
        <p class="text-red-500 text-xl mb-2 font-bold">خطأ</p>
        <p class="text-gray-400 mb-6">{{ error }}</p>
        <button
          @click="router.push('/')"
          class="bg-dbOrange hover:bg-yellow-500 text-black font-bold py-3 px-8 rounded-lg"
        >
          العودة للرئيسية
        </button>
      </div>
    </div>

    <!-- Chapter Selection (when viewing series) -->
    <div
      v-if="!loading && !error && isSeriesView && chapters.length > 0"
      class="chapter-selector max-w-4xl mx-auto px-4 pt-8"
    >
      <button
        @click="router.push('/')"
        class="text-gray-400 hover:text-white mb-6 inline-flex items-center gap-2 transition-colors"
      >
        <span>&larr;</span> العودة للرئيسية
      </button>

      <h1 class="font-display font-black text-3xl text-white mb-2">{{ seriesInfo.title }}</h1>
      <p class="text-gray-400 mb-6">{{ seriesInfo.description }}</p>

      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        <button
          v-for="ch in chapters"
          :key="ch.id"
          @click="openChapter(ch)"
          class="bg-gray-900 border border-gray-800 hover:border-dbOrange rounded-lg p-3 text-center transition-colors"
        >
          <span class="font-numbers text-lg text-white">{{ ch.chapter_number }}</span>
          <p class="text-gray-500 text-xs mt-1 truncate">{{ ch.title || 'بدون عنوان' }}</p>
        </button>
      </div>
    </div>

    <!-- Manga Reader (when chapter is selected) -->
    <MangaReader
      v-if="!loading && !error && activeChapter"
      :chapter-id="activeChapter.id"
      :series-title="seriesInfo.title"
      :chapter-number="activeChapter.chapter_number"
      :manga-id="seriesInfo.id"
      @progress="onPageProgress"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMangaStore } from '~/stores/mangaReader';

const route = useRoute();
const router = useRouter();
const store = useMangaStore();

const API_BASE = 'https://api.dbreader.com';

const chapterId = computed(() => route.params.chapter_id as string);

const loading = ref(true);
const error = ref<string | null>(null);

interface SeriesInfo {
  id: string;
  title: string;
  description: string;
  cover_image: string;
  author: string;
  status: string;
}

interface ChapterInfo {
  id: string;
  chapter_number: number;
  title: string;
  manga_id: string;
}

const seriesInfo = ref<SeriesInfo>({
  id: '',
  title: '',
  description: '',
  cover_image: '',
  author: '',
  status: '',
});
const chapters = ref<ChapterInfo[]>([]);
const activeChapter = ref<ChapterInfo | null>(null);
const isSeriesView = ref(false);

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('pb_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function loadChapterData() {
  loading.value = true;
  error.value = null;

  try {
    // Try to fetch as a chapter first
    const chRes = await fetch(
      `${API_BASE}/api/collections/chapters/records/${chapterId.value}?expand=manga_id`,
      { headers: getAuthHeaders() }
    );

    if (chRes.ok) {
      // It's a chapter ID - load reader
      const chData = await chRes.json();
      activeChapter.value = {
        id: chData.id,
        chapter_number: chData.chapter_number,
        title: chData.title || '',
        manga_id: chData.manga_id || chData.expand?.manga_id?.id || '',
      };

      const expanded = chData.expand?.manga_id;
      if (expanded) {
        seriesInfo.value = {
          id: expanded.id,
          title: expanded.title,
          description: expanded.description || '',
          cover_image: expanded.cover_image || '',
          author: expanded.author || '',
          status: expanded.status || '',
        };
      }
      isSeriesView.value = false;
      loading.value = false;
      return;
    }

    // If not a chapter, try as manga_series ID - show chapter list
    const seriesRes = await fetch(
      `${API_BASE}/api/collections/manga_series/records/${chapterId.value}`,
      { headers: getAuthHeaders() }
    );

    if (!seriesRes.ok) {
      throw new Error('المحتوى المطلوب غير موجود');
    }

    const seriesData = await seriesRes.json();
    seriesInfo.value = {
      id: seriesData.id,
      title: seriesData.title,
      description: seriesData.description || '',
      cover_image: seriesData.cover_image || '',
      author: seriesData.author || '',
      status: seriesData.status || '',
    };

    // Fetch chapters for this series
    const chListRes = await fetch(
      `${API_BASE}/api/collections/chapters/records?filter=(manga_id='${seriesData.id}')&sort=chapter_number&perPage=200`,
      { headers: getAuthHeaders() }
    );

    if (chListRes.ok) {
      const chListData = await chListRes.json();
      chapters.value = (chListData.items || []).map((ch: any) => ({
        id: ch.id,
        chapter_number: ch.chapter_number,
        title: ch.title || '',
        manga_id: ch.manga_id,
      }));
    }

    isSeriesView.value = true;
    activeChapter.value = null;
    loading.value = false;
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'حدث خطأ غير متوقع';
    loading.value = false;
  }
}

function openChapter(ch: ChapterInfo) {
  router.push(`/read/${ch.id}`);
}

function onPageProgress(page: number) {
  if (activeChapter.value && seriesInfo.value.id) {
    store.updateProgress(seriesInfo.value.id, activeChapter.value.id, page);
  }
}

onMounted(() => {
  store.restoreAuth();
  loadChapterData();
});
</script>
