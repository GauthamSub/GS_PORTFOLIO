import MediaGallery from './MediaGallery.jsx'

const base = '/assets/Parksense stuff/'

// Enclosure CAD views. The source documents live in the page's Documents
// section; the stop arm CAD is in StopArmViews, so it is not repeated here.
export default function BuildPack() {
  return <section aria-labelledby="enclosure-cad-heading" className="mt-12 border-t border-white/10 pt-10">
    <h3 id="enclosure-cad-heading" className="text-2xl text-white">Enclosure CAD</h3>
    <p className="mb-5 mt-3 max-w-[65ch] text-sm leading-relaxed text-ti-300">These views show the enclosure design. The tested build used a cardboard housing.</p>
    <MediaGallery images={[
      { src: base + 'Prototype housing 1.png', alt: 'ParkSense enclosure CAD front view', caption: 'Front wall: openings for the sensor, keypad and LED matrix.' },
      { src: base + 'Prototype housing 2.png', alt: 'ParkSense enclosure CAD second view', caption: 'Housing geometry from a second angle.' },
      { src: base + 'prototype housing 3.png', alt: 'ParkSense enclosure CAD third view', caption: 'Component openings from a third angle.' },
    ]} />
  </section>
}
