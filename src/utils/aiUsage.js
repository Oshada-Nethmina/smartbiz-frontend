import { AI_TYPES } from '@/constants/aiTypes'

// Requests per AI feature, including the ones nobody has used yet
export const countsByType = (usage) => Object.entries(AI_TYPES).map(([type, meta]) => ({
  ...meta, type, count: usage?.byType.find(t => t.name === type)?.count || 0,
}))

// 'YYYY-MM-DD' -> 'Mon'
export const dailyChart = (usage) => (usage?.daily || []).map(d => ({
  day: new Date(`${d.name}T00:00`).toLocaleDateString('en-US', { weekday: 'short' }), requests: d.count,
}))
