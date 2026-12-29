import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Box, Button, CircularProgress, Grid, ToggleButtonGroup, ToggleButton, Typography } from '@mui/material'
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'
import { reportService } from '@/services'
import { useBusiness } from '@/hooks/useBusiness'
import { PageHeader, SectionCard, StatCard } from '@/components/common'
import { formatCurrency } from '@/utils/format'

const COLORS = ['#1B4FD8', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']
const RANGES = { weekly: 'Last 4 weeks', monthly: 'Last 6 months', yearly: 'Last 4 years' }
const tooltipStyle = { borderRadius: 10, border: '1px solid #E2E8F0', fontFamily: '"Plus Jakarta Sans"' }
const legendStyle = { fontFamily: '"Plus Jakarta Sans"', fontSize: 13 }

export default function Reports() {
    const { business } = useBusiness()
    const navigate = useNavigate()
    const [period, setPeriod] = useState('monthly')
    // { period, sales, profit } or { period, error, needsUpgrade }
    const [result, setResult] = useState(null)

    useEffect(() => {
        if (!business?.id) return
        let stale = false
        Promise.all([
            reportService.getSalesReport(business.id, period),
            reportService.getProfitReport(business.id, period),
        ])
            .then(([s, p]) => { if (!stale) setResult({ period, sales: s.data, profit: p.data }) })
            .catch(err => {
                if (!stale) setResult({
                    period,
                    error: err.response?.data?.message || 'Reports could not be loaded.',
                    needsUpgrade: err.response?.status === 403,
                })
            })
        return () => { stale = true }
    }, [business, period])

    const ready = result?.period === period
    const categories = result?.profit?.chartData || []

    return (
        <Box>
            <PageHeader
                title="Reports & Analytics"
                subtitle={RANGES[period]}
                action={
                    <ToggleButtonGroup value={period} exclusive size="small" onChange={(_, v) => v && setPeriod(v)}>
                        {Object.keys(RANGES).map(p => (
                            <ToggleButton key={p} value={p} sx={{ textTransform: 'capitalize', fontWeight: 600, fontSize: 13, px: 2 }}>
                                {p}
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>
                }
            />

            {!ready ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
            ) : result.error ? (
                <Alert
                    severity={result.needsUpgrade ? 'info' : 'error'}
                    action={result.needsUpgrade && <Button color="inherit" size="small" onClick={() => navigate('/subscription')}>View plans</Button>}
                >
                    {result.error}
                </Alert>
            ) : (
                <>
                    <Grid container spacing={2.5} sx={{ mb: 3 }}>
                        {[
                            { title: 'Revenue', value: formatCurrency(result.profit.revenue), icon: '💰', color: 'primary' },
                            { title: 'Expenses', value: formatCurrency(result.profit.expenses), icon: '💸', color: 'error' },
                            { title: 'Profit', value: formatCurrency(result.profit.profit), icon: '📈', color: 'success' },
                            { title: 'Margin', value: `${result.profit.margin}%`, icon: '📊', color: 'secondary' },
                        ].map(s => <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={s.title}><StatCard {...s} /></Grid>)}
                    </Grid>

                    <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12, lg: 8 }}>
                            <SectionCard title="Revenue vs Expenses">
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={result.sales.chartData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                                        <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                                        <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [formatCurrency(v), name]} />
                                        <Legend wrapperStyle={legendStyle} />
                                        <Bar dataKey="revenue" name="Revenue" fill="#1B4FD8" radius={[5, 5, 0, 0]} />
                                        <Bar dataKey="expenses" name="Expenses" fill="#EF4444" radius={[5, 5, 0, 0]} opacity={0.85} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </SectionCard>
                        </Grid>

                        <Grid size={{ xs: 12, lg: 4 }}>
                            <SectionCard title="Revenue by Category">
                                {categories.length === 0 ? (
                                    <Typography variant="body2" color="text.disabled" sx={{ textAlign: 'center', py: 4 }}>No sales in this period</Typography>
                                ) : (
                                    <ResponsiveContainer width="100%" height={300}>
                                        <PieChart>
                                            <Pie data={categories} dataKey="value" nameKey="name" cx="50%" cy="46%" outerRadius={100}>
                                                {categories.map((c, i) => <Cell key={c.name} fill={COLORS[i % COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [formatCurrency(v), name]} />
                                            <Legend wrapperStyle={legendStyle} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                )}
                            </SectionCard>
                        </Grid>
                    </Grid>
                </>
            )}
        </Box>
    )
}
