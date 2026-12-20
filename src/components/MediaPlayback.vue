<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { callService, type HassEntity } from 'home-assistant-js-websocket'
import { useHomeAssistant } from '@/services/haContext'
import {
  formatMediaTime,
  mediaDuration,
  mediaFeature,
  mediaPosition,
  supportsMediaFeature,
} from '@/services/mediaPlayer'

const props = defineProps<{ entity: HassEntity }>()
const { connect } = useHomeAssistant()
const now = ref(Date.now())
const scrubPosition = ref<number | null>(null)
const busy = ref(false)
const errorMessage = ref('')
const playing = computed(() => props.entity.state === 'playing')
const hasCurrentMedia = computed(() =>
  ['playing', 'paused', 'buffering'].includes(props.entity.state),
)
const duration = computed(() => (hasCurrentMedia.value ? mediaDuration(props.entity) : null))
const position = computed(() =>
  hasCurrentMedia.value ? mediaPosition(props.entity, now.value) : null,
)
const shownPosition = computed(() => scrubPosition.value ?? position.value)
const canSeek = computed(
  () =>
    duration.value !== null &&
    position.value !== null &&
    supportsMediaFeature(props.entity, mediaFeature.seek),
)
const actions = computed(() =>
  [
    { label: 'Previous', service: 'media_previous_track', feature: mediaFeature.previous },
    playing.value
      ? { label: 'Pause', service: 'media_pause', feature: mediaFeature.pause }
      : { label: 'Play', service: 'media_play', feature: mediaFeature.play },
    { label: 'Next', service: 'media_next_track', feature: mediaFeature.next },
  ].filter(({ feature }) => supportsMediaFeature(props.entity, feature)),
)

watchEffect((onCleanup) => {
  const attributes = props.entity.attributes
  now.value = Date.now()
  if (
    !playing.value ||
    typeof attributes.media_position !== 'number' ||
    !attributes.media_position_updated_at
  )
    return
  const timer = window.setInterval(() => (now.value = Date.now()), 1000)
  onCleanup(() => window.clearInterval(timer))
})

async function runAction(service: string, data: Record<string, number> = {}) {
  if (busy.value) return
  const entityId = props.entity.entity_id
  busy.value = true
  errorMessage.value = ''
  try {
    await callService(await connect(), 'media_player', service, { ...data, entity_id: entityId })
  } catch {
    errorMessage.value = 'The player did not accept the command.'
  } finally {
    busy.value = false
  }
}

async function seek(event: Event) {
  const value = (event.target as HTMLInputElement).valueAsNumber
  if (canSeek.value && Number.isFinite(value)) {
    await runAction('media_seek', { seek_position: value })
  }
  scrubPosition.value = null
}
</script>

<template>
  <div v-if="actions.length || duration !== null || shownPosition !== null" class="playback">
    <div v-if="duration !== null || shownPosition !== null" class="timeline">
      <input
        v-if="canSeek"
        type="range"
        min="0"
        :max="duration ?? 0"
        step="1"
        :value="shownPosition ?? 0"
        :aria-valuetext="formatMediaTime(shownPosition ?? 0)"
        aria-label="Playback position"
        :disabled="busy"
        @input="scrubPosition = ($event.target as HTMLInputElement).valueAsNumber"
        @change="seek"
        @blur="scrubPosition = null"
        @pointercancel="scrubPosition = null"
      />
      <progress
        v-else-if="duration !== null && shownPosition !== null"
        :max="duration"
        :value="shownPosition"
        aria-label="Playback progress"
      />
      <div class="times">
        <span v-if="shownPosition !== null">{{ formatMediaTime(shownPosition) }}</span>
        <span v-if="duration !== null" class="duration">{{ formatMediaTime(duration) }}</span>
      </div>
    </div>

    <div v-if="actions.length" class="transport" role="group" aria-label="Playback controls">
      <button
        v-for="action in actions"
        :key="action.service"
        type="button"
        :disabled="busy"
        @click="runAction(action.service)"
      >
        {{ action.label }}
      </button>
    </div>
    <p v-if="errorMessage" role="status">{{ errorMessage }}</p>
  </div>
</template>

<style scoped>
.playback {
  position: relative;
  display: grid;
  gap: 0.5rem;
  margin-top: 0.875rem;
}

.timeline input,
.timeline progress {
  display: block;
  width: 100%;
  margin: 0;
  accent-color: var(--sage);
}

.timeline input {
  min-height: 2rem;
  cursor: pointer;
}

.times {
  display: flex;
  font-size: 0.8125rem;
  color: var(--warm-gray);
  font-variant-numeric: tabular-nums;
}

.duration {
  margin-left: auto;
}

.transport {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.transport button {
  min-height: 2.75rem;
  padding: 0.4rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: 0.375rem;
  background: var(--canvas);
  color: var(--cream);
  font-weight: 700;
}

.transport button:hover:not(:disabled) {
  border-color: var(--sage);
}

.transport button:disabled {
  opacity: 0.65;
}
</style>
