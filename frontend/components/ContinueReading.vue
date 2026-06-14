<template>
  <div
    v-if="lastRead"
    class="continue-reading-card bg-gray-900 border border-gray-800 rounded-xl p-6 flex items-center justify-between shadow-2xl hover:border-dbOrange transition-colors cursor-pointer mb-8"
  >
    <div class="flex items-center gap-6">
      <img
        :src="getCoverUrl(lastRead.mangaId)"
        class="w-24 h-32 object-cover rounded-lg shadow-md"
        alt="غلاف المانجا"
      />
      <div class="info">
        <span class="text-xs font-bold text-dbOrange uppercase tracking-wider">مواصلة القراءة</span>
        <h2 class="text-2xl font-display font-black text-white mt-1">{{ lastRead.mangaTitle }}</h2>
        <p class="text-gray-400 mt-2 font-sans">
          الفصل <span class="font-numbers">{{ lastRead.chapterNumber }}</span>
        </p>
      </div>
    </div>
    <button
      @click="resumeReading"
      class="bg-dbOrange hover:bg-yellow-500 text-black font-bold py-3 px-8 rounded-lg shadow-md transition-transform transform hover:scale-105"
    >
      إكمال القراءة
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

interface LastReadData {
  mangaId: string;
  mangaTitle: string;
  chapterId: string;
  chapterNumber: number;
}

const lastRead = ref<LastReadData | null>(null);

const API_BASE = 'https://api.dbreader.com';

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('pb_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function fetchLastProgress() {
  const userId = localStorage.getItem('pb_user_id');
  if (!userId) return;

  try {
    const res = await fetch(
      `${API_BASE}/api/collections/reading_progress/records?filter=(user='${userId}')&sort=-updated&expand=manga_id,last_chapter_read&limit=1`,
      { headers: getAuthHeaders() }
    );
    const data = await res.json();

    if (data.items && data.items.length > 0) {
      const record = data.items[0];
      const expand = record.expand || {};
      lastRead.value = {
        mangaId: expand.manga_id?.id || '',
        mangaTitle: expand.manga_id?.title || 'سلسلة غير معروفة',
        chapterId: expand.last_chapter_read?.id || '',
        chapterNumber: expand.last_chapter_read?.chapter_number || 0,
      };
    }
  } catch (e) {
    console.error('Error fetching last read chapter', e);
  }
}

function getCoverUrl(mangaId: string): string {
  if (!mangaId) return '';
  return `${API_BASE}/api/files/manga_series/${mangaId}/cover.webp`;
}

function resumeReading() {
  if (lastRead.value) {
    router.push(`/read/${lastRead.value.chapterId}`);
  }
}

onMounted(() => {
  fetchLastProgress();
});
</script>
