import LayoutWrapper from '@/share/LayoutWrapper'
import React from 'react'

export default function HeroSection() {
    return (
        <div id="hero" className="relative w-full min-h-screen">
            <LayoutWrapper>

                <div className="  z-10 max-w-[600px] flex gap-4 flex-col absolute bottom-20">
                    <h1 className="text-[5rem]  tracking-tight  leading-none font-instrument-serif ">
                        The Legend of Mahishasuramardini
                    </h1>
                    <p className=' text-[16px] text-neutral-500 leading-[120%]'>For generations, our deity has been the spiritual guardian of our community—bringing blessings, protection, and unity. This platform is dedicated to preserving the sacred traditions, festivals, rituals, and stories that continue to guide the Newar people across generations.</p>
                    <div className=' flex gap-4'>
                        <p className='bg-[#D36957] text-white w-fit text-[16px] px-4 py-3 cursor-pointer'>Explore Our Heritage</p>
                        <p className='bg-neutral-300 text-[#D36957] w-fit text-[16px] px-4 py-3 cursor-pointer'>Learn More</p>
                    </div>
                </div>

            </LayoutWrapper>
        </div>

    )
}
