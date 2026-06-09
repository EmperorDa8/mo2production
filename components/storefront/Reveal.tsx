'use client'
import { useEffect, useRef, useState } from 'react'

interface RevealProps {
  children: React.ReactNode
  /** animation variant */
  variant?: 'up' | 'fade' | 'scale' | 'left' | 'right'
  /** delay in ms */
  delay?: number
  className?: string
  /** render as a different element */
  as?: 'div' | 'section' | 'li'
}

export function Reveal({ children, variant = 'up', delay = 0, className = '', as = 'div' }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // respect reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true)
      return
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setShown(true)
            obs.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const Tag = as as React.ElementType
  return (
    <Tag
      ref={ref}
      data-reveal={variant}
      data-shown={shown ? 'true' : 'false'}
      style={{ transitionDelay: `${delay}ms` }}
      className={className}
    >
      {children}
    </Tag>
  )
}
