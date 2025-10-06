import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import RoleSelection from './pages/RoleSelection'
import StudentLogin from './pages/login/StudentLogin'
import HodLogin from './pages/login/HodLogin'
import AdminLogin from './pages/login/AdminLogin'
import StudentDashboard from './pages/dashboard/StudentDashboard'
import NewBooking from './pages/booking/NewBooking'
import HodDashboard from './pages/dashboard/HodDashboard'
import AdminDashboard from './pages/dashboard/AdminDashboard'

import Header from './components/Header'
import ProtectedRoute from './components/ProtectedRoute'
import AdminUsers from './pages/admin/Users'
import BookingDetails from './pages/booking/BookingDetails'

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-impact-blue/5 to-white">
      <Header />
      <main className="p-4">
        <Routes>
          <Route path="/" element={<RoleSelection />} />
          <Route path="/login/student" element={<StudentLogin />} />
          <Route path="/login/hod" element={<HodLogin />} />
          <Route path="/login/admin" element={<AdminLogin />} />
          <Route path="/dashboard/student" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
          <Route path="/booking/new" element={<ProtectedRoute role="student"><NewBooking /></ProtectedRoute>} />
          <Route path="/booking/:id" element={<ProtectedRoute role="student"><BookingDetails /></ProtectedRoute>} />
          <Route path="/dashboard/hod" element={<ProtectedRoute role="hod"><HodDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute role="admin"><AdminUsers /></ProtectedRoute>} />
          <Route path="*" element={<div>Not found</div>} />
        </Routes>
      </main>
    </div>
  )
}
