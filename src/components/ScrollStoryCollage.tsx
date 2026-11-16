import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from 'motion/react';

export function ScrollStoryCollage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const mainY = useTransform(progress, [0, .5, 1], [45, 0, -35]);
  const smallY = useTransform(progress, [0, .5, 1], [90, 0, -65]);
  const mainAngle = useTransform(progress, [0, .5, 1], [-5, 2, 5]);
  const smallAngle = useTransform(progress, [0, .5, 1], [18, 9, 2]);
  const paperAngle = useTransform(progress, [0, .5, 1], [-12, -7, -3]);
  return <motion.div ref={ref} className="story-collage animated-story-collage" style={reduced ? {} : {
    '--story-main-y': mainY, '--story-small-y': smallY,
    '--story-main-angle': mainAngle, '--story-small-angle': smallAngle,
    '--story-paper-angle': paperAngle,
  } as any}>{children}</motion.div>;
}
