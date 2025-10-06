import React, { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../lib/auth'

type Profile = { id: string, email: string, full_name?: string, role?: string }

export default function AdminUsers(){
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(false)
  const auth = useAuth()

  useEffect(()=>{
    fetchProfiles()
  },[])

  const fetchProfiles = async ()=>{
    setLoading(true)
    const { data, error } = await supabase.from('profiles').select('id,email,full_name,role')
    if(error) console.error(error)
    else setProfiles(data as Profile[])
    setLoading(false)
  }

  const updateRole = async (id:string, role:string)=>{
    const { error } = await supabase.from('profiles').upsert({ id, role }, { onConflict: 'id' })
    if(error) console.error(error)
    else setProfiles(p=>p.map(x=> x.id===id ? {...x, role} : x))
  }

  if(auth.loading) return <div>Checking auth...</div>
  if(auth.role !== 'admin') return <div className="p-6">Access denied</div>

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">User Management</h2>
      {loading ? <div>Loading...</div> : (
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="text-left">
              <th className="p-2">Email</th>
              <th className="p-2">Name</th>
              <th className="p-2">Role</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {profiles.map(p=> (
              <tr key={p.id} className="border-t">
                <td className="p-2">{p.email}</td>
                <td className="p-2">{p.full_name || '-'}</td>
                <td className="p-2">{p.role || 'student'}</td>
                <td className="p-2">
                  <select defaultValue={p.role || 'student'} onChange={(e)=> updateRole(p.id, e.target.value)} className="border rounded p-1">
                    <option value="student">Student</option>
                    <option value="hod">HOD</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
