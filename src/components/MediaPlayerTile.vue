<script setup lang="ts">
import { computed } from 'vue'
import { callService } from 'home-assistant-js-websocket'
import type { HassEntity } from 'home-assistant-js-websocket'
import MediaArtwork from './MediaArtwork.vue'
import MediaPlayback from './MediaPlayback.vue'
import { useHomeAssistant } from '@/services/haContext'

const { connect } = useHomeAssistant()

const props = defineProps<{
  entity: HassEntity
  entityId: string
  groupMembers?: HassEntity[]
}>()

// Grab friendly name or fall back to the ID
const displayName = computed(() => {
  return props.entity.attributes.friendly_name || props.entityId
})

// Check if the device is actively streaming or playing content
const isPlaying = computed(() => {
  return props.entity.state === 'playing'
})

const resolvedGroupMembers = computed(() => props.groupMembers || [])

const groupSpeakerRows = computed(() => {
  return [props.entity, ...resolvedGroupMembers.value]
})

const canSetVolume = (speaker: HassEntity) =>
  speaker.state !== 'unavailable' && typeof speaker.attributes.volume_level === 'number'

const groupLabel = computed(() => {
  if (!resolvedGroupMembers.value.length) return null
  return `${displayName.value} Group (${resolvedGroupMembers.value.length + 1} Speakers)`
})

const adjustSpeakerVolume = async (
  targetEntityId: string,
  currentLevel: number,
  direction: 'up' | 'down',
) => {
  try {
    const connection = await connect()
    const step = 0.05
    let newLevel = direction === 'up' ? currentLevel + step : currentLevel - step
    newLevel = Math.max(0, Math.min(1, newLevel))

    await callService(connection, 'media_player', 'volume_set', {
      entity_id: targetEntityId,
      volume_level: newLevel,
    })
  } catch (error) {
    console.error('Failed to change speaker volume:', error)
  }
}

const unjoinSpeaker = async (targetEntityId: string) => {
  try {
    const connection = await connect()
    await callService(connection, 'media_player', 'unjoin', {
      entity_id: targetEntityId,
    })
  } catch (error) {
    console.error('Failed to unjoin speaker from group:', error)
  }
}
</script>

<template>
  <div class="media-player-tile" :class="{ 'is-playing': isPlaying }">
    <div v-if="groupLabel" class="media-player-group-badge">Grouped Zone: {{ groupLabel }}</div>

    <div class="media-player-tile-content">
      <MediaArtwork
        :picture="entity.attributes.entity_picture"
        :video="entityId.includes('apple_tv')"
      />

      <!-- Track Information -->
      <div class="media-player-meta-details">
        <h3 class="media-player-label">{{ displayName }}</h3>

        <div
          v-if="
            ['playing', 'paused', 'buffering'].includes(entity.state) &&
            entity.attributes.media_title
          "
          class="media-player-now-playing"
        >
          <p class="media-player-track-title">
            {{ entity.attributes.media_title }}
          </p>
          <p v-if="entity.attributes.media_artist" class="media-player-track-artist">
            {{ entity.attributes.media_artist }}
          </p>
        </div>

        <div class="media-player-state-row">
          <span class="media-player-state-dot"></span>
          <span class="media-player-state-text">
            {{ entity.state }}
          </span>
        </div>
      </div>
    </div>

    <MediaPlayback :key="entity.entity_id" :entity="entity" />

    <div
      v-if="resolvedGroupMembers.length > 0 || canSetVolume(entity)"
      class="media-player-group-panel"
    >
      <div
        v-for="speaker in groupSpeakerRows"
        :key="speaker.entity_id"
        class="media-player-group-volume-row"
      >
        <div class="media-player-group-speaker-meta">
          <span class="media-player-group-speaker-name">
            {{ speaker.attributes.friendly_name || speaker.entity_id }}
          </span>
          <span
            v-if="typeof speaker.attributes.volume_level === 'number'"
            class="media-player-group-speaker-volume"
          >
            {{ Math.round((speaker.attributes.volume_level || 0) * 100) }}%
          </span>
        </div>

        <div class="media-player-group-controls">
          <button
            class="media-player-group-btn"
            :disabled="!canSetVolume(speaker)"
            @click="
              adjustSpeakerVolume(speaker.entity_id, speaker.attributes.volume_level || 0, 'down')
            "
            aria-label="Lower speaker volume"
          >
            -
          </button>
          <button
            class="media-player-group-btn"
            :disabled="!canSetVolume(speaker)"
            @click="
              adjustSpeakerVolume(speaker.entity_id, speaker.attributes.volume_level || 0, 'up')
            "
            aria-label="Raise speaker volume"
          >
            +
          </button>
          <button
            v-if="speaker.entity_id !== entityId"
            class="media-player-group-unjoin-btn"
            @click="unjoinSpeaker(speaker.entity_id)"
            aria-label="Ungroup speaker"
          >
            Ungroup
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.media-player-tile {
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

.media-player-tile.is-playing {
  box-shadow:
    0 0 0 2px var(--sage),
    0 4px 6px -1px rgb(0 0 0 / 0.1),
    0 2px 4px -2px rgb(0 0 0 / 0.1);
}

.media-player-tile-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.media-player-group-badge {
  position: relative;
  z-index: 1;
  margin-bottom: 0.625rem;
  display: inline-flex;
  border-radius: 9999px;
  border: 1px solid var(--border);
  background-color: var(--panel);
  padding: 0.2rem 0.625rem;
  font-size: 0.75rem;
  line-height: 1rem;
  font-weight: 600;
  color: var(--cream);
}

.media-player-meta-details {
  min-width: 0;
  flex: 1 1 0%;
}

.media-player-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: 700 1.375rem/1.1 var(--heading-font);
  color: var(--cream);
}

.media-player-now-playing {
  margin-top: 0.125rem;
}

.media-player-track-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 700;
  color: var(--cream);
}

.media-player-track-artist {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: var(--warm-gray);
}

.media-player-state-row {
  margin-top: 0.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.media-player-state-dot {
  height: 0.625rem;
  width: 0.625rem;
  border-radius: 9999px;
  background-color: var(--divider);
}

.media-player-state-text {
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 500;
  text-transform: capitalize;
  color: var(--warm-gray);
}

.media-player-group-panel {
  position: relative;
  z-index: 1;
  margin-top: 0.875rem;
  display: grid;
  gap: 0.5rem;
  border-top: 1px solid var(--divider);
  padding-top: 0.75rem;
}

.media-player-group-volume-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.media-player-group-speaker-meta {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.5rem;
}

.media-player-group-speaker-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.8125rem;
  line-height: 1.125rem;
  color: var(--cream);
}

.media-player-group-speaker-volume {
  font-size: 0.75rem;
  line-height: 1rem;
  font-weight: 700;
  color: var(--warm-gray);
}

.media-player-group-controls {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
}

.media-player-group-btn,
.media-player-group-unjoin-btn {
  border: 1px solid var(--border);
  border-radius: 0.45rem;
  background-color: var(--caviar);
  color: var(--cream);
  min-width: 2.75rem;
  min-height: 2.75rem;
  padding: 0.2rem 0.5rem;
  font-size: 0.75rem;
  line-height: 1rem;
  font-weight: 700;
  transition: background-color 160ms;
}

.media-player-group-btn:hover,
.media-player-group-unjoin-btn:hover {
  background-color: var(--divider);
}

.media-player-group-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.media-player-group-unjoin-btn {
  border-color: var(--warm-gray);
}
</style>
