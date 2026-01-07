'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Coins, Plus, Minus, Gift } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { th } from 'date-fns/locale'

interface Reward {
    id: string
    amount: number
    type: string
    description: string | null
    created_at: string
    user: {
        id: string
        full_name: string | null
        email: string
        avatar_url: string | null
    } | null
    admin: {
        id: string
        full_name: string | null
    } | null
}

interface RecentRewardsProps {
    rewards: Reward[]
}

export function RecentRewards({ rewards }: RecentRewardsProps) {
    if (rewards.length === 0) {
        return (
            <div className="text-center py-8">
                <Gift className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-slate-500">ยังไม่มีประวัติรางวัล</p>
            </div>
        )
    }

    return (
        <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {rewards.map((reward) => (
                <div
                    key={reward.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
                >
                    {/* Icon */}
                    <div className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center',
                        reward.amount > 0
                            ? 'bg-gradient-to-br from-emerald-500 to-teal-500'
                            : 'bg-gradient-to-br from-red-500 to-orange-500'
                    )}>
                        {reward.amount > 0 ? (
                            <Plus className="w-5 h-5 text-white" />
                        ) : (
                            <Minus className="w-5 h-5 text-white" />
                        )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <Avatar className="w-5 h-5">
                                <AvatarImage src={reward.user?.avatar_url || ''} />
                                <AvatarFallback className="text-[10px] bg-slate-300">
                                    {reward.user?.full_name?.[0] || '?'}
                                </AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-slate-800 truncate text-sm">
                                {reward.user?.full_name || reward.user?.email || 'Unknown'}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                            {reward.description || (reward.amount > 0 ? 'รับ Coins' : 'หัก Coins')}
                        </p>
                        {reward.admin && (
                            <p className="text-[10px] text-slate-400 mt-0.5">
                                โดย {reward.admin.full_name || 'Admin'}
                            </p>
                        )}
                    </div>

                    {/* Amount & Time */}
                    <div className="text-right">
                        <div className={cn(
                            'flex items-center gap-1 font-bold text-sm',
                            reward.amount > 0 ? 'text-emerald-600' : 'text-red-600'
                        )}>
                            <Coins className="w-3.5 h-3.5" />
                            {reward.amount > 0 ? '+' : ''}{reward.amount.toLocaleString()}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                            {formatDistanceToNow(new Date(reward.created_at), { addSuffix: true, locale: th })}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    )
}
