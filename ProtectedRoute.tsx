import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'

export default function ProtectedRoute({children, role}:{children:JSX.Element, role: 'student'|'hod'|'admin'}){
  const auth = useAuth()
  if(auth.loading) return <div className="p-8">Checking authentication...</div>
  if(auth.role !== role) {
    // redirect to appropriate login
    const to = role === 'hod' ? '/login/hod' : role === 'admin' ? '/login/admin' : '/login/student'
    return <Navigate to={to} replace />
  }
  return children
}
