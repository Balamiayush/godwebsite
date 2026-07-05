import LayoutWrapper from '@/shared/LayoutWrapper'
import React from 'react'

export default function Navbar() {
  return (
    <div className=' relative z-1000 flex'>
        <LayoutWrapper className={' flex items-center justify-between'}>
        <p className='font-instrument-serif text-3xl  tracking-tight '>The Divine Triumph</p>
        <div className=' gap-5 lg:flex hidden'>
          <p className=' text-[18px] cursor-pointer hover:text-[#D36957] w-fit'>Home</p>
          <p className=' text-[18px] cursor-pointer hover:text-[#D36957] w-fit'>About</p>
          <p className=' text-[18px] cursor-pointer hover:text-[#D36957] w-fit'>Gallery</p>
          <p className=' text-[18px] cursor-pointer hover:text-[#D36957] w-fit'>Events</p>  
          <p className=' text-[18px] cursor-pointer hover:text-[#D36957] w-fit'>Contact</p>  
        </div>
        </LayoutWrapper>
    </div>
  )
}
