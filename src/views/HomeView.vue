<script setup lang="ts">
import MediaOrchestrator from '@/components/MediaOrchestrator.vue'
import RoomLinks from '@/components/RoomLinks.vue'

defineProps<{ embedded?: boolean }>()
</script>

<template>
  <main class="conductor-theme">
    <div class="home-view-container">
      <header class="home-view-header">
        <h1 class="conductor-title">Conductor</h1>
        <RouterLink v-if="!embedded" to="/style">Style Guide</RouterLink>
      </header>
      <MediaOrchestrator>
        <RoomLinks />
      </MediaOrchestrator>
    </div>
  </main>
</template>

<style scoped>
.home-view-container {
  margin: 0 auto;
  max-width: 31rem;
}

.home-view-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.home-view-header a {
  color: var(--warm-gray);
  font-size: 0.875rem;
}
</style>
