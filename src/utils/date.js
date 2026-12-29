// Today's date as YYYY-MM-DD in the user's own time zone (toISOString() would give the UTC date)
export const todayISO = () => {
    const d = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Running totals for the last six months, from any number of record lists that have a createdAt
export const monthlyTotals = (lists) => {
    const now = new Date()
    return Array.from({ length: 6 }, (_, i) => {
        const start = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
        const end = new Date(now.getFullYear(), now.getMonth() - 4 + i, 1)
        const row = { month: start.toLocaleDateString('en-US', { month: 'short' }) }
        for (const [key, items] of Object.entries(lists)) {
            row[key] = items.filter(x => !x.createdAt || new Date(x.createdAt) < end).length
            row[`${key}New`] = items.filter(x => x.createdAt && new Date(x.createdAt) >= start && new Date(x.createdAt) < end).length
        }
        return row
    })
}
