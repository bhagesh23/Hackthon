import React, { useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

type Props = {
  facility: string
  seating: number
  av: boolean
  catering: boolean
  date: string
  time: string
  setFacility: (s:string)=>void
  setSeating: (n:number)=>void
  setAv: (b:boolean)=>void
  setCatering: (b:boolean)=>void
  setDate: (s:string)=>void
  setTime: (s:string)=>void
  onSubmit: (payload:any)=>void
}

export default function BookingForm({facility,seating,av,catering,date,time,setFacility,setSeating,setAv,setCatering,setDate,setTime,onSubmit}:Props){

  const cost = useMemo(()=>{
    let c = 100 // base
    c += Math.round(seating/10) * 20
    if(av) c += 50
    if(catering) c += 100
    return c
  },[seating,av,catering])

  const checkAvailability = async ()=>{
    // If Supabase is configured, query bookings for overlap
    try{
      if(!date || !time) return { available: false, reason: 'Select date and time' }
      const start = new Date(date + 'T' + time)
      const end = new Date(start.getTime() + 1000*60*60*2) // default 2h slot

      const { data, error } = await supabase
        .from('bookings')
        .select('id')
        .eq('facility', facility)
        .or(`(start_ts.lt.${end.toISOString()},end_ts.gt.${start.toISOString()})`)

      if(error){
        console.error('Supabase availability check failed', error)
        // fallback to mock
      } else if(Array.isArray(data) && data.length>0){
        return { available: false, reason: 'Time conflict with existing booking' }
      }
    }catch(err){
      console.error(err)
    }

    // fallback mocked rules
    if(seating > 200) return { available: false, reason: 'Capacity exceeded' }
    if(date.includes('13')) return { available: false, reason: 'Maintenance' }
    return { available: true }
  }

  const submit = async (e:React.FormEvent)=>{
    e.preventDefault()
    const avail = await checkAvailability()
    onSubmit({facility,seating,av,catering,date,time,cost,avail})
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm">Facility</label>
        <select value={facility} onChange={e=>setFacility(e.target.value)} className="border rounded p-2 w-full">
          <option>Main Hall</option>
          <option>Lecture Theatre</option>
          <option>Conference Room</option>
        </select>
      </div>
      <div>
        <label className="block text-sm">Seating</label>
  <input type="range" min={10} max={200} value={seating} onChange={e=>setSeating(Number(e.target.value))} />
  <div>{seating} seats</div>
      </div>
      <div className="flex gap-4">
  <label className="flex items-center gap-2"><input type="checkbox" checked={av} onChange={e=>setAv(e.target.checked)} /> A/V</label>
  <label className="flex items-center gap-2"><input type="checkbox" checked={catering} onChange={e=>setCatering(e.target.checked)} /> Catering</label>
      </div>
      <div className="grid grid-cols-2 gap-2">
  <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="border p-2" />
  <input type="time" value={time} onChange={e=>setTime(e.target.value)} className="border p-2" />
      </div>
      <div className="flex items-center justify-between">
        <div className="text-lg font-bold">Estimated cost: ₹{cost}</div>
        <button className="px-4 py-2 bg-impact-green text-white rounded">Check & Submit</button>
      </div>
    </form>
  )
}
