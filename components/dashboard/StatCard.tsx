'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
    ArrowRight, BookOpen, Package, Wallet, Users, User,
    Wrench, Crown, Sparkles, Gift, Star, Home
} from 'lucide-react'

// Icon mapping - ใช้ชื่อ string แทน component
const iconMap = {
    'book-open': BookOpen,
    'package': Package,
    'wallet': Wallet,
    'users': Users,
    'user': User,
    'wrench': Wrench,
    'crown': Crown,
    'sparkles': Sparkles,
    'gift': Gift,
    'star': Star,
    'home': Home,
}

type IconName = keyof typeof iconMap

interface StatCardProps {
    icon: IconName
    label: string
    value: number
    maxValue?: number
    suffix?: string
    href?: string
    color?: 'rose' | 'violet' | 'cyan' | 'amber' | 'emerald'
    animate?: boolean
}

const colorConfig = {
    rose: {
        bg: 'bg-gradient-to-br from-rose-50 to-pink-50',
        iconBg: 'bg-gradient-to-br from-rose-500 to-pink-500',
        text: 'text-rose-600',
        progress: 'bg-gradient-to-r from-rose-500 to-pink-500',
    },
    violet: {
        bg: 'bg-gradient-to-br from-violet-50 to-purple-50',
        iconBg: 'bg-gradient-to-br from-violet-500 to-purple-500',
        text: 'text-violet-600',
        progress: 'bg-gradient-to-r from-violet-500 to-purple-500',
    },
    cyan: {
        bg: 'bg-gradient-to-br from-cyan-50 to-blue-50',
        iconBg: 'bg-gradient-to-br from-cyan-500 to-blue-500',
        text: 'text-cyan-600',
        progress: 'bg-gradient-to-r from-cyan-500 to-blue-500',
    },
    amber: {
        bg: 'bg-gradient-to-br from-amber-50 to-orange-50',
        iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500',
        text: 'text-amber-600',
        progress: 'bg-gradient-to-r from-amber-500 to-orange-500',
    },
    emerald: {
        bg: 'bg-gradient-to-br from-emerald-50 to-teal-50',
        iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-500',
        text: 'text-emerald-600',
        progress: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    },
}

export function StatCard({
    icon,
    label,
    value,
    maxValue,
    suffix = '',
    href,
    color = 'rose',
    animate = true,
}: StatCardProps) {
    const [displayValue, setDisplayValue] = useState(animate ? 0 : value)
    const colors = colorConfig[color]
    const Icon = iconMap[icon] || BookOpen

    useEffect(() => {
        if (!animate) return

        const duration = 1000
        const steps = 30
        const stepValue = value / steps
        const stepDuration = duration / steps
        let current = 0

        const timer = setInterval(() => {
            current += stepValue
            if (current >= value) {
                setDisplayValue(value)
                clearInterval(timer)
            } else {
                setDisplayValue(Math.floor(current))
            }
        }, stepDuration)

        return () => clearInterval(timer)
    }, [value, animate])

    const percentage = maxValue ? Math.round((value / maxValue) * 100) : null

    const content = (
        <div className={cn(
            'relative overflow-hidden rounded-2xl p-5 transition-all duration-300',
            colors.bg,
            href && 'hover:shadow-lg hover:scale-[1.02] cursor-pointer group'
        )}>
            {/* Icon */}
            <div className="flex items-start justify-between mb-4">
                <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shadow-lg', colors.iconBg)}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
                {href && (
                    <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all" />
                )}
            </div>

            {/* Value */}
            <div className="mb-1">
                <span className={cn('text-3xl font-bold', colors.text)}>
                    {displayValue.toLocaleString()}
                </span>
                {maxValue && (
                    <span className="text-slate-400 text-lg">
                        /{maxValue.toLocaleString()}
                    </span>
                )}
                {suffix && (
                    <span className="text-slate-500 text-sm ml-1">{suffix}</span>
                )}
            </div>

            {/* Label */}
            <p className="text-sm text-slate-500 font-medium">{label}</p>

            {/* Progress bar */}
            {percentage !== null && (
                <div className="mt-3">
                    <div className="h-1.5 bg-white/50 rounded-full overflow-hidden">
                        <div
                            className={cn('h-full rounded-full transition-all duration-1000', colors.progress)}
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{percentage}% เข้าถึงได้</p>
                </div>
            )}
        </div>
    )

    if (href) {
        return <Link href={href}>{content}</Link>
    }

    return content
}

// Quick Actions Grid Component
interface QuickAction {
    icon: IconName
    label: string
    href: string
    color: 'rose' | 'violet' | 'cyan' | 'amber' | 'emerald'
}

interface QuickActionsProps {
    actions: QuickAction[]
}

export function QuickActions({ actions }: QuickActionsProps) {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {actions.map((action, i) => {
                const colors = colorConfig[action.color]
                const Icon = iconMap[action.icon] || BookOpen
                return (
                    <Link
                        key={i}
                        href={action.href}
                        className="group flex flex-col items-center gap-3 p-4 rounded-2xl bg-white border border-slate-100 hover:border-rose-200 hover:shadow-lg transition-all duration-300"
                    >
                        <div className={cn(
                            'w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110',
                            colors.iconBg
                        )}>
                            <Icon className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-sm font-medium text-slate-600 group-hover:text-slate-800">
                            {action.label}
                        </span>
                    </Link>
                )
            })}
        </div>
    )
}
