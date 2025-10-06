import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/auth'

export default function HodLogin(){
  const nav = useNavigate()
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = async (e:React.FormEvent)=>{
    e.preventDefault()
    setError(null)
    const res = await auth.signIn(email, password, 'hod')
    if((res as any).error) setError((res as any).error.message || 'Sign in failed')
    else nav('/dashboard/hod')
  }

  return (
    <div className="max-w-md mx-auto py-12">
      <h2 className="text-2xl font-bold mb-4">HOD Login</h2>
      <p className="text-sm text-slate-500 mb-4">Use your institutional email (@impact.ac.in)</p>
      <form className="space-y-4" onSubmit={submit}>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Institutional Email" className="w-full p-2 border rounded" />
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" className="w-full p-2 border rounded" />
        {error && <div className="text-red-600">{error}</div>}
        <div className="flex justify-between items-center">
          <a className="text-sm text-impact-blue" href="#">Forgot Password?</a>
          <button disabled={auth.loading} className="px-4 py-2 bg-impact-blue text-white rounded">{auth.loading ? 'Signing in...' : 'Sign in'}</button>
        </div>
      </form>
    </div>
  )
}
