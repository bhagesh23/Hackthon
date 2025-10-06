import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import QRCode from 'react-qr-code'

export default function BookingDetails(){
  const { id } = useParams()
  const [booking, setBooking] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    if(!id) return
    ;(async ()=>{
      setLoading(true)
      const { data, error } = await supabase.from('bookings').select('*').eq('id', id).single()
      if(error) console.error(error)
      else setBooking(data)
      setLoading(false)
    })()
  },[id])

  if(loading) return <div className="p-6">Loading...</div>
  if(!booking) return <div className="p-6">Booking not found</div>

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-2">Booking {booking.id}</h2>
      <div className="mb-4">Facility: {booking.facility}</div>
      <div className="mb-4">From: {new Date(booking.start_ts).toLocaleString()}</div>
      <div className="mb-4">To: {new Date(booking.end_ts).toLocaleString()}</div>
      <div className="mb-4">Created by: {booking.created_by_email}</div>
      <div className="mb-6">
        <h3 className="font-bold mb-2">QR Code</h3>
        <div className="bg-white p-4 inline-block">
          <QRCode value={`booking:${booking.id}`} />
        </div>
      </div>
      <pre className="bg-slate-50 p-4 rounded">{JSON.stringify(booking.metadata, null, 2)}</pre>
    </div>
  )
}
