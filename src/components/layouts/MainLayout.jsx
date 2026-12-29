import React from 'react'
import { Outlet } from 'react-router-dom'
import { Alert, Box, Button, CircularProgress } from '@mui/material'
import { useAuth } from '@/context/AuthContext'
import { useBusiness } from '@/context/BusinessContext'
import Sidebar from './SideBar'
import Topbar  from './TopBar'

const SIDEBAR_W  = 258

export default function MainLayout() {
    const { user } = useAuth()
    const { business, loading, fetchBusiness } = useBusiness()
    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', background: 'background.default' }}>
            <Sidebar />
            <Box
                sx={{
                    flex: 1,
                    ml: `${SIDEBAR_W}px`,
                    display: 'flex',
                    flexDirection: 'column',
                    minHeight: '100vh',
                    transition: 'margin-left 0.25s cubic-bezier(0.4,0,0.2,1)',
                }}
            >
                <Topbar />
                <Box
                    component="main"
                    sx={{
                        flex: 1,
                        p: { xs: 2, md: 3.5 },
                        maxWidth: 1400,
                        width: '100%',
                        animation: 'fadeUp 0.3s ease both',
                    }}
                >
                    {/* Every page here works on one business, so wait until it is loaded */}
                    {business ? <Outlet /> : loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
                    ) : user?.businessId ? (
                        <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => fetchBusiness(user.businessId)}>Retry</Button>}>
                            Your business information could not be loaded.
                        </Alert>
                    ) : (
                        <Alert severity="warning">Your account is not linked to a business.</Alert>
                    )}
                </Box>
            </Box>
        </Box>
    )
}