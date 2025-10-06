import React, { useState, useEffect } from 'react'
import { useToast } from '../../lib/toast'
import { Link } from 'react-router-dom'
import FacilityPreview from '../../components/FacilityPreview'
import BookingForm from '../../components/BookingForm'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../lib/auth'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import confetti from 'canvas-confetti'

export default function NewBooking(){
  const auth = useAuth()
  const [facility, setFacility] = useState('Main Hall')
  const [seating, setSeating] = useState(30)
  const [av, setAv] = useState(true)
  const [catering, setCatering] = useState(false)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [lastResult, setLastResult] = useState<any | null>(null)
  const nav = useNavigate()

  useEffect(()=>{
    if(lastResult?.success){
      const t = setTimeout(()=>{
        nav(`/booking/${lastResult.id}`)
      }, 2000)
      return ()=> clearTimeout(t)
    }
  },[lastResult, nav])

  const handleSubmit = (payload:any)=>{
    if(!payload.avail.available){
      setLastResult({success:false, reason: payload.avail.reason})
    } else {
      // persist booking to Supabase
      const toast = useToast()
      ;(async ()=>{
        const start = new Date(payload.date + 'T' + payload.time)
        const end = new Date(start.getTime() + 1000*60*60*2)
        const { data, error } = await supabase.from('bookings').insert([{ facility: payload.facility, start_ts: start.toISOString(), end_ts: end.toISOString(), created_by_email: auth.userEmail, metadata: { seating: payload.seating, av: payload.av, catering: payload.catering } }]).select().single()
        if(error){
          console.error('Booking insert failed', error)
          setLastResult({success:false, reason: 'Failed to create booking'})
          toast.push({type:'error', message: 'Failed to create booking'})
        } else {
          setLastResult({success:true, id: data.id, payload})
          // fire a polished multi-burst confetti using institutional colors
          const fireConfetti = () => {
            const colors = ['#1E40AF', '#10B981', '#F59E0B'] // Impact Blue, Emerald, Amber
            // small bursts from center
            confetti({ particleCount: 40, spread: 40, origin: { x: 0.5, y: 0.6 }, colors })
            // bigger burst
            setTimeout(()=> confetti({ particleCount: 60, spread: 80, origin: { x: 0.5, y: 0.6 }, colors }), 150)
            // final stream
            setTimeout(()=> confetti({ particleCount: 80, spread: 120, origin: { x: 0.5, y: 0.6 }, colors }), 300)
          }
          fireConfetti()
          toast.push({type:'success', message: 'Booking created'})
        }
      })()
    }
  }

  return (
    <div className="grid grid-cols-2 gap-6">
      <div>
        <FacilityPreview seating={seating} av={av} />
        <div className="mt-3 text-sm text-slate-600">Preview updates live as you change the form.</div>
      </div>
      <div>
        <BookingForm
          facility={facility}
          seating={seating}
          av={av}
          catering={catering}
          date={date}
          time={time}
          setFacility={setFacility}
          setSeating={setSeating}
          setAv={setAv}
          setCatering={setCatering}
          setDate={setDate}
          setTime={setTime}
          onSubmit={handleSubmit}
        />
        {lastResult && (
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1,y:0}} className="mt-4 p-4 rounded bg-white shadow">
            {lastResult.success ? (
              <div>
                <h3 className="font-bold">Booking Created</h3>
                <div>Ref: {lastResult.id}</div>
                <div className="mt-2"><Link className="text-impact-blue" to={`/booking/${lastResult.id}`}>View details</Link></div>
                <div className="text-sm text-slate-500 mt-2">Redirecting to details...</div>
              </div>
            ) : (
              <div className="text-red-600">Unavailable: {lastResult.reason}</div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}
