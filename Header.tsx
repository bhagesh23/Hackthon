import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useTheme } from '../lib/theme'

export default function Header(){
  const auth = useAuth()
  const { theme, setTheme } = useTheme()
  const nav = useNavigate()

  const logout = async ()=>{
    await auth.signOut()
    nav('/')
  }

  return (
    <header className="p-4 flex justify-between items-center bg-white shadow-sm">
      <div>
        <Link to="/" className="text-xl font-bold text-impact-blue">Neo-Campus</Link>
      </div>
      <div className="flex items-center gap-4">
  {auth.role === 'admin' && <Link to="/admin/users" className="text-sm text-slate-600">User Management</Link>}
  {(auth.role === 'student' || auth.role === 'hod') && <Link to="/booking/new" className="text-sm text-slate-600">New Booking</Link>}
        <select value={theme} onChange={e=>setTheme(e.target.value as any)} className="border rounded p-1">
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="impact">Impact Pride</option>
        </select>
        {auth.userEmail ? (
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">{auth.userEmail}</span>
            <button onClick={logout} className="px-3 py-1 bg-impact-amber text-white rounded">Logout</button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Link to="/login/student" className="text-sm text-impact-blue">Sign in</Link>
          </div>
        )}
      </div>
    </header>
  )
}

