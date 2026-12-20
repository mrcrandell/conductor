<script setup lang="ts">
import { computed, ref } from 'vue'
import { useHomeAssistant } from '@/services/haContext'

const props = defineProps<{ picture?: string; video?: boolean }>()
const { baseUrl } = useHomeAssistant()
const failedUrl = ref('')
const artworkUrl = computed(() => {
  if (!props.picture) return ''
  try {
    const url = new URL(props.picture, baseUrl)
    return ['http:', 'https:', 'data:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
})
</script>

<template>
  <div class="media-artwork" aria-hidden="true">
    <img
      v-if="artworkUrl && artworkUrl !== failedUrl"
      :key="artworkUrl"
      :src="artworkUrl"
      alt=""
      loading="lazy"
      @error="failedUrl = ($event.target as HTMLImageElement).src"
    />
    <span v-else>{{ video ? '📺' : '♫' }}</span>
  </div>
</template>

<style scoped>
.media-artwork {
  display: grid;
  place-items: center;
  flex: none;
  width: 4rem;
  height: 4rem;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 0.375rem;
  background: var(--canvas);
  color: var(--brass);
  font-size: 1.5rem;
}

.media-artwork img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
