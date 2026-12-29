import React, { useEffect, useState } from 'react'
import { Box, Grid, Typography, Chip, Paper } from '@mui/material'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts'
import { adminService, businessService, userService } from '@/services'
import { PageHeader, SectionCard, DataTable } from '@/components/common'
import { monthlyTotals } from '@/utils/date'
import { AI_TYPES } from '@/constants/aiTypes'
import { dailyChart } from '@/utils/aiUsage'

const PURPLE = '#7C3AED'

const LOG_COLUMNS = [
  { key: 'business', label: 'Business' },
  { key: 'action', label: 'AI feature', render: (v) => AI_TYPES[v]?.label || v },
  { key: 'user', label: 'User' },
  { key: 'time', label: 'Time', render: (v) => v ? new Date(v).toLocaleString() : '—' },
]

export default function AdminReports() {
  const [data, setData] = useState({ businesses: [], users: [], logs: [], usage: null })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.allSettled([
      businessService.getAll(),
      userService.getAll(),
      adminService.getUsageLogs(),
      adminService.getAIUsage(),
    ]).then(([b, u, l, a]) => setData({
      businesses: b.value?.data || [],
      users: u.value?.data || [],
      logs: l.value?.data || [],
      usage: a.value?.data || null,
    })).finally(() => setLoading(false))
  }, [])

  const months = monthlyTotals({ businesses: data.businesses, users: data.users })
  const daily = dailyChart(data.usage)
  const thisMonth = months[months.length - 1]

  return (
    <Box sx={{ animation: 'fadeUp 0.35s ease both' }}>
      <PageHeader title="Usage Reports" subtitle="Platform-wide signups and AI activity" />

      {/* ── Summary Cards ──────────────────────────────── */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {[
          { label: 'New Businesses (Month)', value: thisMonth.businessesNew, color: '#2563EB' },
          { label: 'New Users (Month)', value: thisMonth.usersNew, color: '#10B981' },
          { label: 'AI Requests (7 Days)', value: daily.reduce((a, d) => a + d.requests, 0), color: PURPLE },
          { label: 'AI Requests (Total)', value: data.usage?.total ?? 0, color: '#D97706' },
        ].map(s => (
          <Grid size={{ xs: 12, sm: 6, xl: 3 }} key={s.label}>
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', background: '#fff' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {s.label}
              </Typography>
              <Typography variant="h4" fontWeight={800} sx={{ color: s.color, mt: 0.5 }}>{s.value}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* ── Charts ──────────────────────────────── */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <SectionCard title="Monthly Signups" action={<Chip label="Last 6 months" size="small" variant="outlined" sx={{ fontWeight: 600 }} />}>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={months}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="businessesNew" name="New Businesses" stroke="#2563EB" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="usersNew" name="New Users" stroke="#10B981" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <SectionCard title="AI Requests (Last 7 Days)">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="requests" name="Requests" fill={PURPLE} radius={[5, 5, 0, 0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </SectionCard>
        </Grid>
      </Grid>

      <SectionCard title="Recent AI Activity">
        <DataTable columns={LOG_COLUMNS} data={data.logs} loading={loading} emptyMessage="No activity yet." />
      </SectionCard>
    </Box>
  )
}
