import { OptimizedImage } from "./OptimizedImage";
"use client";
import { motion, useReducedMotion } from 'motion/react';
import { PlaneLanding, CarFront, Handshake, Waves, Sunset, MapPin } from 'lucide-react';
import { StickyScroll } from './ui/sticky-scroll-reveal';
const steps=[
 {title:'Touch down. Breathe it in.',description:'Your Jamaica story starts with warm air and a change of pace. Arriving at the airport or stepping ashore from a cruise? Share your arrival details so we can plan your meeting point.',label:'Welcome to Jamaica',icon:PlaneLanding,photo:'/src/assets/images/tour_catamaran_negril_1794811646098.jpg'},
 {title:'Your ride is ready.',description:'Look out for your confirmed pickup at the hotel lobby, airport meeting point, or cruise port. Settle into an air conditioned ride and leave the directions to us.',label:'Your pickup point',icon:CarFront,photo:'/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.09_PM_6b4192a8.jpeg'},
 {title:'Meet your island people.',description:'A friendly hello, a little local know how, and a plan shaped around you. Meet your driver or guide, talk through your day, and get ready for the good stuff.',label:'Meet your guide',icon:Handshake,photo:'/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.54.45_PM_4af5991f.jpeg'},
 {title:'Follow a little adventure.',description:'Climb a waterfall, drift down a river, or find your favourite stretch of sand. Your chosen excursions turn the route into a collection of moments worth keeping.',label:'Adventure awaits',icon:Waves,photo:'/src/assets/images/hero_jamaica_waterfall_1794811645114.jpg'},
 {title:'Head back with a story.',description:'Time to return to your resort or cruise port with sun kissed smiles and a camera full of memories. Cruise itineraries include a planned return buffer before all aboard.',label:'Until next time',icon:Sunset,photo:'/src/assets/images/tour_ricks_cafe_negril_1794812833533.jpg'},
];
const points=[[57,65],[165,125],[85,215],[215,295],[335,355]];
const route='M57 65 C220 25 250 100 165 125 S5 165 85 215 S310 205 215 295 S215 410 335 355';
function JourneyScene({active}:{active:number}){
 const reduced=useReducedMotion();const step=steps[active];const Icon=step.icon;
 return <div className="journey-scene"><div className="journey-scene-top"><span><MapPin size={13}/> JAMAICA, ONE MEMORY AT A TIME</span><OptimizedImage src="/assets/prezzi-logo-transparent.png" alt="Prezzi Tours" /></div>
 <svg viewBox="0 0 400 430" className="journey-route" role="img" aria-label={`Travel route, stage ${active+1} of 5: ${step.label}`}>
  <path d="M30 100 Q80 35 160 55 T370 130 Q320 210 360 285 T265 405 Q150 365 100 300 T30 100Z" fill="#e2f3ce" opacity=".6" />
  <path d={route} fill="none" stroke="#a2cf99" strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" />
  <motion.path d={route} fill="none" stroke="#00843d" strokeWidth="2.5" strokeDasharray="3 7" strokeLinecap="round" initial={false} animate={{pathLength:active/4}} transition={{duration:reduced?0:.75,ease:'easeInOut'}} />
  {points.map(([x,y],i)=>{const NodeIcon=steps[i].icon;return <g key={i} transform={`translate(${x},${y})`}><circle r="23" fill={i<=active?'#fffdf5':'#edf1e7'} stroke={i===active?'#e1bd17':'#b5d9a9'} strokeWidth={i===active?2:1}/><foreignObject x="-11" y="-11" width="22" height="22"><NodeIcon size={22} color={i<=active?'#00843d':'#9da991'} strokeWidth={1.5}/></foreignObject><text x="0" y="39" textAnchor="middle" fill="#64755b" fontSize="9">{['ARRIVE','PICKUP','SAY HELLO','EXPLORE','RETURN'][i]}</text></g>;})}
 </svg>
 <motion.div key={active} className="journey-photo" initial={reduced?false:{opacity:0,y:12,rotate:-3}} animate={{opacity:1,y:0,rotate:2}} transition={{duration:.45}}><OptimizedImage src={step.photo} alt={step.label}/><span><Icon size={16}/>{step.label}</span></motion.div>
 <div className="journey-scene-bottom"><span>Follow the dotted line.</span><span>{active+1} / 5</span></div>
 </div>;
}
export default function StickyScrollRevealDemo(){return <section className="tour-journey island-container" aria-labelledby="journey-title"><div className="center-heading"><span className="island-kicker">FROM YOUR FIRST HELLO TO YOUR LAST ISLAND SUNSET</span><h2 id="journey-title">Your Jamaica story,<br/><em>one stop at a time.</em></h2><p>A little look at how your adventure unfolds.</p></div><StickyScroll content={steps.map((step,index)=>({...step,content:<JourneyScene active={index}/>}))}/></section>;}
