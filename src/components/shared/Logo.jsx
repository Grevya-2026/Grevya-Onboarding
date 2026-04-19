import React, { useState } from 'react'

// Renders /grevya-logo.png (place the file at public/grevya-logo.png).
// Falls back to a styled "G" badge if the image is missing.
export default function Logo({ size = 32, className = '' }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        className={`rounded-lg bg-navy text-center text-white font-bold ${className}`}
        style={{ width: size, height: size, lineHeight: `${size}px` }}
      >
        G
      </div>
    )
  }

  return (
    <img
      src="/Grevya%20Logo.png"
      alt="Grevya Technologies"
      onError={() => setFailed(true)}
      className={`rounded-lg object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  )
}
