import React from 'react'
import { Box, Typography } from '@mui/material'

export default function EmptyState({ icon = '📭', title, description, action }) {
  return (
    <Box sx={{ textAlign: 'center', py: 8, px: 3 }}>
      <Typography fontSize={48} mb={1}>{icon}</Typography>
      <Typography variant="h6" fontWeight={700} gutterBottom>{title}</Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360, mx: 'auto', mb: 3 }}>
          {description}
        </Typography>
      )}
      {action}
    </Box>
  )
}
