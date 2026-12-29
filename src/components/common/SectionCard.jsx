import React from 'react'
import { Typography, Paper, Stack } from '@mui/material'

export default function SectionCard({ title, action, children, sx = {} }) {
  return (
    <Paper sx={{ p: 3, ...sx }}>
      {(title || action) && (
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
          {title && (
            <Typography variant="h6" sx={{ fontFamily: '"Fraunces", serif', fontWeight: 700 }}>
              {title}
            </Typography>
          )}
          {action}
        </Stack>
      )}
      {children}
    </Paper>
  )
}
