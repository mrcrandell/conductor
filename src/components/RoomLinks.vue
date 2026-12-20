<script setup lang="ts">
import { useHomeAssistant } from '@/services/haContext'

const props = defineProps<{ preview?: boolean }>()
const { baseUrl } = useHomeAssistant()
const rooms = [
  ['Living Room', 'living_room'],
  ['Master Bedroom', 'master_bedroom'],
  ['Office', 'office'],
  ['Dining Room', 'dining_room'],
  ['Backyard', 'backyard'],
  ['Back Door', 'back_door'],
  ['Front Yard', 'front_yard'],
  ['Basement', 'basement'],
  ['System', 'system'],
].map(([name, path]) => ({ name, url: new URL('/home/areas-' + path, baseUrl).href }))
</script>

<template>
  <nav class="rooms" aria-label="Rooms">
    <h2>Rooms</h2>
    <ul>
      <li v-for="room in rooms" :key="room.url">
        <component :is="props.preview ? 'span' : 'a'" :href="props.preview ? undefined : room.url">
          {{ room.name }}
        </component>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.rooms h2 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.rooms ul {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.rooms :is(a, span) {
  display: grid;
  place-items: center;
  height: 100%;
  min-height: 2.75rem;
  padding: 0.4rem;
  border: 1px solid var(--border);
  border-radius: 0.375rem;
  background: var(--caviar);
  color: var(--cream);
  font-size: 0.875rem;
  line-height: 1.2;
  text-align: center;
  text-decoration: none;
}

.rooms a:hover {
  background: var(--panel);
  border-color: var(--brass);
}
</style>
