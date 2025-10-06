import React from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'

function Room({seating, av}:{seating:number,av:boolean}){
  return (
    <>
      {/* floor */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.01,0]}>
        <planeGeometry args={[6,4]} />
        <meshStandardMaterial color={seating>0 ? '#f8fafc' : '#e2e8f0'} />
      </mesh>
      {/* walls */}
      <mesh position={[0,1.5,-2]}>
        <boxGeometry args={[6,3,0.1]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
      {/* seats as small boxes */}
      {Array.from({length: seating}).map((_,i)=> (
        <mesh key={i} position={[ -2 + (i%5)*0.9, 0.2, -0.5 + Math.floor(i/5)*0.8 ]}>
          <boxGeometry args={[0.6,0.4,0.6]} />
          <meshStandardMaterial color="#60a5fa" />
        </mesh>
      ))}
      {/* projector */}
      {av && (
        <mesh position={[0,1.2,1.8]}>
          <boxGeometry args={[1.2,0.6,0.1]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      )}
      <ambientLight intensity={0.7} />
      <directionalLight position={[5,5,5]} intensity={0.6} />
    </>
  )
}

export default function FacilityPreview({seating, av}:{seating:number,av:boolean}){
  return (
    <div className="w-full h-72 bg-white rounded shadow">
      <Canvas>
        <Room seating={seating} av={av} />
        <OrbitControls />
      </Canvas>
    </div>
  )
}
