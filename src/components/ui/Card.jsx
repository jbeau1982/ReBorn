import React from 'react'
import { motion } from 'framer-motion'
import { fadeIn, hoverLift } from '../../lib/motion'

export default function Card({
  children,
  className = '',
  glow = false,
  as = 'div',
}) {
  const Comp = motion[as] || motion.div
  return (
    <Comp
      initial="hidden"
      animate="show"
      whileHover="hover"
      whileTap="tap"
      variants={{ ...fadeIn, ...hoverLift }}
      className={[
        'relative rounded-xl2 border border-white/10 bg-bdag-surface/80 backdrop-blur-md shadow-glass',
        glow ? 'ring-1 ring-bdag-glow/30 animate-pulse-glow' : '',
        'transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)] will-change-transform will-change-filter',
        'bg-glass-gradient',
        className,
      ].join(' ')}
    >
      {/* top highlight */}
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-60"
           style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 100%)' }} />
      {/* border inner */}
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] border border-white/5 mix-blend-overlay" />
      {/* content */}
      <div className="relative z-10">{children}</div>
    </Comp>
  )
}
