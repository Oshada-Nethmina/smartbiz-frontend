import React from 'react'
import { Box, Typography, Paper, Stack, alpha } from '@mui/material'
import { useTheme } from '@mui/material/styles'

export default function StatCard({ title, value, change, icon, color = 'primary.main', sx = {} }) {
  const theme = useTheme()
  const isPositive = change >= 0

  return (
    <Paper
      sx={{
        p: 3, height: '100%',
        background: '#fff',
        animation: 'fadeUp 0.35s ease both',
        ...sx,
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {title}
          </Typography>
          <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 800, fontFamily: '"Fraunces", serif', color: 'text.primary' }}>
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 48, height: 48, borderRadius: 2.5,
            background: alpha(theme.palette[color.split('.')[0]]?.main || theme.palette.primary.main, 0.12),
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22,
          }}
        >
          {icon}
        </Box>
      </Stack>

      {change !== undefined && (
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 2 }}>
          <Typography
            variant="caption"
            sx={{ fontWeight: 700, color: isPositive ? 'success.main' : 'error.main' }}
          >
            {isPositive ? '▲' : '▼'} {Math.abs(change)}%
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.disabled' }}>vs last month</Typography>
        </Stack>
      )}
    </Paper>
  )
}
