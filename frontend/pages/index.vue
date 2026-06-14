<template>
  <div class="home-page min-h-screen bg-dbBackground">
    <!-- Header -->
    <header class="border-b border-gray-800 bg-black/50 backdrop-blur-md sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <h1 class="font-display font-black text-3xl text-dbOrange tracking-tight">
          🐉 دراغون بول الأسطورية
        </h1>
        <div class="flex gap-4 items-center">
          <button
            v-if="!isLoggedIn"
            @click="showLoginModal = true"
            class="bg-dbOrange hover:bg-yellow-500 text-black font-bold px-6 py-2 rounded-lg transition-colors"
          >
            تسجيل الدخول
          </button>
          <button
            v-else
            @click="handleLogout"
            class="bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold px-6 py-2 rounded-lg transition-colors"
          >
            تسجيل الخروج
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-8">
      <!-- Continue Reading Section -->
      <ContinueReading />

      <!-- Series Grid -->
      <section>
        <h2 class="font-display font-black text-2xl text-white mb-6">سلاسل دراغون بول</h2>
        <div v-if="loading" class="text-center py-20">
          <svg class="animate-spin h-12 w-12 text-dbOrange mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
          <p class="text-gray-400 mt-4">جاري تحميل السلاسل...</p>
        </div>
        <div v-else-if="error" class="text-center py-20">
          <p class="text-red-500 text-lg">{{ error }}</p>
          <button @click="fetchSeries" class="mt-4 bg-dbOrange text-black font-bold px-6 py-2 rounded-lg">إعادة المحاولة</button>
        </div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <div
            v-for="series in seriesList"
            :key="series.id"
            class="series-card bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-dbOrange transition-all duration-300 hover:shadow-xl hover:shadow-dbOrange/10 cursor-pointer group"
            @click="openSeries(series.id)"
          >
            <div class="relative aspect-[3/4] overflow-hidden bg-gray-800">
              <img
                :src="getSeriesCoverUrl(series)"
                :alt="series.title"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div class="absolute top-2 right-2">
                <span
                  class="text-xs font-bold px-2 py-1 rounded"
                  :class="series.status === 'Completed' ? 'bg-green-600 text-white' : 'bg-dbOrange text-black'"
                >
                  {{ series.status === 'Completed' ? 'مكتملة' : 'مستمرة' }}
                </span>
              </div>
            </div>
            <div class="p-4">
              <h3 class="font-display font-bold text-lg text-white group-hover:text-dbOrange transition-colors">{{ series.title }}</h3>
              <p class="text-gray-500 text-sm mt-1">{{ series.author }}</p>
              <p class="text-gray-400 text-sm mt-2 line-clamp-2">{{ series.description }}</p>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Login Modal -->
    <div
      v-if="showLoginModal"
      class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      @click.self="showLoginModal = false"
    >
      <div class="bg-gray-900 border border-gray-800 rounded-2xl p-8 max-w-md w-full">
        <h2 class="font-display font-black text-2xl text-white mb-6 text-center">تسجيل الدخول</h2>
        <form @submit.prevent="handleLogin">
          <div class="mb-4">
            <label class="block text-gray-400 text-sm mb-2">البريد الإلكتروني</label>
            <input
              v-model="loginEmail"
              type="email"
              required
              class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-dbOrange focus:outline-none transition-colors"
              placeholder="example@email.com"
            />
          </div>
          <div class="mb-6">
            <label class="block text-gray-400 text-sm mb-2">كلمة المرور</label>
            <input
              v-model="loginPassword"
              type="password"
              required
              class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-dbOrange focus:outline-none transition-colors"
              placeholder="********"
            />
          </div>
          <p v-if="loginError" class="text-red-500 text-sm mb-4">{{ loginError }}</p>
          <button
            type="submit"
            class="w-full bg-dbOrange hover:bg-yellow-500 text-black font-bold py-3 rounded-lg transition-colors"
            :disabled="loginLoading"
          >
            {{ loginLoading ? 'جاري تسجيل الدخول...' : 'دخول' }}
          </button>
        </form>
        <p class="text-gray-500 text-sm mt-4 text-center">
          لا تملك حساباً؟
          <button @click="showLoginModal = false; showRegisterModal = true" class="text-dbOrange hover:underline">إنشاء حساب</button>
        </p>
      </div>
    </div>

    <!-- Register Modal -->
    <div
      v-if="showRegisterModal"
      class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      @click.self="showRegisterModal = false"
    >
      <div class="bg-gray-900 border border-gray-800 rounded-2xl p-8 max-w-md w-full">
        <h2 class="font-display font-black text-2xl text-white mb-6 text-center">إنشاء حساب جديد</h2>
        <form @submit.prevent="handleRegister">
          <div class="mb-4">
            <label class="block text-gray-400 text-sm mb-2">اسم المستخدم</label>
            <input
              v-model="regUsername"
              type="text"
              required
              class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-dbOrange focus:outline-none transition-colors"
            />
          </div>
          <div class="mb-4">
            <label class="block text-gray-400 text-sm mb-2">البريد الإلكتروني</label>
            <input
              v-model="regEmail"
              type="email"
              required
              class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-dbOrange focus:outline-none transition-colors"
            />
          </div>
          <div class="mb-6">
            <label class="block text-gray-400 text-sm mb-2">كلمة المرور</label>
            <input
              v-model="regPassword"
              type="password"
              required
              class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-dbOrange focus:outline-none transition-colors"
            />
          </div>
          <p v-if="regError" class="text-red-500 text-sm mb-4">{{ regError }}</p>
          <button
            type="submit"
            class="w-full bg-dbOrange hover:bg-yellow-500 text-black font-bold py-3 rounded-lg transition-colors"
            :disabled="regLoading"
          >
            {{ regLoading ? 'جاري إنشاء الحساب...' : 'إنشاء حساب' }}
          </button>
        </form>
        <p class="text-gray-500 text-sm mt-4 text-center">
          لديك حساب بالفعل؟
          <button @click="showRegisterModal = false; showLoginModal = true" class="text-dbOrange hover:underline">تسجيل الدخول</button>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useMangaStore } from '~/stores/mangaReader';

