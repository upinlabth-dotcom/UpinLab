'use client'

import { Coins, Sparkles, Check } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface CoinPack {
    id: string
    name: string
    description: string | null
    coin_amount: number
    bonus_coin: number
    price_thb: number
    is_popular: boolean
}

interface CoinPackCardProps {
    pack: CoinPack
    selected?: boolean
    onSelect?: (pack: CoinPack) => void
}

export default function CoinPackCard({ pack, selected, onSelect }: CoinPackCardProps) {
    const totalCoins = pack.coin_amount + pack.bonus_coin
    const bonusPercent = pack.bonus_coin > 0
        ? Math.round((pack.bonus_coin / pack.coin_amount) * 100)
        : 0

    return (
        <Card
            className={cn(
                'relative border-2 rounded-2xl overflow-hidden cursor-pointer transition-all hover:shadow-lg',
                selected
                    ? 'border-amber-500 bg-amber-50/50 shadow-lg shadow-amber-500/20'
                    : 'border-slate-200 hover:border-amber-300',
                pack.is_popular && 'ring-2 ring-amber-500 ring-offset-2'
            )}
            onClick={() => onSelect?.(pack)}
        >
            {/* Popular Badge */}
            {pack.is_popular && (
                <div className="absolute top-0 right-0">
                    <Badge className="rounded-none rounded-bl-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-white border-0">
                        <Sparkles className="w-3 h-3 mr-1" />
                        ยอดนิยม
                    </Badge>
                </div>
            )}

            {/* Selected Check */}
            {selected && (
                <div className="absolute top-3 left-3 w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                </div>
            )}

            <CardContent className="p-6 pt-8">
                {/* Pack Name */}
                <h3 className="text-lg font-bold text-slate-800 mb-1">{pack.name}</h3>
                {pack.description && (
                    <p className="text-sm text-slate-500 mb-4">{pack.description}</p>
                )}

                {/* Coin Amount */}
                <div className="flex items-center justify-center gap-2 py-4 mb-4 bg-gradient-to-br from-amber-100 to-yellow-100 rounded-xl">
                    <Coins className="w-8 h-8 text-amber-500" />
                    <span className="text-3xl font-bold text-amber-600">
                        {totalCoins.toLocaleString('th-TH')}
                    </span>
                </div>

                {/* Bonus */}
                {pack.bonus_coin > 0 && (
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">
                            +{pack.bonus_coin.toLocaleString('th-TH')} โบนัส ({bonusPercent}%)
                        </Badge>
                    </div>
                )}

                {/* Price */}
                <div className="text-center">
                    <span className="text-2xl font-bold text-slate-800">
                        ฿{pack.price_thb.toLocaleString('th-TH')}
                    </span>
                </div>

                {/* Price per coin */}
                <p className="text-center text-xs text-slate-400 mt-2">
                    ≈ ฿{(pack.price_thb / totalCoins * 10).toFixed(2)} / 10 Coin
                </p>
            </CardContent>
        </Card>
    )
}
