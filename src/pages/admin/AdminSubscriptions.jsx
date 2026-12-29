import React, { useCallback, useEffect, useState } from 'react'
import {
  Box, Grid, Paper, Typography, Stack, Chip, Button, Divider, CircularProgress,
  Switch, List, ListItem, ListItemIcon, ListItemText, alpha,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, FormControlLabel, Checkbox,
} from '@mui/material'
import { Add, Check, Edit } from '@mui/icons-material'
import { subscriptionService } from '@/services'
import { PageHeader, SectionCard } from '@/components/common/UI'
import toast from 'react-hot-toast'

const PURPLE = '#7C3AED'
const COLORS = ['#64748B', '#2563EB', PURPLE, '#D97706']

const OPTIONS = [
  ['aiEnabled', 'AI Assistant'],
  ['advancedReports', 'Advanced reports'],
  ['emailSupport', 'Email support'],
  ['prioritySupport', 'Priority support'],
]

const NEW_PLAN = {
  name: '', price: '', maxUsers: '', maxProducts: '', description: '',
  aiEnabled: false, advancedReports: false, emailSupport: false, prioritySupport: false, active: true,
}

function PlanDialog({ plan, onClose, onSaved }) {
  const [form, setForm] = useState(plan)
  const [saving, setSaving] = useState(false)
  const set = (key, value) => setForm(f => ({ ...f, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, price: Number(form.price), maxUsers: Number(form.maxUsers), maxProducts: Number(form.maxProducts) }
      if (plan.planId) await subscriptionService.updatePlan(plan.planId, payload)
      else await subscriptionService.createPlan(payload)
      toast.success(`Plan ${plan.planId ? 'updated' : 'created'}`)
      onSaved()
    } catch { /* the API client already shows the error */ } finally { setSaving(false) }
  }

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>{plan.planId ? `Edit ${plan.name}` : 'New Plan'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            {/* New businesses are put on the plan named "Free", so that name must stay */}
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Name" value={form.name} onChange={e => set('name', e.target.value)} disabled={plan.name === 'Free'} required fullWidth /></Grid>
            {[['price', 'Price (LKR/month)'], ['maxUsers', 'Max users'], ['maxProducts', 'Max products']].map(([key, label]) => (
              <Grid size={{ xs: 12, sm: 6 }} key={key}>
                <TextField label={label} type="number" value={form[key]} onChange={e => set(key, e.target.value)} inputProps={{ min: 0 }} required fullWidth />
              </Grid>
            ))}
            <Grid size={{ xs: 12 }}><TextField label="Description" value={form.description || ''} onChange={e => set('description', e.target.value)} fullWidth /></Grid>
            {OPTIONS.map(([key, label]) => (
              <Grid size={{ xs: 12, sm: 6 }} key={key}>
                <FormControlLabel control={<Checkbox checked={!!form[key]} onChange={e => set(key, e.target.checked)} />} label={label} />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving}>Save</Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

function PlanCard({ plan, color, businesses, onEdit, onToggle }) {
  const features = [
    `Up to ${plan.maxProducts.toLocaleString()} products`,
    `Up to ${plan.maxUsers.toLocaleString()} users`,
    ...OPTIONS.filter(([key]) => plan[key]).map(([, label]) => label),
  ]

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3, borderRadius: 3, height: '100%', display: 'flex', flexDirection: 'column',
        border: '2px solid', borderColor: 'divider', background: '#fff',
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: `0 8px 24px ${alpha(color, 0.15)}` },
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
        <Box>
          <Typography fontWeight={800} fontSize={17} color="#0F172A">{plan.name}</Typography>
          <Typography fontWeight={800} fontSize={24} sx={{ color }}>
            {plan.price === 0 ? 'Free' : `LKR ${plan.price.toLocaleString()}`}
          </Typography>
          {plan.price > 0 && <Typography variant="caption" color="text.secondary">/month</Typography>}
        </Box>
        <Stack alignItems="flex-end" spacing={0.5}>
          <Chip label={`${businesses} businesses`} size="small" sx={{ bgcolor: alpha(color, 0.1), color, fontWeight: 700 }} />
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Typography variant="caption" color="text.secondary">{plan.active ? 'Active' : 'Disabled'}</Typography>
            <Switch size="small" checked={plan.active} onChange={onToggle} />
          </Stack>
        </Stack>
      </Stack>

      <Divider sx={{ mb: 1.5 }} />

      <List dense disablePadding sx={{ flex: 1 }}>
        {features.map(f => (
          <ListItem key={f} disablePadding sx={{ py: 0.3 }}>
            <ListItemIcon sx={{ minWidth: 24 }}><Check sx={{ fontSize: 14, color }} /></ListItemIcon>
            <ListItemText primary={f} primaryTypographyProps={{ fontSize: 13, color: '#374151' }} />
          </ListItem>
        ))}
      </List>

      <Button startIcon={<Edit />} size="small" variant="outlined" fullWidth onClick={onEdit} sx={{ mt: 2, borderColor: color, color }}>
        Edit Plan
      </Button>
    </Paper>
  )
}

export default function AdminSubscriptions() {
  const [plans, setPlans] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)

  const load = useCallback(() => Promise.allSettled([
    subscriptionService.getPlans(),
    subscriptionService.getStatistics(),
  ]).then(([p, s]) => {
    if (p.value) setPlans(p.value.data)
    if (s.value) setStats(s.value.data)
  }).finally(() => setLoading(false)), [])

  useEffect(() => { load() }, [load])

  const handleToggle = async (plan) => {
    try {
      await subscriptionService.togglePlan(plan.planId)
      toast.success(`${plan.name} plan ${plan.active ? 'disabled' : 'enabled'}`)
      load()
    } catch { /* the API client already shows the error */ }
  }

  const businessesOn = (name) => stats?.planUsage.find(u => u.plan === name)?.totalBusinesses || 0
  const paying = plans.filter(p => p.price > 0).reduce((n, p) => n + businessesOn(p.name), 0)

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>

  return (
    <Box sx={{ animation: 'fadeUp 0.35s ease both' }}>
      <PageHeader
        title="Subscription Plans"
        subtitle="Manage pricing tiers and plan availability"
        action={
          <Button variant="contained" startIcon={<Add />} onClick={() => setEditing(NEW_PLAN)} sx={{ bgcolor: PURPLE, '&:hover': { bgcolor: '#6D28D9' } }}>
            Add New Plan
          </Button>
        }
      />

      {/* ── Summary ───────────────────────────────── */}
      <SectionCard sx={{ mb: 3 }}>
        <Grid container spacing={2} textAlign="center">
          {[
            { label: 'Active Subscriptions', value: stats?.activeSubscriptions ?? 0, color: '#64748B' },
            { label: 'On Paid Plans', value: paying, color: PURPLE },
            { label: 'Monthly Plan Value (LKR)', value: (stats?.monthlyRevenue ?? 0).toLocaleString(), color: '#10B981' },
            { label: 'Plans', value: stats?.totalPlans ?? plans.length, color: '#D97706' },
          ].map(s => (
            <Grid size={{ xs: 6, sm: 3 }} key={s.label}>
              <Typography variant="h4" fontWeight={800} sx={{ color: s.color }}>{s.value}</Typography>
              <Typography variant="caption" color="text.secondary">{s.label}</Typography>
            </Grid>
          ))}
        </Grid>
      </SectionCard>

      {/* ── Plan Cards ────────────────────────────── */}
      <Grid container spacing={2.5}>
        {plans.map((plan, i) => (
          <Grid size={{ xs: 12, sm: 6, xl: 3 }} key={plan.planId}>
            <PlanCard
              plan={plan}
              color={COLORS[i % COLORS.length]}
              businesses={businessesOn(plan.name)}
              onEdit={() => setEditing(plan)}
              onToggle={() => handleToggle(plan)}
            />
          </Grid>
        ))}
      </Grid>

      {editing && <PlanDialog plan={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load() }} />}
    </Box>
  )
}
