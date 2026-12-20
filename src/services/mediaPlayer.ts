import type { HassEntity } from 'home-assistant-js-websocket'

export const mediaFeature = {
  pause: 1,
  seek: 2,
  previous: 16,
  next: 32,
  play: 16384,
} as const

export function supportsMediaFeature(entity: HassEntity, feature: number) {
  return (
    entity.state !== 'unavailable' &&
    entity.state !== 'unknown' &&
    entity.state !== 'off' &&
    ((entity.attributes.supported_features ?? 0) & feature) !== 0
  )
}

export function mediaDuration(entity: HassEntity) {
  const duration = entity.attributes.media_duration
  return typeof duration === 'number' && Number.isFinite(duration) && duration > 0 ? duration : null
}

export function mediaPosition(entity: HassEntity, now: number) {
  const { media_position: position, media_position_updated_at: updatedAt } = entity.attributes
  if (typeof position !== 'number' || !Number.isFinite(position)) return null

  const timestamp = typeof updatedAt === 'string' ? Date.parse(updatedAt) : NaN
  const elapsed =
    entity.state === 'playing' && Number.isFinite(timestamp)
      ? Math.max(0, (now - timestamp) / 1000)
      : 0

  return Math.min(Math.max(0, position + elapsed), mediaDuration(entity) ?? Infinity)
}

export function formatMediaTime(seconds: number) {
  const total = Math.floor(seconds)
  const minutes = Math.floor(total / 60) % 60
  const remainder = String(total % 60).padStart(2, '0')
  if (total < 3600) return `${minutes}:${remainder}`
  return `${Math.floor(total / 3600)}:${String(minutes).padStart(2, '0')}:${remainder}`
}
