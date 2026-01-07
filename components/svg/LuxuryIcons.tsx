'use client'

import { cn } from '@/lib/utils'

// Animated Logo Icon
export function LogoIcon({ className, animated = true }: { className?: string, animated?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full', className)}
      fill="none"
    >
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e">
            {animated && <animate attributeName="stop-color" values="#f43f5e;#ec4899;#f43f5e" dur="3s" repeatCount="indefinite" />}
          </stop>
          <stop offset="100%" stopColor="#ec4899">
            {animated && <animate attributeName="stop-color" values="#ec4899;#8b5cf6;#ec4899" dur="3s" repeatCount="indefinite" />}
          </stop>
        </linearGradient>
        <filter id="logoGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      {/* Background circle */}
      <circle cx="50" cy="50" r="45" fill="url(#logoGrad)" filter="url(#logoGlow)" />
      {/* Lightning bolt */}
      <path
        d="M55 20 L35 48 L48 48 L45 80 L65 45 L52 45 Z"
        fill="white"
        className={animated ? 'animate-pulse-slow' : ''}
      />
    </svg>
  )
}

// Course Icon with Animation
export function CourseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={cn('w-full h-full', className)} fill="none">
      <defs>
        <linearGradient id="courseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      {/* Book base */}
      <rect x="8" y="12" width="44" height="36" rx="4" fill="url(#courseGrad)" />
      {/* Book spine highlight */}
      <rect x="8" y="12" width="6" height="36" rx="2" fill="white" fillOpacity="0.3" />
      {/* Pages */}
      <path d="M16 18 L48 18" stroke="white" strokeWidth="2" strokeLinecap="round" className="animate-draw-line" />
      <path d="M16 26 L44 26" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" className="animate-draw-line" style={{ animationDelay: '0.2s' }} />
      <path d="M16 34 L40 34" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" className="animate-draw-line" style={{ animationDelay: '0.4s' }} />
      {/* Bookmark */}
      <path d="M42 8 L42 20 L46 16 L50 20 L50 8" fill="#f43f5e" className="animate-bounce-slow" />
    </svg>
  )
}

// AI Brain Icon
export function AIBrainIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={cn('w-full h-full', className)} fill="none">
      <defs>
        <linearGradient id="brainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <filter id="brainGlow">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>
      {/* Brain outline */}
      <ellipse cx="30" cy="30" rx="22" ry="20" fill="url(#brainGrad)" />
      {/* Neural connections */}
      <circle cx="20" cy="24" r="4" fill="white" fillOpacity="0.8" className="animate-neural-pulse" />
      <circle cx="30" cy="20" r="3" fill="white" fillOpacity="0.6" className="animate-neural-pulse" style={{ animationDelay: '0.3s' }} />
      <circle cx="40" cy="26" r="4" fill="white" fillOpacity="0.8" className="animate-neural-pulse" style={{ animationDelay: '0.6s' }} />
      <circle cx="24" cy="36" r="3" fill="white" fillOpacity="0.6" className="animate-neural-pulse" style={{ animationDelay: '0.9s' }} />
      <circle cx="36" cy="38" r="3" fill="white" fillOpacity="0.6" className="animate-neural-pulse" style={{ animationDelay: '1.2s' }} />
      {/* Connection lines */}
      <path d="M20 24 L30 20 L40 26" stroke="white" strokeWidth="1.5" strokeOpacity="0.5" fill="none" className="animate-draw-line" />
      <path d="M20 24 L24 36" stroke="white" strokeWidth="1.5" strokeOpacity="0.5" fill="none" className="animate-draw-line" style={{ animationDelay: '0.2s' }} />
      <path d="M40 26 L36 38" stroke="white" strokeWidth="1.5" strokeOpacity="0.5" fill="none" className="animate-draw-line" style={{ animationDelay: '0.4s' }} />
      <path d="M24 36 L36 38" stroke="white" strokeWidth="1.5" strokeOpacity="0.5" fill="none" className="animate-draw-line" style={{ animationDelay: '0.6s' }} />
    </svg>
  )
}

// Rocket Icon
export function RocketIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={cn('w-full h-full', className)} fill="none">
      <defs>
        <linearGradient id="rocketGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id="flameGrad" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
      </defs>
      {/* Rocket body */}
      <path d="M30 8 C20 18 18 35 20 45 L30 40 L40 45 C42 35 40 18 30 8 Z" fill="url(#rocketGrad)" className="animate-rocket-shake" />
      {/* Window */}
      <circle cx="30" cy="24" r="6" fill="white" fillOpacity="0.9" />
      <circle cx="30" cy="24" r="4" fill="#3b82f6" />
      {/* Fins */}
      <path d="M20 38 L12 48 L20 45 Z" fill="url(#rocketGrad)" />
      <path d="M40 38 L48 48 L40 45 Z" fill="url(#rocketGrad)" />
      {/* Flame */}
      <path d="M24 45 L30 58 L36 45 Z" fill="url(#flameGrad)" className="animate-flame" />
      <path d="M26 45 L30 52 L34 45 Z" fill="#fef3c7" className="animate-flame" style={{ animationDelay: '0.1s' }} />
    </svg>
  )
}

