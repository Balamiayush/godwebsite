import LayoutWrapper from '@/shared/LayoutWrapper'
import React from 'react'
import TextReveal from './TextReveal'

export default function HeroSection() {
    return (
        <div id="hero" className="relative w-full min-h-screen">

                <div className="z-10 max-w-[600px]  absolute md:bottom-30 bottom-50">
            <LayoutWrapper>
                <div className="flex gap-4 flex-col">

                    <TextReveal animateOnScroll={false}>
                        <h1 className="text-4xl sm:text-6xl lg:text-[5rem] tracking-tight leading-none font-instrument-serif">
                            The Legend of Mahishasuramardini
                        </h1>
                    </TextReveal>
                    
                    <TextReveal animateOnScroll={false}>
                        <p className='text-sm md:text-[16px] lg:max-w-[500px] w-full text-neutral-500 leading-[120%]'>
                            For generations, our deity has been the spiritual guardian of our community—bringing blessings, protection, and unity. This platform is dedicated to preserving the sacred traditions, festivals, rituals, and stories that continue to guide the Newar people across generations.
                        </p>
                    </TextReveal>
                    
                    <div className='flex gap-4'>
                        <p className='bg-[#D36957] text-white w-fit text-sm md:text-[16px] px-4 py-3 cursor-pointer'>Explore Our Heritage</p>
                        <p className='bg-neutral-300 text-[#D36957] w-fit text-sm md:text-[16px] px-4 py-3 cursor-pointer'>Learn More</p>
                    </div>
                </div>
            </LayoutWrapper>
                </div>

        </div>
    )
}