import React from 'react';
import { motion } from 'framer-motion';
import {
  ChefHatIcon,
  FlameIcon,
  StarPlannerIcon,
  CompassIcon,
  HeartIcon,
  BookIcon,
  GearIcon,
  ClockIcon,
  UtensilsIcon,
  LightbulbIcon,
} from './ChefIcons';

const FLOATING_ITEMS: Array<{
  Component: React.FC<{ className?: string }>;
  top: string;
  left: string;
  size: string;
  duration: number;
  delay: number;
  dx: number;
  dy: number;
  rotate: number;
  opacity: number;
}> = [
  { Component: ChefHatIcon, top: '8%', left: '72%', size: 'w-11 h-11', duration: 7.5, delay: 0, dx: 8, dy: -16, rotate: 8, opacity: 0.22 },
  { Component: FlameIcon, top: '18%', left: '16%', size: 'w-9 h-9', duration: 6.2, delay: 0.6, dx: -10, dy: -14, rotate: -6, opacity: 0.2 },
  { Component: StarPlannerIcon, top: '24%', left: '84%', size: 'w-9 h-9', duration: 8.1, delay: 1.2, dx: 6, dy: 14, rotate: 15, opacity: 0.24 },
  { Component: CompassIcon, top: '42%', left: '78%', size: 'w-10 h-10', duration: 9.0, delay: 0.4, dx: -8, dy: -18, rotate: -10, opacity: 0.18 },
  { Component: UtensilsIcon, top: '54%', left: '10%', size: 'w-9 h-9', duration: 7.0, delay: 1.5, dx: 10, dy: -12, rotate: 12, opacity: 0.18 },
  { Component: HeartIcon, top: '65%', left: '82%', size: 'w-8 h-8', duration: 6.8, delay: 0.9, dx: -7, dy: 14, rotate: -8, opacity: 0.2 },
  { Component: BookIcon, top: '76%', left: '66%', size: 'w-10 h-10', duration: 8.5, delay: 0.2, dx: 8, dy: -15, rotate: 6, opacity: 0.2 },
  { Component: ClockIcon, top: '82%', left: '20%', size: 'w-9 h-9', duration: 7.4, delay: 1.1, dx: -9, dy: -13, rotate: -12, opacity: 0.2 },
  { Component: GearIcon, top: '36%', left: '6%', size: 'w-8 h-8', duration: 9.2, delay: 0.7, dx: 6, dy: 12, rotate: 18, opacity: 0.16 },
  { Component: LightbulbIcon, top: '12%', left: '46%', size: 'w-8 h-8', duration: 6.6, delay: 1.8, dx: -6, dy: -12, rotate: -6, opacity: 0.18 },
];

export const FloatingAuthIcons: React.FC = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
    {FLOATING_ITEMS.map((item, idx) => {
      const Icon = item.Component;
      return (
        <motion.div
          key={idx}
          className="absolute"
          style={{ top: item.top, left: item.left, opacity: item.opacity }}
          animate={{
            x: [0, item.dx, 0, -item.dx * 0.6, 0],
            y: [0, item.dy, 0, -item.dy * 0.5, 0],
            rotate: [0, item.rotate, 0, -item.rotate * 0.6, 0],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <Icon className={item.size} />
        </motion.div>
      );
    })}
  </div>
);
