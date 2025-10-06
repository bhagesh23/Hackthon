import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function RoleSelection() {
  const nav = useNavigate()
  return (
    <div className="max-w-4xl mx-auto py-12">
      <h1 className="text-4xl font-extrabold text-impact-blue mb-6">Welcome to Neo-Campus</h1>
      <p className="text-slate-600 mb-8">Choose your role to continue</p>

      <div className="grid grid-cols-3 gap-6">
        <button onClick={() => nav('/login/student')} className="p-6 rounded-lg shadow hover:scale-105 transition bg-white">
          <h3 className="font-bold">Student</h3>
          <p className="text-sm text-slate-500">Book facilities and track requests</p>
        </button>
        <button onClick={() => nav('/login/hod')} className="p-6 rounded-lg shadow hover:scale-105 transition bg-white">
          <h3 className="font-bold">HOD</h3>
          <p className="text-sm text-slate-500">Manage department bookings and approvals</p>
        </button>
        <button onClick={() => nav('/login/admin')} className="p-6 rounded-lg shadow hover:scale-105 transition bg-white">
          <h3 className="font-bold">Admin</h3>
          <p className="text-sm text-slate-500">System administration and analytics</p>
        </button>
      </div>
    </div>
  )
}
