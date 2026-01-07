'use client'

import { useEffect, useState, useRef } from 'react'
import { Users, BookOpen, GraduationCap, Clock, Star, Award, TrendingUp } from 'lucide-react'

const iconMap = {
    users: Users,
    book: BookOpen,
    graduation: GraduationCap,
    clock: Clock,
    star: Star,
    award: Award,
    trending: TrendingUp,
}

type IconName = keyof typeof iconMap

interface StatsCounterProps {
    value: number
    suffix?: string
    prefix?: string
    label: string
    icon: IconName
    duration?: number
    iconColor?: string
    iconBg?: string
}

export default function StatsCounter({
    value,
    suffix = '',
    prefix = '',
    label,
    icon,
    duration = 2000,
    iconColor = 'text-rose-500',
    iconBg = 'bg-rose-100'
}: StatsCounterProps) {
    const Icon = iconMap[icon]
    const [count, setCount] = useState(0)
    const [isVisible, setIsVisible] = useState(false)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !isVisible) {
                    setIsVisible(true)
                }
            },
            { threshold: 0.3 }
        )

        if (ref.current) {
            observer.observe(ref.current)
        }

        return () => observer.disconnect()
    }, [isVisible])

    useEffect(() => {
        if (!isVisible) return

        let startTime: number
        let animationFrame: number

        const animate = (currentTime: number) => {
            if (!startTime) startTime = currentTime
            const elapsed = currentTime - startTime
            const progress = Math.min(elapsed / duration, 1)

            // Easing function (ease-out cubic)
            const easeOut = 1 - Math.pow(1 - progress, 3)
            const currentCount = Math.floor(easeOut * value)

            setCount(currentCount)

            if (progress < 1) {
                animationFrame = requestAnimationFrame(animate)
            }
        }

        animationFrame = requestAnimationFrame(animate)

        return () => cancelAnimationFrame(animationFrame)
    }, [isVisible, value, duration])

    // Format number with commas
    const formatNumber = (num: number) => {
        return num.toLocaleString('th-TH')
    }

    return (
        <div ref={ref} className="text-center group">
            <div className="relative mb-6">
                {/* Glow effect */}
                <div className={`absolute inset-0 rounded-2xl ${iconBg} opacity-50 blur-xl group-hover:opacity-75 transition-opacity duration-500`} />

                {/* Icon container */}
                <div className={`relative w-20 h-20 md:w-24 md:h-24 rounded-2xl ${iconBg} flex items-center justify-center mx-auto shadow-lg group-hover:shadow-xl transition-all duration-500 group-hover:scale-110 group-hover:-rotate-6`}>
                    <Icon className={`w-10 h-10 md:w-12 md:h-12 ${iconColor} transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12`} />

                    {/* Decorative elements */}
                    <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-ping" />
                    <div className="absolute -bottom-1 -left-1 w-3 h-3 rounded-full bg-gradient-to-br from-violet-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse" style={{ animationDelay: '0.2s' }} />
                </div>
            </div>

            <div className="relative">
                {/* Number with gradient on hover */}
                <div className="text-5xl md:text-6xl font-black text-slate-800 mb-3 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-rose-500 group-hover:via-pink-500 group-hover:to-violet-500 group-hover:bg-clip-text transition-all duration-500">
                    {prefix}{formatNumber(count)}{suffix}
                </div>

                {/* Decorative underline */}
                <div className="h-1 w-12 mx-auto mb-3 bg-gradient-to-r from-rose-500 via-pink-500 to-violet-500 rounded-full opacity-0 group-hover:opacity-100 group-hover:w-20 transition-all duration-500" />

                {/* Label */}
                <div className="text-slate-500 font-semibold text-base group-hover:text-slate-700 transition-colors">
                    {label}
                </div>
            </div>
        </div>
    )
}
