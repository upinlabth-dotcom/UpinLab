'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Search, Gift, Loader2, Check, Coins, Minus, Plus, Crown, User as UserIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface User {
    id: string
    full_name: string | null
    email: string
    role: string
    avatar_url: string | null
}

interface RewardFormProps {
    users: User[]
    adminId: string
}

const PRESET_AMOUNTS = [50, 100, 200, 500, 1000]

const PRESET_MESSAGES = [
    { label: 'ขอบคุณที่สนับสนุน', message: 'ขอบคุณที่สนับสนุน UPIN LAB มาโดยตลอด!' },
    { label: 'รางวัลพิเศษ', message: 'คุณได้รับรางวัลพิเศษจาก UPIN LAB!' },
    { label: 'กิจกรรมพิเศษ', message: 'ขอแสดงความยินดี! คุณได้รับ Coins จากกิจกรรมพิเศษ!' },
    { label: 'ชดเชย', message: 'เราขออภัยในความไม่สะดวก นี่คือ Coins ชดเชยจากทีมงาน' },
]

export function RewardForm({ users, adminId }: RewardFormProps) {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()

    const [searchQuery, setSearchQuery] = useState('')
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [amount, setAmount] = useState(100)
    const [action, setAction] = useState<'add' | 'deduct'>('add')
    const [message, setMessage] = useState('')
    const [customMessage, setCustomMessage] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    const filteredUsers = users.filter(user => {
        const query = searchQuery.toLowerCase()
        return (
            user.full_name?.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query)
        )
    }).slice(0, 5)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setSuccess(false)

        if (!selectedUser) {
            setError('กรุณาเลือกผู้ใช้')
            return
        }

        if (amount <= 0) {
            setError('จำนวน Coins ต้องมากกว่า 0')
            return
        }

        const finalMessage = customMessage || message || 'คุณได้รับ Coins จาก Admin!'

        startTransition(async () => {
            try {
                const res = await fetch('/api/admin/rewards', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId: selectedUser.id,
                        amount: action === 'add' ? amount : -amount,
                        message: finalMessage,
                        adminId,
                    }),
                })

                const data = await res.json()

                if (!res.ok) {
                    throw new Error(data.error || 'เกิดข้อผิดพลาด')
                }

                setSuccess(true)
                setSelectedUser(null)
                setSearchQuery('')
                setAmount(100)
                setMessage('')
                setCustomMessage('')

                router.refresh()

                // Reset success after 3 seconds
                setTimeout(() => setSuccess(false), 3000)
            } catch (err: any) {
                setError(err.message)
            }
        })
    }

    const getRoleBadge = (role: string) => {
        const badges: Record<string, { color: string; icon: React.ReactNode }> = {
            diamond: { color: 'bg-cyan-100 text-cyan-700', icon: <Crown className="w-3 h-3" /> },
            member: { color: 'bg-amber-100 text-amber-700', icon: <UserIcon className="w-3 h-3" /> },
            admin: { color: 'bg-violet-100 text-violet-700', icon: <Crown className="w-3 h-3" /> },
            super_admin: { color: 'bg-rose-100 text-rose-700', icon: <Crown className="w-3 h-3" /> },
        }
        return badges[role] || { color: 'bg-slate-100 text-slate-700', icon: <UserIcon className="w-3 h-3" /> }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* User Search */}
            <div className="space-y-2">
                <Label>เลือกผู้ใช้</Label>
                {selectedUser ? (
                    <div className="flex items-center justify-between p-3 rounded-xl bg-rose-50 border border-rose-200">
                        <div className="flex items-center gap-3">
                            <Avatar className="w-10 h-10">
                                <AvatarImage src={selectedUser.avatar_url || ''} />
                                <AvatarFallback className="bg-gradient-to-br from-rose-500 to-pink-500 text-white">
                                    {selectedUser.full_name?.[0] || selectedUser.email[0].toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-medium text-slate-800">{selectedUser.full_name || 'ไม่มีชื่อ'}</p>
                                <p className="text-xs text-slate-500">{selectedUser.email}</p>
                            </div>
                            <span className={cn('text-xs px-2 py-0.5 rounded-full flex items-center gap-1', getRoleBadge(selectedUser.role).color)}>
                                {getRoleBadge(selectedUser.role).icon}
                                {selectedUser.role}
                            </span>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedUser(null)}
                            className="text-slate-500 hover:text-slate-700"
                        >
                            เปลี่ยน
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                                placeholder="ค้นหาชื่อหรืออีเมล..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 rounded-xl"
                            />
                        </div>
                        {searchQuery && (
                            <div className="border rounded-xl overflow-hidden divide-y">
                                {filteredUsers.length > 0 ? (
                                    filteredUsers.map((user) => (
                                        <button
                                            key={user.id}
                                            type="button"
                                            onClick={() => {
                                                setSelectedUser(user)
                                                setSearchQuery('')
                                            }}
                                            className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors text-left"
                                        >
                                            <Avatar className="w-8 h-8">
                                                <AvatarImage src={user.avatar_url || ''} />
                                                <AvatarFallback className="bg-gradient-to-br from-slate-400 to-slate-500 text-white text-xs">
                                                    {user.full_name?.[0] || user.email[0].toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-slate-800 truncate">
                                                    {user.full_name || 'ไม่มีชื่อ'}
                                                </p>
                                                <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                            </div>
                                            <span className={cn('text-xs px-2 py-0.5 rounded-full', getRoleBadge(user.role).color)}>
                                                {user.role}
                                            </span>
                                        </button>
                                    ))
                                ) : (
                                    <p className="p-3 text-sm text-slate-500 text-center">ไม่พบผู้ใช้</p>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Action Type */}
            <div className="space-y-2">
                <Label>ประเภท</Label>
                <div className="grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() => setAction('add')}
                        className={cn(
                            'flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all',
                            action === 'add'
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 hover:border-slate-300'
                        )}
                    >
                        <Plus className="w-4 h-4" />
                        <span className="font-medium">เพิ่ม Coins</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setAction('deduct')}
                        className={cn(
                            'flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all',
                            action === 'deduct'
                                ? 'border-red-500 bg-red-50 text-red-700'
                                : 'border-slate-200 hover:border-slate-300'
                        )}
                    >
                        <Minus className="w-4 h-4" />
                        <span className="font-medium">หัก Coins</span>
                    </button>
                </div>
            </div>

            {/* Amount */}
            <div className="space-y-2">
                <Label>จำนวน Coins</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                    {PRESET_AMOUNTS.map((preset) => (
                        <button
                            key={preset}
                            type="button"
                            onClick={() => setAmount(preset)}
                            className={cn(
                                'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                                amount === preset
                                    ? action === 'add'
                                        ? 'bg-emerald-500 text-white'
                                        : 'bg-red-500 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            )}
                        >
                            {preset.toLocaleString()}
                        </button>
                    ))}
                </div>
                <div className="relative">
                    <Coins className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                        className="pl-10 rounded-xl"
                        min={1}
                    />
                </div>
            </div>

            {/* Message */}
            <div className="space-y-2">
                <Label>ข้อความแจ้งเตือน</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                    {PRESET_MESSAGES.map((preset) => (
                        <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                                setMessage(preset.message)
                                setCustomMessage('')
                            }}
                            className={cn(
                                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                                message === preset.message && !customMessage
                                    ? 'bg-rose-500 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            )}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>
                <Textarea
                    placeholder="หรือพิมพ์ข้อความเอง..."
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    className="rounded-xl resize-none"
                    rows={2}
                />
                {(message || customMessage) && (
                    <p className="text-xs text-slate-500">
                        ข้อความที่จะส่ง: "{customMessage || message}"
                    </p>
                )}
            </div>

            {/* Error */}
            {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
                    {error}
                </div>
            )}

            {/* Success */}
            {success && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 text-sm flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    {action === 'add' ? 'ส่ง Coins และแจ้งเตือนเรียบร้อยแล้ว!' : 'หัก Coins เรียบร้อยแล้ว!'}
                </div>
            )}

            {/* Submit */}
            <Button
                type="submit"
                disabled={isPending || !selectedUser || amount <= 0}
                className={cn(
                    'w-full rounded-xl h-12 font-semibold',
                    action === 'add'
                        ? 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600'
                        : 'bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600'
                )}
            >
                {isPending ? (
                    <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        กำลังดำเนินการ...
                    </>
                ) : (
                    <>
                        <Gift className="w-4 h-4 mr-2" />
                        {action === 'add' ? `ส่ง ${amount.toLocaleString()} Coins` : `หัก ${amount.toLocaleString()} Coins`}
                    </>
                )}
            </Button>
        </form>
    )
}
