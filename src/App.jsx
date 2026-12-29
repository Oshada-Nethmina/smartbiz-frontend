import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthProvider'
import { BusinessProvider } from '@/context/BusinessProvider'
import AppRoutes from '@/routes/AppRoutes'

export default function App() {
  return (
    <AuthProvider>
      <BusinessProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </BusinessProvider>
    </AuthProvider>
  )
}
