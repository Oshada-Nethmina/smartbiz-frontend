export const AI_TYPES = {
  INSIGHT: { label: 'Business Insights', icon: '📊', color: '#7C3AED' },
  EMAIL: { label: 'Email Generator', icon: '✉️', color: '#2563EB' },
  MARKETING: { label: 'Marketing Posts', icon: '📣', color: '#D97706' },
  INVOICE_SUMMARY: { label: 'Invoice Summary', icon: '🧾', color: '#10B981' },
}

// Requests per AI feature, including the ones nobody has used yet
export const countsByType = (usage) => Object.entries(AI_TYPES).map(([type, meta]) => ({
  ...meta, type, count: usage?.byType.find(t => t.name === type)?.count || 0,
}))

// 'YYYY-MM-DD' -> 'Mon'
export const dailyChart = (usage) => (usage?.daily || []).map(d => ({
  day: new Date(`${d.name}T00:00`).toLocaleDateString('en-US', { weekday: 'short' }), requests: d.count,
}))