// Crown Icon
export function CrownIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={cn('w-full h-full', className)} fill="none">
      <defs>
        <linearGradient id="crownGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      {/* Crown body */}
      <path d="M10 45 L10 25 L20 35 L30 15 L40 35 L50 25 L50 45 Z" fill="url(#crownGrad)" className="animate-crown-shine" />
      {/* Base */}
      <rect x="8" y="45" width="44" height="6" rx="2" fill="url(#crownGrad)" />
      {/* Gems */}
      <circle cx="20" cy="35" r="4" fill="#ef4444" className="animate-gem-sparkle" />
      <circle cx="30" cy="25" r="5" fill="#3b82f6" className="animate-gem-sparkle" style={{ animationDelay: '0.3s' }} />
      <circle cx="40" cy="35" r="4" fill="#22c55e" className="animate-gem-sparkle" style={{ animationDelay: '0.6s' }} />
    </svg>
  )
}

// Star Rating Icon
export function StarIcon({ className, filled = true }: { className?: string, filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('w-full h-full', className)} fill="none">
      <defs>
        <linearGradient id="starGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <path
        d="M12 2 L15.09 8.26 L22 9.27 L17 14.14 L18.18 21.02 L12 17.77 L5.82 21.02 L7 14.14 L2 9.27 L8.91 8.26 Z"
        fill={filled ? 'url(#starGrad)' : 'none'}
        stroke="url(#starGrad)"
        strokeWidth="1.5"
      />
    </svg>
  )
}

// Trophy Icon
export function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={cn('w-full h-full', className)} fill="none">
      <defs>
        <linearGradient id="trophyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      {/* Cup */}
      <path d="M15 12 L15 28 C15 36 22 42 30 42 C38 42 45 36 45 28 L45 12 Z" fill="url(#trophyGrad)" />
      {/* Handles */}
      <path d="M15 16 C8 16 6 24 12 28 L15 26" fill="none" stroke="url(#trophyGrad)" strokeWidth="4" strokeLinecap="round" />
      <path d="M45 16 C52 16 54 24 48 28 L45 26" fill="none" stroke="url(#trophyGrad)" strokeWidth="4" strokeLinecap="round" />
      {/* Stem and base */}
      <rect x="27" y="42" width="6" height="8" fill="url(#trophyGrad)" />
      <ellipse cx="30" cy="52" rx="12" ry="4" fill="url(#trophyGrad)" />
      {/* Star */}
      <path d="M30 18 L32 24 L38 24 L33 28 L35 34 L30 30 L25 34 L27 28 L22 24 L28 24 Z" fill="white" fillOpacity="0.9" className="animate-sparkle" />
    </svg>
  )
}

// Shield Check Icon
export function ShieldCheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={cn('w-full h-full', className)} fill="none">
      <defs>
        <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>
      {/* Shield */}
      <path d="M30 6 L50 14 L50 30 C50 42 40 52 30 56 C20 52 10 42 10 30 L10 14 Z" fill="url(#shieldGrad)" />
      {/* Check mark */}
      <path d="M20 30 L27 38 L42 22" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="animate-check-draw" />
    </svg>
  )
}

// Wallet Icon
export function WalletIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={cn('w-full h-full', className)} fill="none">
      <defs>
        <linearGradient id="walletGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      {/* Wallet body */}
      <rect x="8" y="15" width="44" height="32" rx="6" fill="url(#walletGrad)" />
      {/* Fold */}
      <rect x="8" y="15" width="44" height="10" rx="4" fill="white" fillOpacity="0.2" />
      {/* Clasp */}
      <rect x="38" y="26" width="14" height="12" rx="2" fill="white" fillOpacity="0.9" />
      <circle cx="45" cy="32" r="3" fill="url(#walletGrad)" className="animate-pulse-slow" />
    </svg>
  )
}

// Lightning Bolt Icon
export function LightningIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={cn('w-full h-full', className)} fill="none">
      <defs>
        <linearGradient id="lightningGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <filter id="lightningGlow">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <path
        d="M35 6 L15 32 L28 32 L25 54 L45 24 L32 24 Z"
        fill="url(#lightningGrad)"
        filter="url(#lightningGlow)"
        className="animate-lightning-flash"
      />
    </svg>
  )
}

// Decorative Circle Pattern
export function CirclePattern({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={cn('w-full h-full', className)} fill="none">
      <defs>
        <linearGradient id="circlePatternGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="90" stroke="url(#circlePatternGrad)" strokeWidth="1" className="animate-spin-slow" style={{ transformOrigin: 'center' }} />
      <circle cx="100" cy="100" r="70" stroke="url(#circlePatternGrad)" strokeWidth="1" strokeDasharray="10 5" className="animate-spin-slow" style={{ transformOrigin: 'center', animationDirection: 'reverse' }} />
      <circle cx="100" cy="100" r="50" stroke="url(#circlePatternGrad)" strokeWidth="1" className="animate-spin-slow" style={{ transformOrigin: 'center', animationDuration: '15s' }} />
      <circle cx="100" cy="100" r="30" stroke="url(#circlePatternGrad)" strokeWidth="1" strokeDasharray="5 10" className="animate-spin-slow" style={{ transformOrigin: 'center', animationDirection: 'reverse', animationDuration: '20s' }} />
    </svg>
  )
}
