'use client'

import { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'

interface SectionHeaderProps {
    badge: string
    badgeIcon?: LucideIcon
    title: string
    highlight?: string
    description: string
    className?: string
    center?: boolean
}

export default function SectionHeader({
    badge,
    badgeIcon: BadgeIcon,
    title,
    highlight,
    description,
    className = '',
    center = true
}: SectionHeaderProps) {
    // Split title to insert highlight
    let titleParts: { before: string; highlighted: string; after: string } = {
        before: title,
        highlighted: '',
        after: ''
    }

    if (highlight && title.includes(highlight)) {
        const index = title.indexOf(highlight)
        titleParts = {
            before: title.substring(0, index),
            highlighted: highlight,
            after: title.substring(index + highlight.length)
        }
    }

    return (
        <div className={`${center ? 'text-center' : ''} mb-12 ${className}`}>
            {/* Badge */}
            <motion.div
                initial={{ scale: 0, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-100 via-pink-100 to-rose-100 border border-rose-200 mb-6 shadow-lg shadow-rose-500/10 hover:shadow-rose-500/20 transition-shadow ${center ? '' : ''}`}
            >
                {BadgeIcon && (
                    <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    >
                        <BadgeIcon className="w-4 h-4 text-rose-500" />
                    </motion.div>
                )}
                <span className="text-sm font-bold text-rose-600">{badge}</span>
            </motion.div>

            {/* Title */}
            <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-800 mb-6 leading-tight"
            >
                {titleParts.before}
                {titleParts.highlighted && (
                    <span className="relative inline-block">
                        <span className="absolute inset-0 bg-gradient-to-r from-rose-500 via-pink-500 to-red-500 blur-xl opacity-30" />
                        <span className="relative bg-gradient-to-r from-rose-500 via-pink-500 to-red-500 bg-clip-text text-transparent animate-gradient-text">
                            {titleParts.highlighted}
                        </span>
                    </span>
                )}
                {titleParts.after}
            </motion.h2>

            {/* Description */}
            <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className={`text-lg text-slate-500 leading-relaxed ${center ? 'max-w-2xl mx-auto' : 'max-w-2xl'}`}
            >
                {description}
            </motion.p>
        </div>
    )
}