const router = useRouter();
const store = useMangaStore();

const API_BASE = 'https://api.dbreader.com';

const seriesList = ref<any[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const isLoggedIn = ref(false);

// Login state
const showLoginModal = ref(false);
const loginEmail = ref('');
const loginPassword = ref('');
const loginError = ref('');
const loginLoading = ref(false);

// Register state
const showRegisterModal = ref(false);
const regUsername = ref('');
const regEmail = ref('');
const regPassword = ref('');
const regError = ref('');
const regLoading = ref(false);

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('pb_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function fetchSeries() {
  loading.value = true;
  error.value = null;
  try {
    const res = await fetch(`${API_BASE}/api/collections/manga_series/records?sort=-created&perPage=50`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('فشل تحميل السلاسل');
    const data = await res.json();
    seriesList.value = data.items || [];
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'حدث خطأ';
  } finally {
    loading.value = false;
  }
}

function getSeriesCoverUrl(series: any): string {
  if (!series.cover_image) return '';
  return `${API_BASE}/api/files/manga_series/${series.id}/${series.cover_image}`;
}

function openSeries(seriesId: string) {
  router.push(`/read/${seriesId}`);
}

async function handleLogin() {
  loginLoading.value = true;
  loginError.value = '';
  try {
    const res = await fetch(`${API_BASE}/api/collections/users/auth-with-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identity: loginEmail.value,
        password: loginPassword.value,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      loginError.value = data.message || 'بيانات الدخول غير صحيحة';
      return;
    }
    store.setAuth(data.token, data.record.id);
    isLoggedIn.value = true;
    showLoginModal.value = false;
    loginEmail.value = '';
    loginPassword.value = '';
  } catch {
    loginError.value = 'فشل الاتصال بالخادم';
  } finally {
    loginLoading.value = false;
  }
}

async function handleRegister() {
  regLoading.value = true;
  regError.value = '';
  try {
    const res = await fetch(`${API_BASE}/api/collections/users/records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: regUsername.value,
        email: regEmail.value,
        password: regPassword.value,
        passwordConfirm: regPassword.value,
        role: 'user',
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      regError.value = data.message || 'فشل إنشاء الحساب';
      return;
    }
    // Auto-login
    loginEmail.value = regEmail.value;
    loginPassword.value = regPassword.value;
    showRegisterModal.value = false;
    await handleLogin();
  } catch {
    regError.value = 'فشل الاتصال بالخادم';
  } finally {
    regLoading.value = false;
  }
}

function handleLogout() {
  store.logout();
  isLoggedIn.value = false;
}

onMounted(() => {
  store.restoreAuth();
  isLoggedIn.value = store.isAuthenticated;
  fetchSeries();
});
</script>
