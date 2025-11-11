import React, { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { durations, easings, hoverLift } from '../../lib/motion'

export default function Button({
  children,
  className = '',
  variant = 'primary',
  size = 'md',
  onClick,
  disabled,
  iconLeft,
  iconRight,
  type = 'button',
  ripple = true,
}) {
  const ref = useRef(null)
  const [ripples, setRipples] = useState([])

  const sizes = {
    sm: 'h-9 px-3 text-sm rounded-lg',
    md: 'h-11 px-4 text-sm rounded-xl',
    lg: 'h-12 px-5 text-base rounded-xl2',
  }

  const variants = {
    primary:
      'bg-bdag-surfaceStrong/90 backdrop-blur-md shadow-glass border border-white/10 text-white hover:shadow-glow',
    gradient:
      'bg-glass-gradient backdrop-blur-lg border border-white/10 text-white shadow-glass hover:shadow-glow',
    outline:
      'bg-transparent border border-white/15 text-white hover:bg-white/5',
  }

  function handleMouseDown(e){
    if (!ripple || disabled) return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height)
    const x = e.clientX - rect.left - size/2
    const y = e.clientY - rect.top - size/2
    const key = Date.now()
    const item = { key, x, y, size }
    setRipples((r)=> [...r, item])
    setTimeout(()=>{
      setRipples((r)=> r.filter(k=> k.key !== key))
    }, durations.md*1000)
  }

  return (
    <motion.button
      type={type}
      ref={ref}
      whileHover="hover"
      whileTap="tap"
      initial="rest"
      animate="rest"
      disabled={disabled}
      onClick={onClick}
      onMouseDown={handleMouseDown}
      className={[
        'relative inline-flex items-center justify-center gap-2 select-none overflow-hidden',
        'transition-colors duration-200 ease-[cubic-bezier(.2,.8,.2,1)]',
        'will-change-transform will-change-filter',
        sizes[size],
        variants[variant],
        disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
        className,
      ].join(' ')}
      variants={hoverLift}
      style={{ WebkitTapHighlightColor: 'transparent' }}
    >
      {iconLeft && <span className="opacity-90 -ml-1">{iconLeft}</span>}
      <span className="relative z-10">{children}</span>
      {iconRight && <span className="opacity-90 -mr-1">{iconRight}</span>}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-br from-gradient-start/20 via-gradient-mid/10 to-gradient-end/10 opacity-0 group-hover:opacity-100 transition-opacity"
      />
      {ripple && ripples.map(({ key, x, y, size })=> (
        <span
          key={key}
          className="pointer-events-none absolute rounded-full bg-white/30 dark:bg-white/20"
          style={{
            left: x,
            top: y,
            width: size,
            height: size,
            transform: 'scale(0)',
            opacity: 0.6,
            borderRadius: '9999px',
            animation: `rb-ripple ${durations.md}s ${easings.entrance.join(',')} forwards`,
          }}
        />
      ))}
    </motion.button>
  )
}
