import React from 'react'
import TextReveal from './TextReveal'

export default function InformationSection() {
  return (
    <div className=' w-full min-h-screen'> 



      <div className=" w-full py-24 space-y-24">
        <div className="flex p-12">
          <div className="max-w-sm">
            <TextReveal>

            <h2 className="text-5xl font-instrument-serif   mb-4">
              Ancient Artistry
            </h2>
            </TextReveal>
            <TextReveal>

            <p className="text-lg text-neutral-500 leading-[120%]">
              Discover the beauty of classical sculptures that have withstood
              the test of time, each piece telling a story of civilizations
              past.
            </p>
            </TextReveal>
          </div>
        </div>

        <div className="flex p-12 justify-end">
          <div className="max-w-sm">
            <TextReveal>

            <h2 className="text-5xl font-instrument-serif   mb-4">
              Living History
            </h2>
            </TextReveal>
            <TextReveal>

            <p className="text-lg text-neutral-500 leading-[120%]">
              Experience the craftsmanship of ancient artisans whose work
              continues to inspire and captivate audiences worldwide.
            </p>
            </TextReveal>
          </div>
        </div>

        <div className="flex p-12">
          <div className="max-w-sm">
            <TextReveal>

            <h2 className="text-5xl font-instrument-serif   mb-4">
              Eternal Beauty
            </h2>
            </TextReveal>
            <TextReveal>

            <p className="text-lg text-neutral-500 leading-[120%]">
              Our collection showcases masterpieces from ancient Greece and
              Rome, preserved through centuries of history.
            </p>
            </TextReveal>
          </div>
        </div>

        <div className="flex p-12 justify-end">
          <div className="max-w-sm">
            <TextReveal>

            <h2 className="text-5xl font-instrument-serif   mb-4">
              Timeless Elegance
            </h2>
            </TextReveal>
            <TextReveal>

            <p className="text-lg text-neutral-500 leading-[120%]">
              Each piece in our collection is a testament to the timeless beauty
              and craftsmanship of ancient civilizations.
            </p>
            </TextReveal>
          </div>
        </div>
        </div>
    </div>
  )
}
