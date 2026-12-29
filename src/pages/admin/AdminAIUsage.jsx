import React, { useEffect, useState } from 'react'
import {
  Box, Chip, Stack, Typography, Paper, Grid, LinearProgress, alpha,
} from '@mui/material'
import { AutoAwesome } from '@mui/icons-material'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { adminService } from '@/services'
import { PageHeader, SectionCard } from '@/components/common'
import { countsByType, dailyChart } from '@/utils/aiUsage'

const PURPLE = '#7C3AED'



export default function AdminAIUsage() {
  const [aiData, setAiData] = useState(null)
  

  useEffect(() => {
    adminService.getAIUsage()
      .then(r => setAiData(r.data))
      .catch(() => {})
  }, [])

  const total = aiData?.total || 0
  const daily = dailyChart(aiData)
  const top = aiData?.topBusinesses || []

  return (
    <Box sx={{ animation: 'fadeUp 0.35s ease both' }}>
      <PageHeader
        title="AI Usage Monitor"
        subtitle="Track OpenAI feature usage across all businesses"
        icon={<AutoAwesome sx={{ color: PURPLE }} />}
      />

      {/* ── Feature Cards ─────────────────────────────── */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {countsByType(aiData).map((meta) => {
          const pct = total ? Math.round((meta.count / total) * 100) : 0
          return (
            <Grid size={{ xs:12, sm:6, xl:3 }} key={meta.type}>
              <Paper elevation={0} sx={{
                p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', background: '#fff',
                '&:hover': { boxShadow: `0 8px 24px ${alpha(meta.color, 0.12)}` },
                transition: 'box-shadow 0.2s',
              }}>
                <Stack direction="row" alignItems="center" spacing={1.5} mb={1.5}>
                  <Typography fontSize={24}>{meta.icon}</Typography>
                  <Typography fontWeight={700} fontSize={13}>{meta.label}</Typography>
                </Stack>
                <Typography variant="h4" fontWeight={800} sx={{ color: meta.color }}>{meta.count}</Typography>
                <Typography variant="caption" color="text.secondary">requests total</Typography>
                <LinearProgress
                  variant="determinate" value={pct}
                  sx={{ mt: 1.5, height: 6, borderRadius: 3, bgcolor: alpha(meta.color, 0.1), '& .MuiLinearProgress-bar': { bgcolor: meta.color, borderRadius: 3 } }}
                />
                <Typography variant="caption" color="text.secondary" mt={0.5} display="block">{pct}% of all AI usage</Typography>
              </Paper>
            </Grid>
          )
        })}
      </Grid>

      {/* ── Daily Chart ─────────────────────────────────── */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs:12, lg:8 }}>
          <SectionCard
            title="Daily AI Requests (Last 7 Days)"
            action={<Chip label={`${daily.reduce((a, d) => a + d.requests, 0)} total`} size="small" sx={{ bgcolor: alpha(PURPLE, 0.1), color: PURPLE, fontWeight: 700 }} />}
          >
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => [`${v} requests`, 'AI Requests']} />
                <Bar dataKey="requests" name="AI Requests" fill={PURPLE} radius={[5, 5, 0, 0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </SectionCard>
        </Grid>

        <Grid size={{ xs:12, lg:4 }}>
          <SectionCard title="Top Businesses by AI Usage">
            {top.length === 0 && (
              <Typography variant="body2" color="text.disabled" sx={{ textAlign: 'center', py: 4 }}>No AI requests yet</Typography>
            )}
            {top.map((b, i) => (
              <Stack key={i} direction="row" justifyContent="space-between" alignItems="center" py={1.2} sx={{ borderBottom: i < top.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography fontWeight={700} fontSize={13} sx={{ color: PURPLE, width: 20, textAlign: 'right' }}>#{i + 1}</Typography>
                  <Typography fontSize={13} fontWeight={600}>{b.name}</Typography>
                </Stack>
                <Typography fontWeight={700} fontSize={13}>{b.count}</Typography>
              </Stack>
            ))}
          </SectionCard>
        </Grid>
      </Grid>
    </Box>
  )
}
