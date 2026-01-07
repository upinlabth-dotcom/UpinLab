'use client'

import { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface GlowingCardProps {
    children: ReactNode
    glowColor?: string
    className?: string
    intensity?: 'low' | 'medium' | 'high'
}

export function GlowingCard({
    children,
    glowColor = 'rose',
    className = '',
    intensity = 'medium'
}: GlowingCardProps) {
    const glowColors = {
        rose: 'rgba(244, 63, 94, 0.3)',
        violet: 'rgba(139, 92, 246, 0.3)',
        blue: 'rgba(59, 130, 246, 0.3)',
        emerald: 'rgba(16, 185, 129, 0.3)',
        amber: 'rgba(245, 158, 11, 0.3)',
    }

    const intensityValues = {
        low: '0 10px 30px',
        medium: '0 20px 60px',
        high: '0 30px 90px',
    }

    const color = glowColors[glowColor as keyof typeof glowColors] || glowColors.rose
    const blur = intensityValues[intensity]

    return (
        <motion.div
            className={`relative ${className}`}
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
        >
            {/* Glow effect */}
            <div
                className="absolute -inset-1 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                    background: `radial-gradient(circle at center, ${color}, transparent 70%)`,
                    filter: `blur(20px)`,
                    boxShadow: `${blur} ${color}`,
                }}
            />

            {/* Content */}
            <div className="relative">
                {children}
            </div>
        </motion.div>
    )
}

export function ShimmerCard({ children, className = '' }: { children: ReactNode; className?: string }) {
    return (
        <div className={`relative overflow-hidden group ${className}`}>
            {/* Shimmer effect */}
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out">
                <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12" />
            </div>

            {/* Content */}
            {children}
        </div>
    )
}
