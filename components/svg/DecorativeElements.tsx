'use client'

import { cn } from '@/lib/utils'

// Animated Gradient Orbs
export function GradientOrb({
  className,
  color = 'rose'
}: {
  className?: string
  color?: 'rose' | 'violet' | 'cyan' | 'amber'
}) {
  const colors = {
    rose: 'from-rose-500/30 via-pink-500/20 to-red-500/30',
    violet: 'from-violet-500/30 via-purple-500/20 to-indigo-500/30',
    cyan: 'from-cyan-500/30 via-blue-500/20 to-teal-500/30',
    amber: 'from-amber-500/30 via-orange-500/20 to-yellow-500/30'
  }

  return (
    <div className={cn(
      'absolute rounded-full blur-3xl animate-orb-float pointer-events-none',
      `bg-gradient-to-br ${colors[color]}`,
      className
    )} />
  )
}

// Luxury Diamond Shape
export function DiamondShape({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full', className)}
      fill="none"
    >
      <defs>
        <linearGradient id="diamondGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.3" />
          <stop offset="50%" stopColor="#ec4899" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <path
        d="M50 5 L95 50 L50 95 L5 50 Z"
        fill="url(#diamondGrad)"
        className="animate-pulse-slow"
      />
      <path
        d="M50 15 L85 50 L50 85 L15 50 Z"
        fill="none"
        stroke="url(#diamondGrad)"
        strokeWidth="1"
        className="animate-spin-slow"
      />
    </svg>
  )
}

// Animated Sparkle Stars
export function SparkleStars({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={cn('w-full h-full', className)}
      fill="none"
    >
      <defs>
        <linearGradient id="sparkleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      {/* Star 1 */}
      <g className="animate-sparkle" style={{ transformOrigin: '40px 40px' }}>
        <path d="M40 30 L42 38 L50 40 L42 42 L40 50 L38 42 L30 40 L38 38 Z" fill="url(#sparkleGrad)" />
      </g>
      {/* Star 2 */}
      <g className="animate-sparkle-delayed" style={{ transformOrigin: '150px 60px' }}>
        <path d="M150 50 L152 58 L160 60 L152 62 L150 70 L148 62 L140 60 L148 58 Z" fill="url(#sparkleGrad)" opacity="0.7" />
      </g>
      {/* Star 3 */}
      <g className="animate-sparkle" style={{ transformOrigin: '80px 150px', animationDelay: '0.5s' }}>
        <path d="M80 140 L82 148 L90 150 L82 152 L80 160 L78 152 L70 150 L78 148 Z" fill="url(#sparkleGrad)" opacity="0.5" />
      </g>
      {/* Star 4 */}
      <g className="animate-sparkle-delayed" style={{ transformOrigin: '170px 140px' }}>
        <path d="M170 130 L171 135 L176 136 L171 137 L170 142 L169 137 L164 136 L169 135 Z" fill="url(#sparkleGrad)" opacity="0.6" />
      </g>
    </svg>
  )
}

// Luxury Wave Pattern
export function WavePattern({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 320"
      className={cn('w-full', className)}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#ec4899" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path
        className="animate-svg-wave"
        fill="url(#waveGrad)"
        d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
      />
      <path
        className="animate-wave-delayed"
        fill="url(#waveGrad)"
        fillOpacity="0.5"
        d="M0,256L48,261.3C96,267,192,277,288,261.3C384,245,480,203,576,197.3C672,192,768,224,864,234.7C960,245,1056,235,1152,213.3C1248,192,1344,160,1392,144L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
      />
    </svg>
  )
}

// Floating Circles Background
export function FloatingCircles({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 400"
      className={cn('w-full h-full', className)}
      fill="none"
    >
      <defs>
        <radialGradient id="circleGrad1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="circleGrad2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="circleGrad3" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="80" cy="80" r="60" fill="url(#circleGrad1)" className="animate-float" />
      <circle cx="320" cy="120" r="80" fill="url(#circleGrad2)" className="animate-float-delayed" />
      <circle cx="200" cy="300" r="70" fill="url(#circleGrad3)" className="animate-float" style={{ animationDelay: '-2s' }} />
      <circle cx="350" cy="320" r="40" fill="url(#circleGrad1)" className="animate-float-delayed" style={{ animationDelay: '-1s' }} />
    </svg>
  )
}

// Luxury Line Pattern
export function LuxuryLines({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full', className)}
      fill="none"
    >
      <defs>
        <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {[...Array(10)].map((_, i) => (
        <line
          key={i}
          x1={i * 12}
          y1="0"
          x2={i * 12 + 50}
          y2="100"
          stroke="url(#lineGrad)"
          strokeWidth="0.5"
          className="animate-line-slide"
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </svg>
  )
}

// Animated Ring
export function AnimatedRing({ className, size = 100 }: { className?: string, size?: number }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={cn('', className)}
      fill="none"
    >
      <defs>
        <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="50%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="45"
        stroke="url(#ringGrad)"
        strokeWidth="2"
        strokeDasharray="70 30"
        className="animate-spin-slow"
        style={{ transformOrigin: 'center' }}
      />
      <circle
        cx="50"
        cy="50"
        r="38"
        stroke="url(#ringGrad)"
        strokeWidth="1"
        strokeDasharray="40 60"
        strokeOpacity="0.5"
        className="animate-spin-slow"
        style={{ transformOrigin: 'center', animationDirection: 'reverse' }}
      />
    </svg>
  )
}

// Hexagon Pattern
export function HexagonPattern({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={cn('w-full h-full', className)}
      fill="none"
    >
      <defs>
        <linearGradient id="hexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path d="M100 10 L170 50 L170 130 L100 170 L30 130 L30 50 Z" stroke="url(#hexGrad)" strokeWidth="1" className="animate-pulse-slow" />
      <path d="M100 30 L150 60 L150 120 L100 150 L50 120 L50 60 Z" stroke="url(#hexGrad)" strokeWidth="0.5" strokeOpacity="0.5" className="animate-pulse-slow" style={{ animationDelay: '0.5s' }} />
      <path d="M100 50 L130 70 L130 110 L100 130 L70 110 L70 70 Z" stroke="url(#hexGrad)" strokeWidth="0.5" strokeOpacity="0.3" className="animate-pulse-slow" style={{ animationDelay: '1s' }} />
    </svg>
  )
}

// Glowing Dots
export function GlowingDots({ className }: { className?: string }) {
  const dots = [
    { cx: 20, cy: 30, r: 3, delay: '0s' },
    { cx: 80, cy: 20, r: 2, delay: '0.5s' },
    { cx: 150, cy: 40, r: 4, delay: '1s' },
    { cx: 40, cy: 80, r: 2.5, delay: '1.5s' },
    { cx: 120, cy: 70, r: 3, delay: '2s' },
    { cx: 180, cy: 90, r: 2, delay: '0.3s' },
  ]

  return (
    <svg
      viewBox="0 0 200 100"
      className={cn('w-full h-full', className)}
      fill="none"
    >
      <defs>
        <radialGradient id="dotGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
        </radialGradient>
      </defs>
      {dots.map((dot, i) => (
        <circle
          key={i}
          cx={dot.cx}
          cy={dot.cy}
          r={dot.r}
          fill="url(#dotGlow)"
          className="animate-glow-pulse"
          style={{ animationDelay: dot.delay }}
        />
      ))}
    </svg>
  )
}
