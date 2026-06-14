<template>
  <div class="app-wrapper min-h-screen bg-dbBackground text-white font-sans leading-arabic">
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
// Global app root - provides base layout structure for all pages
</script>

<style>
/* Global overrides - ensure full height and proper RTL flow */
.app-wrapper {
  min-height: 100vh;
  min-height: 100dvh;
}
</style>
