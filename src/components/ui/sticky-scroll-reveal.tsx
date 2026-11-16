"use client";
import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils';

export const StickyScroll = ({content,contentClassName}:{content:{title:string;description:string;content?:React.ReactNode}[];contentClassName?:string})=>{
 const ref=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(0);
 const reduced=useReducedMotion();
 const {scrollYProgress}=useScroll({target:ref,offset:['start center','end center']});
 useMotionValueEvent(scrollYProgress,'change',()=>{
  const chapters=ref.current?.querySelectorAll('article');
  if(!chapters?.length)return;
  const stage=ref.current?.querySelector('.tour-journey-stage')?.getBoundingClientRect();
  const readingLine=window.innerWidth<=600 ? ((stage?.bottom ?? 85)+window.innerHeight)/2 : window.innerHeight/2;
  let closest=0,distance=Infinity;
  chapters.forEach((chapter,index)=>{const box=chapter.getBoundingClientRect();const next=Math.abs(box.top+box.height/2-readingLine);if(next<distance){distance=next;closest=index;}});
  setActive(closest);
 });
 return <div ref={ref} className="tour-journey-scroll">
  <div className="tour-journey-chapters">{content.map((item,index)=><motion.article key={item.title} className="tour-journey-chapter" animate={{opacity:active===index?1:.4}} transition={{duration:reduced?0:.35}} aria-current={active===index?'step':undefined}>
   <span className="island-kicker">YOUR JOURNEY · {String(index+1).padStart(2,'0')} / {String(content.length).padStart(2,'0')}</span><h3>{item.title}</h3><p>{item.description}</p>
  </motion.article>)}</div>
  <div className={cn('tour-journey-stage',contentClassName)}>{content[active]?.content}</div>
 </div>;
};
