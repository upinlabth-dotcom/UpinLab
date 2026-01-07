'use client'

import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CoinDisplayProps {
    amount: number
    size?: 'sm' | 'md' | 'lg' | 'xl'
    showIcon?: boolean
    className?: string
    animated?: boolean
}

const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-2xl font-bold'
}

const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
    xl: 'w-6 h-6'
}

export default function CoinDisplay({
    amount,
    size = 'md',
    showIcon = true,
    className,
    animated = false
}: CoinDisplayProps) {
    const formattedAmount = amount.toLocaleString('th-TH')

    return (
        <div className={cn(
            'inline-flex items-center gap-1.5',
            sizeClasses[size],
            animated && 'animate-pulse',
            className
        )}>
            {showIcon && (
                <div className="relative">
                    <Star className={cn(
                        iconSizes[size],
                        'text-amber-500 fill-amber-500'
                    )} />
                    <div className="absolute inset-0 bg-amber-400/30 blur-sm rounded-full" />
                </div>
            )}
            <span className="font-semibold text-amber-600">
                {formattedAmount}
            </span>
        </div>
    )
}

// Compact version for navbar
export function CoinBadge({ amount, className }: { amount: number, className?: string }) {
    return (
        <div className={cn(
            'inline-flex items-center gap-1 px-2.5 py-1 rounded-full',
            'bg-gradient-to-r from-amber-100 to-yellow-100',
            'border border-amber-200',
            'text-sm font-medium text-amber-700',
            'hover:from-amber-200 hover:to-yellow-200 transition-colors cursor-pointer',
            className
        )}>
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>{amount.toLocaleString('th-TH')}</span>
        </div>
    )
}
