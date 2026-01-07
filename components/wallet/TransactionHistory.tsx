'use client'

import { ArrowUpRight, ArrowDownLeft, Gift, RefreshCw, ShoppingCart, Sparkles, Settings } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import CoinDisplay from './CoinDisplay'

interface Transaction {
    id: string
    type: 'topup' | 'purchase' | 'refund' | 'referral_bonus' | 'reward' | 'withdrawal' | 'adjustment'
    amount: number
    balance_after: number
    description: string | null
    created_at: string
}

interface TransactionHistoryProps {
    transactions: Transaction[]
    limit?: number
}

const typeConfig = {
    topup: {
        icon: ArrowDownLeft,
        label: 'เติม Coin',
        color: 'text-emerald-500',
        bg: 'bg-emerald-100'
    },
    purchase: {
        icon: ShoppingCart,
        label: 'ซื้อสินค้า',
        color: 'text-rose-500',
        bg: 'bg-rose-100'
    },
    refund: {
        icon: RefreshCw,
        label: 'คืน Coin',
        color: 'text-blue-500',
        bg: 'bg-blue-100'
    },
    referral_bonus: {
        icon: Gift,
        label: 'โบนัสแนะนำเพื่อน',
        color: 'text-violet-500',
        bg: 'bg-violet-100'
    },
    reward: {
        icon: Sparkles,
        label: 'รางวัล',
        color: 'text-amber-500',
        bg: 'bg-amber-100'
    },
    withdrawal: {
        icon: ArrowUpRight,
        label: 'ถอน',
        color: 'text-slate-500',
        bg: 'bg-slate-100'
    },
    adjustment: {
        icon: Settings,
        label: 'ปรับปรุง',
        color: 'text-slate-500',
        bg: 'bg-slate-100'
    }
}

export default function TransactionHistory({ transactions, limit }: TransactionHistoryProps) {
    const displayTransactions = limit ? transactions.slice(0, limit) : transactions

    if (displayTransactions.length === 0) {
        return (
            <div className="text-center py-12 text-slate-400">
                <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>ยังไม่มีรายการ</p>
            </div>
        )
    }

    return (
        <div className="space-y-3">
            {displayTransactions.map((tx) => {
                const config = typeConfig[tx.type]
                const Icon = config.icon
                const isPositive = tx.amount > 0

                return (
                    <Card key={tx.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-4">
                                {/* Icon */}
                                <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center`}>
                                    <Icon className={`w-5 h-5 ${config.color}`} />
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-slate-800 truncate">
                                        {tx.description || config.label}
                                    </p>
                                    <p className="text-xs text-slate-400">
                                        {new Date(tx.created_at).toLocaleDateString('th-TH', {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>

                                {/* Amount */}
                                <div className="text-right">
                                    <p className={`font-semibold ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                                        {isPositive ? '+' : ''}{tx.amount.toLocaleString('th-TH')}
                                    </p>
                                    <p className="text-xs text-slate-400">
                                        คงเหลือ {tx.balance_after.toLocaleString('th-TH')}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}
