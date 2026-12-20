<script setup lang="ts">
import type { HassEntity } from 'home-assistant-js-websocket'
import MediaPlayerTile from '@/components/MediaPlayerTile.vue'
import { mediaFeature } from '@/services/mediaPlayer'
import RoomLinks from '@/components/RoomLinks.vue'
import UnifiedTvTile from '@/components/UnifiedTvTile.vue'

defineProps<{ embedded?: boolean }>()

const swatches = [
  { name: 'Near black', token: '--canvas' },
  { name: 'Caviar', token: '--caviar' },
  { name: 'Warm gray', token: '--warm-gray' },
  { name: 'Cream', token: '--cream' },
  { name: 'Sage', token: '--sage' },
  { name: 'Aged brass', token: '--brass' },
]

function samplePlayer(id: string, state: string, attributes: HassEntity['attributes']): HassEntity {
  return {
    entity_id: `media_player.${id}`,
    state,
    attributes,
    last_changed: '',
    last_updated: '',
    context: { id: 'style-guide', parent_id: null, user_id: null },
  }
}

const clock = samplePlayer('bedroom_clock', 'idle', {
  friendly_name: 'Bedroom Clock',
  volume_level: 0.35,
})
const office = samplePlayer('office', 'playing', {
  friendly_name: 'Office Speaker',
  volume_level: 0.45,
  media_title: 'Blue in Green',
  media_artist: 'Miles Davis',
  media_position: 72,
  media_duration: 337,
  supported_features:
    mediaFeature.pause | mediaFeature.seek | mediaFeature.previous | mediaFeature.next,
})
const diningRoom = samplePlayer('dining_room', 'playing', {
  friendly_name: 'Dining Room',
  volume_level: 0.3,
})
const soundbar = samplePlayer('living_room_soundbar', 'idle', { volume_level: 0.25 })
const tv = samplePlayer('living_room_tv', 'paused', {
  media_title: 'Planet Earth',
  app_name: 'Apple TV',
  media_position: 624,
  media_duration: 2940,
  supported_features: mediaFeature.play,
})
const unavailable = samplePlayer('backyard', 'unavailable', { friendly_name: 'Backyard Speaker' })
</script>

<template>
  <main class="conductor-theme">
    <div class="guide">
      <header>
        <RouterLink v-if="!embedded" to="/">Conductor</RouterLink>
        <h1 class="conductor-title">Style Guide</h1>
      </header>

      <section>
        <h2>Color palette</h2>
        <ul class="swatches">
          <li v-for="swatch in swatches" :key="swatch.token">
            <span class="swatch" :style="{ backgroundColor: `var(${swatch.token})` }"></span>
            {{ swatch.name }}
          </li>
        </ul>
      </section>

      <section class="type-samples">
        <h2>Typography</h2>
        <div>
          <h3>Abhaya Libre</h3>
          <p class="heading-sample">Bedroom Clock</p>
        </div>
        <div>
          <h3>Aileron</h3>
          <p>Master Bedroom · Idle · <strong>35%</strong></p>
        </div>
      </section>

      <section>
        <h2>Room navigation</h2>
        <RoomLinks preview />
      </section>

      <section>
        <h2>Media controls</h2>
        <p>Sample states for the clock, grouped playback, TV, and an unavailable speaker.</p>
        <div class="examples" inert>
          <MediaPlayerTile :entity="clock" :entity-id="clock.entity_id" />
          <MediaPlayerTile
            :entity="office"
            :entity-id="office.entity_id"
            :group-members="[diningRoom]"
          />
          <UnifiedTvTile :beam="soundbar" :atv="tv" room-name="Living Room" />
          <MediaPlayerTile :entity="unavailable" :entity-id="unavailable.entity_id" />
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.guide {
  display: grid;
  gap: 1.75rem;
  max-width: 56rem;
  margin: 0 auto;
}

.guide header a {
  display: inline-block;
  margin-bottom: 0.75rem;
  color: var(--warm-gray);
}

.guide section {
  display: grid;
  gap: 0.75rem;
  padding: clamp(0.75rem, 3vw, 1.25rem);
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  background: var(--panel);
}

.guide h2 {
  font-size: 1.75rem;
}

.swatches,
.examples {
  display: grid;
  gap: 0.75rem;
}

.swatches {
  grid-template-columns: repeat(auto-fit, minmax(5.25rem, 1fr));
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: 0.875rem;
}

.swatch {
  display: block;
  height: 3rem;
  margin-bottom: 0.25rem;
  border: 1px solid var(--border);
  border-radius: 0.35rem;
}

.type-samples h3 {
  margin-bottom: 0.25rem;
  color: var(--warm-gray);
  font:
    700 0.875rem/1.5 'Conductor Aileron',
    sans-serif;
}

.heading-sample {
  font: 700 2rem/1.1 var(--heading-font);
}

.examples {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  align-items: start;
}
</style>
