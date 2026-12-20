<script setup lang="ts">
import { computed } from 'vue'
import type { HassEntity } from 'home-assistant-js-websocket'
import { callService } from 'home-assistant-js-websocket'
import MediaArtwork from './MediaArtwork.vue'
import MediaPlayback from './MediaPlayback.vue'
import { useHomeAssistant } from '@/services/haContext'

const { connect } = useHomeAssistant()

const props = defineProps<{
  beam?: HassEntity // Sonos Beam (media_player.living_room)
  atv?: HassEntity // Apple TV (media_player.living_room_tv)
  roomName?: string
}>()

const displayRoomName = computed(() => {
  return props.roomName || 'Room'
})

const activePlayer = computed(() => {
  const players = [props.atv, props.beam]
  return (
    players.find((player) => player?.state === 'playing') ??
    players.find((player) => player?.state === 'buffering') ??
    players.find((player) => player?.state === 'paused') ??
    players.find((player) => player && !['off', 'unknown', 'unavailable'].includes(player.state))
  )
})

const isTvActive = computed(() => activePlayer.value?.state === 'playing')
const activeSource = computed(() => {
  const player = activePlayer.value
  if (!player || !['playing', 'paused', 'buffering'].includes(player.state)) return 'idle'
  return player.entity_id === props.atv?.entity_id ? 'apple_tv' : 'sonos'
})

// Dynamic labels
const mediaTitle = computed(() => {
  if (activeSource.value === 'apple_tv') {
    return props.atv?.attributes.media_title || 'Watching Apple TV'
  }
  if (activeSource.value === 'sonos') {
    return props.beam?.attributes.media_title || 'Playing Music'
  }
  return 'TV'
})

const mediaSubtitle = computed(() => {
  if (activeSource.value === 'apple_tv') {
    return props.atv?.attributes.app_name || 'Apple TV'
  }
  if (activeSource.value === 'sonos') {
    return props.beam?.attributes.media_artist || 'Sonos'
  }
  return 'Idle'
})

const volumeAvailable = computed(
  () =>
    props.beam?.state !== 'unavailable' && typeof props.beam?.attributes.volume_level === 'number',
)

const currentVolume = computed(() => {
  if (!props.beam || !volumeAvailable.value) return 0
  return Math.round((props.beam.attributes.volume_level || 0) * 100)
})

// --- Live HA Service Callbacks ---

// Sends a direct raw decimal (0.0 to 1.0) back to the Sonos Beam
const adjustVolume = async (direction: 'up' | 'down') => {
  if (!props.beam || !volumeAvailable.value) return

  try {
    const connection = await connect()
    const step = 0.05 // Adjust volume by 5% increments
    const currentLevel = props.beam.attributes.volume_level || 0

    let newLevel = direction === 'up' ? currentLevel + step : currentLevel - step
    // Clamp values safely between 0% and 100%
    newLevel = Math.max(0, Math.min(1, newLevel))

    await callService(connection, 'media_player', 'volume_set', {
      entity_id: props.beam.entity_id,
      volume_level: newLevel,
    })

    console.log(`Volume set to ${Math.round(newLevel * 100)}%`)
  } catch (error) {
    console.error('Failed to change Sonos volume:', error)
  }
}
</script>

<template>
  <div class="unified-tv-card" :class="{ 'is-active': isTvActive }">
    <div class="card-content">
      <div class="media-meta-group">
        <MediaArtwork
          :picture="activePlayer?.attributes.entity_picture"
          :video="activeSource !== 'sonos'"
        />

        <!-- Metadata Text -->
        <div class="meta-details">
          <div class="meta-header">
            <span class="room-label">{{ displayRoomName }}</span>
            <span v-if="activeSource !== 'idle'" class="source-badge" :class="activeSource">
              {{ activeSource === 'apple_tv' ? 'TV' : 'Music' }}
            </span>
          </div>

          <h3 class="track-title">
            {{ mediaTitle }}
          </h3>
          <p class="track-subtitle">
            {{ mediaSubtitle }}
          </p>
        </div>
      </div>

      <MediaPlayback v-if="activePlayer" :key="activePlayer.entity_id" :entity="activePlayer" />

      <!-- Unified Audio Controller Block -->
      <div v-if="volumeAvailable" class="audio-controls-panel">
        <div class="volume-status">
          <span class="speaker-icon">🔊</span>
          <span class="volume-percentage">{{ currentVolume }}%</span>
        </div>

        <div class="btn-group">
          <button
            @click="adjustVolume('down')"
            class="btn-vol btn-vol-down"
            aria-label="Volume Down"
          >
            Vol -
          </button>
          <button @click="adjustVolume('up')" class="btn-vol btn-vol-up" aria-label="Volume Up">
            Vol +
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.unified-tv-card {
  position: relative;
  overflow: hidden;
  border-radius: 0.5rem;
  border: 1px solid var(--border);
  background: linear-gradient(150deg, var(--caviar), var(--panel));
  padding: 1rem;
  color: var(--cream);
  box-shadow:
    0 4px 6px -1px rgb(0 0 0 / 0.1),
    0 2px 4px -2px rgb(0 0 0 / 0.1);
  transition: all 300ms;
}

.unified-tv-card.is-active {
  box-shadow:
    0 0 0 2px var(--sage),
    0 4px 6px -1px rgb(0 0 0 / 0.1),
    0 2px 4px -2px rgb(0 0 0 / 0.1);
}

.card-content {
  position: relative;
  z-index: 1;
}

.media-meta-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.meta-details {
  min-width: 0;
  flex: 1 1 0%;
}

.meta-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.room-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: 700 1.375rem/1.1 var(--heading-font);
  color: var(--cream);
}

.source-badge {
  display: inline-flex;
  align-items: center;
  border-radius: 9999px;
  border: 1px solid var(--border);
  background-color: var(--caviar);
  padding: 0.125rem 0.5rem;
  font-size: 0.75rem;
  line-height: 1rem;
  font-weight: 600;
  color: var(--warm-gray);
}

.source-badge.apple_tv {
  border-color: var(--border);
  background-color: var(--panel);
  color: var(--cream);
}

.source-badge.sonos {
  border-color: var(--sage);
  background-color: var(--ink);
  color: var(--sage);
}

.track-title {
  margin-top: 0.125rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 700;
  color: var(--cream);
}

.track-subtitle {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: var(--warm-gray);
}

.audio-controls-panel {
  margin-top: 0.875rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border-top: 1px solid var(--divider);
  padding-top: 0.75rem;
}

.volume-status {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  color: var(--warm-gray);
}

.speaker-icon {
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.volume-percentage {
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 600;
}

.btn-group {
  display: inline-flex;
  gap: 0.5rem;
}

.btn-vol {
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  background-color: var(--caviar);
  color: var(--cream);
  min-width: 2.75rem;
  min-height: 2.75rem;
  padding: 0.35rem 0.65rem;
  font-size: 0.75rem;
  line-height: 1rem;
  font-weight: 700;
  transition:
    background-color 160ms,
    border-color 160ms,
    transform 120ms;
}

.btn-vol:hover {
  background-color: var(--divider);
}

.btn-vol:active {
  transform: scale(0.98);
}

.btn-vol-down {
  border-color: var(--warm-gray);
}

.btn-vol-up {
  border-color: var(--brass);
  background-color: var(--caviar);
}

.btn-vol-up:hover {
  background-color: var(--caviar);
}
</style>
