import React from 'react'
import { Chip } from '@mui/material'

export default function StatusChip({ label, type = 'info', size = 'small' }) {
  const colorMap = { success: 'success', danger: 'error', warning: 'warning', info: 'info', default: 'default' }
  return <Chip label={label} color={colorMap[type] || 'default'} size={size} />
}
