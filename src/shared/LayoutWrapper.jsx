import React from 'react'

export default function LayoutWrapper({children,className}) {
  return (
   
      <div
        className={`mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 ${className}`}
      >
        {children}
      </div>
  )
}
