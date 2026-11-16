import { OptimizedImage } from "./OptimizedImage";
import { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform, useReducedMotion, useMotionValueEvent, AnimatePresence, type MotionValue } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { TOURS } from '../data/toursData';
import { Tour } from '../types/tours';

const tiles = [
  { id: 'bamboo-river-rafting', area: '1 / 1 / 2 / 2', x: -190, y: -100, r: -13 },
  { id: 'blue-hole-secret-falls', area: '1 / 2 / 2 / 4', x: -50, y: 150, r: 8 },
  { id: 'dunns-river-falls', area: '1 / 4 / 3 / 5', x: 190, y: -100, r: 12 },
  { id: 'horseback-riding-swim', area: '2 / 1 / 3 / 2', x: -180, y: 100, r: 9 },
  { id: 'catamaran-snorkelling', area: '2 / 2 / 3 / 3', x: 30, y: 180, r: -10 },
  { id: 'ricks-cafe-seven-mile', area: '2 / 3 / 3 / 4', x: 170, y: 150, r: -8 },
];
const stories = [
  { title: 'Let the river set the pace.', text: 'Step onto a bamboo raft and drift into the green. Your captain guides the way while the river gives you permission to slow down.' },
  { title: 'Follow the sound of falling water.', text: 'A rainforest path opens onto turquoise pools. Take a refreshing dip, find a hidden cascade, and leave with a little more wonder.' },
  { title: 'One step. One splash. One big smile.', text: 'Cool water tumbles over limestone terraces at Dunn’s River. Climb with your guide, pause for the view, and share the adventure together.' },
  { title: 'Trade the road for the shoreline.', text: 'Meet your horse, settle into the saddle, and follow the coastal trail. The best part comes when the ride reaches the warm Caribbean surf.' },
  { title: 'Let the coastline unfold.', text: 'Sail over turquoise water, slip into the sea for a snorkel, then stretch out as island music carries you along the coast.' },
  { title: 'Stay for the last light.', text: 'Start with soft sand and a swim at Seven Mile Beach. Then head to Rick’s Café, where the cliffs frame a sunset worth lingering over.' },
];
function Tile({ tile, index, progress, onSelect, reduced, visible }: { tile: typeof tiles[number]; index: number; progress: MotionValue<number>; onSelect: (tour: Tour) => void; reduced: boolean | null; visible: boolean }) {
  const tour = TOURS.find(t => t.id === tile.id)!;
  // Overlapping flights retain the stagger without stop/start movement.
  const start = index * .095;
  const end = start + .40;
  const flight = useTransform(progress, [start, end], [0, 1], { ease: t => t * t * (3 - 2 * t) });
  const x = useTransform(flight, [0, .5, 1], [tile.x * 1.4, tile.x * .55, 0]);
  const y = useTransform(flight, [0, .5, 1], [tile.y * 2, tile.y * .65 - 30, 0]);
  const rotate = useTransform(flight, [0, .65, 1], [tile.r, tile.r * .25, 0]);
  const scale = useTransform(flight, [0, 1], [.74, 1]);
  return <motion.button className="scroll-memory-tile" tabIndex={visible ? 0 : -1} aria-hidden={!visible} style={{ gridArea: tile.area, ...(reduced ? {} : { x, y, rotate, scale }) }} onClick={() => onSelect(tour)} aria-label={`Explore ${tour.title}`}>
    <OptimizedImage src={tour.image} alt={tour.title} loading="lazy" />
    <span><strong>{tour.title}</strong><small>{stories[index].title}</small></span>
  </motion.button>;
}
export function ScrollMemoryGrid({ onSelect }: { onSelect: (tour: Tour) => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const fluidProgress = useSpring(scrollYProgress, { stiffness: 95, damping: 28, mass: .65, restDelta: .0001 });
  // Scroll position drives both directions; the completed grid holds below the section.
  useMotionValueEvent(scrollYProgress, 'change', value => {
    setActive(Math.max(0, Math.min(5, Math.floor(value * 6))));
  });
  return <section ref={ref} className="scroll-memory-section" aria-label="Your Jamaica memory board">
    <div className="scroll-memory-sticky"><div className="scroll-memory-board">
      <div className="scroll-memory-heading"><OptimizedImage src="/assets/prezzi-logo-transparent.png" alt="Prezzi Tours" /><div><span className="island-kicker">YOUR ISLAND. YOUR STORY.</span><h2>A day worth keeping.</h2><p>Scroll a little. Watch your Jamaica come together.</p></div><span className="memory-board-label">Made of good memories</span></div>
      <div className="memory-story" aria-live="polite"><span className="memory-chapter">CHAPTER {String(active + 1).padStart(2, '0')} / 06</span><AnimatePresence mode="wait"><motion.div key={active} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}><h3>{stories[active].title}</h3><p>{stories[active].text}</p></motion.div></AnimatePresence><div className="memory-progress" aria-hidden="true">{tiles.map((tile, i) => <i key={tile.id} className={i <= active ? 'complete' : ''} />)}</div></div>
      <div className="scroll-memory-grid"><div className="memory-grid-slots" aria-hidden="true">{tiles.map(tile => <div key={tile.id} style={{gridArea: tile.area}} />)}</div>{tiles.map((tile, index) => <Tile key={tile.id} tile={tile} index={index} visible={true} progress={fluidProgress} reduced={reduced} onSelect={onSelect} />)}</div>
    </div></div>
  </section>;
}
