import { defineStore } from 'pinia';

export interface ReadingProgress {
  chapterId: string;
  page: number;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  viewMode: 'webtoon' | 'rtl';
}

function getApiBase(): string {
  return import.meta.env.NUXT_PUBLIC_API_URL || 'http://localhost:8090';
}

export const useMangaStore = defineStore('manga', {
  state: () => ({
    readingProgress: {} as Record<string, ReadingProgress>,
    userPreferences: {
      theme: 'dark' as const,
      viewMode: 'webtoon' as const,
    } as UserPreferences,
    isAuthenticated: false,
    authToken: null as string | null,
    userId: null as string | null,
  }),

  getters: {
    getProgressForManga: (state) => {
      return (mangaId: string) => state.readingProgress[mangaId] || null;
    },
    isLoggedIn: (state) => state.isAuthenticated,
  },

  actions: {
    setAuth(token: string, userId: string) {
      this.authToken = token;
      this.userId = userId;
      this.isAuthenticated = true;
      if (import.meta.client) {
        localStorage.setItem('pb_token', token);
        localStorage.setItem('pb_user_id', userId);
      }
    },

    logout() {
      this.authToken = null;
      this.userId = null;
      this.isAuthenticated = false;
      this.readingProgress = {};
      if (import.meta.client) {
        localStorage.removeItem('pb_token');
        localStorage.removeItem('pb_user_id');
      }
    },

    restoreAuth() {
      if (import.meta.client) {
        const token = localStorage.getItem('pb_token');
        const userId = localStorage.getItem('pb_user_id');
        if (token && userId) {
          this.authToken = token;
          this.userId = userId;
          this.isAuthenticated = true;
        }
      }
    },

    async updateProgress(mangaId: string, chapterId: string, page: number) {
      // 1. Update in-memory state for instant UI response
      this.readingProgress[mangaId] = { chapterId, page };

      // 2. Sync to PocketBase backend in background
      if (!this.authToken || !this.userId) return;

      const apiBase = getApiBase();

      try {

        // Check if progress record exists first
        const checkRes = await fetch(
          `${apiBase}/api/collections/reading_progress/records?filter=(user='${this.userId}'%26%26manga_id='${mangaId}')&limit=1`,
          {
            headers: { Authorization: `Bearer ${this.authToken}` },
          }
        );
        const checkData = await checkRes.json();

        if (checkData.items && checkData.items.length > 0) {
          // Update existing record
          const record = checkData.items[0];
          await fetch(
            `${apiBase}/api/collections/reading_progress/records/${record.id}`,
            {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${this.authToken}`,
              },
              body: JSON.stringify({
                last_chapter_read: chapterId,
                status: 'Reading',
              }),
            }
          );
        } else {
          // Create new progress record
          await fetch(
            `${apiBase}/api/collections/reading_progress/records`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${this.authToken}`,
              },
              body: JSON.stringify({
                user: this.userId,
                manga_id: mangaId,
                last_chapter_read: chapterId,
                status: 'Reading',
              }),
            }
          );
        }
      } catch (error) {
        console.error('Failed to sync reading progress to server', error);
      }
    },

    async markCompleted(mangaId: string) {
      if (!this.authToken || !this.userId) return;
      const apiBase = getApiBase();
      try {
        const checkRes = await fetch(
          `${apiBase}/api/collections/reading_progress/records?filter=(user='${this.userId}'%26%26manga_id='${mangaId}')&limit=1`,
          {
            headers: { Authorization: `Bearer ${this.authToken}` },
          }
        );
        const checkData = await checkRes.json();
        if (checkData.items && checkData.items.length > 0) {
          const record = checkData.items[0];
          await fetch(
            `${apiBase}/api/collections/reading_progress/records/${record.id}`,
            {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${this.authToken}`,
              },
              body: JSON.stringify({ status: 'Completed' }),
            }
          );
        }
      } catch (error) {
        console.error('Failed to mark manga as completed', error);
      }
    },
  },
});
