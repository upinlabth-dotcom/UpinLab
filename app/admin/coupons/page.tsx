'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Ticket, Plus, Trash2, Copy, Check, X, Sparkles } from 'lucide-react'

interface Coupon {
    id: string
    code: string
    description: string | null
    discount_type: 'percentage' | 'fixed'
    discount_value: number
    target_role: string
    max_uses: number | null
    current_uses: number
    is_active: boolean
    expires_at: string | null
    created_at: string
}

export default function CouponsPage() {
    const [coupons, setCoupons] = useState<Coupon[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [copiedId, setCopiedId] = useState<string | null>(null)

    // Form state
    const [code, setCode] = useState('')
    const [description, setDescription] = useState('')
    const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage')
    const [discountValue, setDiscountValue] = useState('')
    const [targetRole, setTargetRole] = useState('member')
    const [maxUses, setMaxUses] = useState('')
    const [expiresAt, setExpiresAt] = useState('')

    const supabase = createClient()

    useEffect(() => {
        fetchCoupons()
    }, [])

    const fetchCoupons = async () => {
        const { data, error } = await supabase
            .from('coupons')
            .select('*')
            .order('created_at', { ascending: false })

        if (!error && data) {
            setCoupons(data)
        }
        setLoading(false)
    }

    const generateCode = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
        let result = 'UPIN-'
        for (let i = 0; i < 8; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length))
        }
        setCode(result)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        const { error } = await supabase.from('coupons').insert({
            code: code.toUpperCase(),
            description,
            discount_type: discountType,
            discount_value: parseFloat(discountValue),
            target_role: targetRole,
            max_uses: maxUses ? parseInt(maxUses) : null,
            expires_at: expiresAt || null,
        })

        if (!error) {
            setShowForm(false)
            resetForm()
            fetchCoupons()
        }
    }

    const resetForm = () => {
        setCode('')
        setDescription('')
        setDiscountType('percentage')
        setDiscountValue('')
        setTargetRole('member')
        setMaxUses('')
        setExpiresAt('')
    }

    const toggleCoupon = async (id: string, isActive: boolean) => {
        await supabase
            .from('coupons')
            .update({ is_active: !isActive })
            .eq('id', id)
        fetchCoupons()
    }

    const deleteCoupon = async (id: string) => {
        if (confirm('คุณแน่ใจหรือไม่ที่จะลบคูปองนี้?')) {
            await supabase.from('coupons').delete().eq('id', id)
            fetchCoupons()
        }
    }

    const copyCode = (code: string, id: string) => {
        navigator.clipboard.writeText(code)
        setCopiedId(id)
        setTimeout(() => setCopiedId(null), 2000)
    }

    const roleLabels: Record<string, string> = {
        'member': 'Member',
        'diamond': 'Diamond',
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">จัดการคูปอง</h1>
                    <p className="text-slate-500">สร้างและจัดการคูปองส่วนลด</p>
                </div>
                <Button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white rounded-xl gap-2"
                >
                    <Plus className="w-4 h-4" />
                    สร้างคูปองใหม่
                </Button>
            </div>

            {/* Create Form */}
            {showForm && (
                <Card className="glass-card border-0 rounded-2xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-rose-500" />
                            สร้างคูปองใหม่
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>รหัสคูปอง</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            value={code}
                                            onChange={(e) => setCode(e.target.value.toUpperCase())}
                                            placeholder="UPIN-XXXXXXXX"
                                            required
                                            className="rounded-xl"
                                        />
                                        <Button type="button" variant="outline" onClick={generateCode} className="rounded-xl">
                                            สุ่ม
                                        </Button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>คำอธิบาย</Label>
                                    <Input
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="คำอธิบายคูปอง"
                                        className="rounded-xl"
                                    />
                                </div>
                            </div>

                            <div className="grid md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label>ประเภทส่วนลด</Label>
                                    <Select value={discountType} onValueChange={(v) => setDiscountType(v as 'percentage' | 'fixed')}>
                                        <SelectTrigger className="rounded-xl">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="percentage">เปอร์เซ็นต์ (%)</SelectItem>
                                            <SelectItem value="fixed">จำนวนเงิน (บาท)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>มูลค่าส่วนลด</Label>
                                    <Input
                                        type="number"
                                        value={discountValue}
                                        onChange={(e) => setDiscountValue(e.target.value)}
                                        placeholder={discountType === 'percentage' ? '10' : '100'}
                                        required
                                        className="rounded-xl"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Role ที่ได้รับ (หลังใช้)</Label>
                                    <Select value={targetRole} onValueChange={setTargetRole}>
                                        <SelectTrigger className="rounded-xl">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="member">Member</SelectItem>
                                            <SelectItem value="diamond">Diamond</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>จำนวนครั้งที่ใช้ได้ (เว้นว่างถ้าไม่จำกัด)</Label>
                                    <Input
                                        type="number"
                                        value={maxUses}
                                        onChange={(e) => setMaxUses(e.target.value)}
                                        placeholder="ไม่จำกัด"
                                        className="rounded-xl"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>วันหมดอายุ (เว้นว่างถ้าไม่หมดอายุ)</Label>
                                    <Input
                                        type="datetime-local"
                                        value={expiresAt}
                                        onChange={(e) => setExpiresAt(e.target.value)}
                                        className="rounded-xl"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-2 justify-end">
                                <Button type="button" variant="outline" onClick={() => { setShowForm(false); resetForm() }} className="rounded-xl">
                                    ยกเลิก
                                </Button>
                                <Button type="submit" className="bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl">
                                    สร้างคูปอง
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* Coupons List */}
            <div className="grid gap-4">
                {coupons.length === 0 ? (
                    <Card className="glass-card border-0 rounded-2xl">
                        <CardContent className="py-12 text-center">
                            <Ticket className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-500">ยังไม่มีคูปอง</p>
                            <p className="text-sm text-slate-400">คลิก "สร้างคูปองใหม่" เพื่อเริ่มต้น</p>
                        </CardContent>
                    </Card>
                ) : (
                    coupons.map((coupon) => (
                        <Card key={coupon.id} className={`glass-card border-0 rounded-2xl ${!coupon.is_active ? 'opacity-60' : ''}`}>
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${coupon.is_active ? 'bg-gradient-to-br from-emerald-500 to-teal-500' : 'bg-slate-300'}`}>
                                            <Ticket className="w-7 h-7 text-white" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <code className="text-lg font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded-lg">
                                                    {coupon.code}
                                                </code>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => copyCode(coupon.code, coupon.id)}
                                                    className="h-8 w-8 p-0"
                                                >
                                                    {copiedId === coupon.id ? (
                                                        <Check className="w-4 h-4 text-emerald-500" />
                                                    ) : (
                                                        <Copy className="w-4 h-4" />
                                                    )}
                                                </Button>
                                            </div>
                                            <p className="text-sm text-slate-500 mt-1">
                                                {coupon.description || 'ไม่มีคำอธิบาย'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-rose-500">
                                                {coupon.discount_type === 'percentage'
                                                    ? `${coupon.discount_value}%`
                                                    : `฿${coupon.discount_value}`
                                                }
                                            </div>
                                            <p className="text-xs text-slate-400">ส่วนลด</p>
                                        </div>

                                        <div className="text-center">
                                            <Badge className={`${coupon.target_role === 'diamond' ? 'bg-violet-100 text-violet-600' : 'bg-blue-100 text-blue-600'}`}>
                                                {roleLabels[coupon.target_role] || coupon.target_role}
                                            </Badge>
                                            <p className="text-xs text-slate-400 mt-1">Role ที่ได้</p>
                                        </div>

                                        <div className="text-center">
                                            <div className="text-lg font-semibold text-slate-700">
                                                {coupon.current_uses} / {coupon.max_uses || '∞'}
                                            </div>
                                            <p className="text-xs text-slate-400">ใช้แล้ว</p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => toggleCoupon(coupon.id, coupon.is_active)}
                                                className={`rounded-xl ${coupon.is_active ? 'border-emerald-200 text-emerald-600 hover:bg-emerald-50' : 'border-slate-200'}`}
                                            >
                                                {coupon.is_active ? (
                                                    <><Check className="w-4 h-4 mr-1" /> เปิด</>
                                                ) : (
                                                    <><X className="w-4 h-4 mr-1" /> ปิด</>
                                                )}
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => deleteCoupon(coupon.id)}
                                                className="rounded-xl border-red-200 text-red-600 hover:bg-red-50"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    )
}
