'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    Building2, CreditCard, User, Phone, Clock,
    CheckCircle2, XCircle, AlertCircle, Shield, Edit3
} from 'lucide-react'

const THAI_BANKS = [
    { code: 'kbank', name: 'ธนาคารกสิกรไทย' },
    { code: 'scb', name: 'ธนาคารไทยพาณิชย์' },
    { code: 'ktb', name: 'ธนาคารกรุงไทย' },
    { code: 'bbl', name: 'ธนาคารกรุงเทพ' },
    { code: 'bay', name: 'ธนาคารกรุงศรีอยุธยา' },
    { code: 'tmb', name: 'ธนาคารทหารไทยธนชาต (TTB)' },
    { code: 'gsb', name: 'ธนาคารออมสิน' },
    { code: 'baac', name: 'ธนาคาร ธ.ก.ส.' },
    { code: 'kiatnakin', name: 'ธนาคารเกียรตินาคินภัทร' },
    { code: 'cimb', name: 'ธนาคาร CIMB Thai' },
    { code: 'uob', name: 'ธนาคาร UOB' },
    { code: 'lhbank', name: 'ธนาคารแลนด์ แอนด์ เฮ้าส์' },
]

interface PayoutInfo {
    id: string
    bank_name: string
    account_number: string
    account_name: string
    status: 'pending' | 'approved' | 'rejected'
    is_active: boolean
    admin_note: string | null
    phone_verified: boolean
    verified_phone: string | null
    created_at: string
    reviewed_at: string | null
}

export default function InstructorPayoutPage() {
    const [activeInfo, setActiveInfo] = useState<PayoutInfo | null>(null)
    const [pendingInfo, setPendingInfo] = useState<PayoutInfo | null>(null)
    const [profile, setProfile] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [showForm, setShowForm] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [message, setMessage] = useState({ type: '', text: '' })

    const [formData, setFormData] = useState({
        bank_name: '',
        account_number: '',
        account_name: '',
        phone: ''
    })

    const supabase = createClient()

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // Get profile
            const { data: profileData } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single()
            setProfile(profileData)

            // Get payout info
            const { data: payoutData } = await supabase
                .from('instructor_payout_info')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })

            if (payoutData) {
                const active = payoutData.find(p => p.is_active)
                const pending = payoutData.find(p => p.status === 'pending')
                setActiveInfo(active || null)
                setPendingInfo(pending || null)

                // Pre-fill form with active info or profile
                if (active) {
                    setFormData({
                        bank_name: active.bank_name,
                        account_number: active.account_number,
                        account_name: active.account_name,
                        phone: profileData?.phone || ''
                    })
                } else {
                    setFormData(prev => ({
                        ...prev,
                        account_name: profileData?.full_name || '',
                        phone: profileData?.phone || ''
                    }))
                }
            }
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit() {
        if (!formData.bank_name || !formData.account_number || !formData.account_name) {
            setMessage({ type: 'error', text: 'กรุณากรอกข้อมูลให้ครบ' })
            return
        }

        if (formData.account_number.length < 10) {
            setMessage({ type: 'error', text: 'เลขบัญชีไม่ถูกต้อง' })
            return
        }

        setShowConfirm(true)
    }

    async function confirmSubmit() {
        setSaving(true)
        setMessage({ type: '', text: '' })

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // Update phone in profile
            if (formData.phone) {
                await supabase
                    .from('profiles')
                    .update({ phone: formData.phone })
                    .eq('id', user.id)
            }

            // Check if this is first time (no active account) or change request
            const isFirstTime = !activeInfo

            if (isFirstTime) {
                // First time: Auto-approve immediately
                const { error } = await supabase
                    .from('instructor_payout_info')
                    .insert({
                        user_id: user.id,
                        bank_name: formData.bank_name,
                        account_number: formData.account_number,
                        account_name: formData.account_name,
                        verified_phone: formData.phone,
                        status: 'approved',
                        is_active: true,
                        phone_verified: true,
                        reviewed_at: new Date().toISOString()
                    })

                if (error) throw error
                setMessage({ type: 'success', text: 'บันทึกบัญชีธนาคารสำเร็จ! พร้อมรับรายได้แล้ว' })
            } else {
                // Change request: Requires admin approval
                const { error } = await supabase
                    .from('instructor_payout_info')
                    .insert({
                        user_id: user.id,
                        bank_name: formData.bank_name,
                        account_number: formData.account_number,
                        account_name: formData.account_name,
                        verified_phone: formData.phone,
                        status: 'pending',
                        is_active: false
                    })

                if (error) throw error
                setMessage({ type: 'success', text: 'ส่งคำขอเปลี่ยนบัญชีสำเร็จ! รอการอนุมัติจากแอดมิน' })
            }

            setShowForm(false)
            setShowConfirm(false)
            fetchData()
        } catch (error: any) {
            console.error('Error saving:', error)
            setMessage({ type: 'error', text: error.message || 'เกิดข้อผิดพลาด' })
        } finally {
            setSaving(false)
        }
    }

    const statusConfig = {
        pending: { icon: Clock, color: 'bg-amber-100 text-amber-700', label: 'รอการอนุมัติ' },
        approved: { icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-700', label: 'อนุมัติแล้ว' },
        rejected: { icon: XCircle, color: 'bg-red-100 text-red-700', label: 'ไม่อนุมัติ' }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            {/* Header */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 p-8 text-white">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOGM5Ljk0MSAwIDE4LTguMDU5IDE4LTE4cy04LjA1OS0xOC0xOC0xOHptMCAzMmMtNy43MzIgMC0xNC02LjI2OC0xNC0xNHM2LjI2OC0xNCAxNC0xNCAxNCA2LjI2OCAxNCAxNC02LjI2OCAxNC0xNCAxNHoiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjA1Ii8+PC9nPjwvc3ZnPg==')] opacity-30" />
                <div className="relative">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <CreditCard className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">บัญชีรับเงิน</h1>
                            <p className="text-white/80">ตั้งค่าบัญชีสำหรับรับรายได้จากคอร์ส</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Security Notice - Only show when user already has an active account */}
            {activeInfo && (
                <Card className="border-blue-200 bg-blue-50 rounded-2xl">
                    <CardContent className="p-4 flex items-start gap-3">
                        <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-blue-800">
                            <p className="font-medium mb-1">การยืนยันตัวตน</p>
                            <p className="text-blue-600">
                                เพื่อความปลอดภัย ทุกครั้งที่มีการเปลี่ยนแปลงบัญชีธนาคาร
                                แอดมินจะโทรหาคุณเพื่อยืนยันตัวตนก่อนอนุมัติ
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Message */}
            {message.text && (
                <div className={`p-4 rounded-xl flex items-center gap-2 ${message.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                    {message.type === 'success' ? (
                        <CheckCircle2 className="w-5 h-5" />
                    ) : (
                        <AlertCircle className="w-5 h-5" />
                    )}
                    {message.text}
                </div>
            )}

            {/* Current Active Account */}
            {activeInfo && (
                <Card className="glass-card border-0 rounded-2xl">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                บัญชีปัจจุบัน
                            </CardTitle>
                            <Badge className="bg-emerald-100 text-emerald-700">ใช้งานอยู่</Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-4">
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50">
                                <Building2 className="w-5 h-5 text-slate-500" />
                                <div>
                                    <p className="text-xs text-slate-500">ธนาคาร</p>
                                    <p className="font-medium text-slate-800">
                                        {THAI_BANKS.find(b => b.code === activeInfo.bank_name)?.name || activeInfo.bank_name}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50">
                                <CreditCard className="w-5 h-5 text-slate-500" />
                                <div>
                                    <p className="text-xs text-slate-500">เลขบัญชี</p>
                                    <p className="font-medium text-slate-800 font-mono">
                                        {activeInfo.account_number.replace(/(\d{3})(\d{1})(\d{5})(\d{1})/, '$1-$2-$3-$4')}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50">
                                <User className="w-5 h-5 text-slate-500" />
                                <div>
                                    <p className="text-xs text-slate-500">ชื่อบัญชี</p>
                                    <p className="font-medium text-slate-800">{activeInfo.account_name}</p>
                                </div>
                            </div>
                        </div>

                        {!pendingInfo && !showForm && (
                            <Button
                                onClick={() => setShowForm(true)}
                                variant="outline"
                                className="w-full rounded-xl gap-2"
                            >
                                <Edit3 className="w-4 h-4" />
                                เปลี่ยนบัญชี
                            </Button>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Pending Request */}
            {pendingInfo && (
                <Card className="border-amber-200 bg-amber-50 rounded-2xl">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2 text-amber-800">
                                <Clock className="w-5 h-5 text-amber-600" />
                                รอการอนุมัติ
                            </CardTitle>
                            <Badge className="bg-amber-100 text-amber-700">Pending</Badge>
                        </div>
                        <CardDescription className="text-amber-600">
                            คำขอเปลี่ยนบัญชีของคุณกำลังรอแอดมินตรวจสอบ
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="p-4 rounded-xl bg-white/80 space-y-2">
                            <p className="text-sm">
                                <span className="text-slate-500">ธนาคาร:</span>{' '}
                                <span className="font-medium">
                                    {THAI_BANKS.find(b => b.code === pendingInfo.bank_name)?.name || pendingInfo.bank_name}
                                </span>
                            </p>
                            <p className="text-sm">
                                <span className="text-slate-500">เลขบัญชี:</span>{' '}
                                <span className="font-medium font-mono">{pendingInfo.account_number}</span>
                            </p>
                            <p className="text-sm">
                                <span className="text-slate-500">ชื่อบัญชี:</span>{' '}
                                <span className="font-medium">{pendingInfo.account_name}</span>
                            </p>
                        </div>
                        <p className="text-xs text-amber-600 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            แอดมินจะโทรหาคุณเพื่อยืนยันก่อนอนุมัติ
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* Rejected Notice */}
            {!activeInfo && !pendingInfo && (
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-8 text-center">
                        <CreditCard className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                        <p className="font-medium text-slate-600 mb-1">ยังไม่มีบัญชีรับเงิน</p>
                        <p className="text-sm text-slate-400 mb-4">เพิ่มบัญชีธนาคารเพื่อรับรายได้จากคอร์สของคุณ</p>
                        {!showForm && (
                            <Button
                                onClick={() => setShowForm(true)}
                                className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl"
                            >
                                เพิ่มบัญชีธนาคาร
                            </Button>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Add/Edit Form */}
            {showForm && !pendingInfo && (
                <Card className="glass-card border-0 rounded-2xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-emerald-500" />
                            {activeInfo ? 'เปลี่ยนบัญชีธนาคาร' : 'เพิ่มบัญชีธนาคาร'}
                        </CardTitle>
                        <CardDescription>
                            กรอกข้อมูลบัญชีที่ต้องการใช้รับเงิน
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>ธนาคาร *</Label>
                            <Select
                                value={formData.bank_name}
                                onValueChange={(v) => setFormData({ ...formData, bank_name: v })}
                            >
                                <SelectTrigger className="rounded-xl">
                                    <SelectValue placeholder="เลือกธนาคาร" />
                                </SelectTrigger>
                                <SelectContent>
                                    {THAI_BANKS.map(bank => (
                                        <SelectItem key={bank.code} value={bank.code}>
                                            {bank.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>เลขบัญชี *</Label>
                            <Input
                                value={formData.account_number}
                                onChange={(e) => setFormData({ ...formData, account_number: e.target.value.replace(/\D/g, '') })}
                                placeholder="เลขบัญชี 10 หลัก"
                                maxLength={15}
                                className="rounded-xl font-mono"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>ชื่อบัญชี *</Label>
                            <Input
                                value={formData.account_name}
                                onChange={(e) => setFormData({ ...formData, account_name: e.target.value })}
                                placeholder="ชื่อ-นามสกุล ตามบัญชีธนาคาร"
                                className="rounded-xl"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>เบอร์โทรสำหรับติดต่อ *</Label>
                            <Input
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                                placeholder="0812345678"
                                maxLength={10}
                                className="rounded-xl"
                            />
                            <p className="text-xs text-slate-500">
                                {activeInfo
                                    ? 'แอดมินจะโทรหาเบอร์นี้เพื่อยืนยันตัวตนก่อนอนุมัติ'
                                    : 'เบอร์โทรสำหรับติดต่อกรณีมีปัญหา'
                                }
                            </p>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <Button
                                variant="outline"
                                onClick={() => setShowForm(false)}
                                className="flex-1 rounded-xl"
                            >
                                ยกเลิก
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={saving}
                                className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl"
                            >
                                {saving ? 'กำลังบันทึก...' : (activeInfo ? 'ส่งคำขอเปลี่ยน' : 'บันทึกบัญชี')}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Confirmation Dialog */}
            <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
                <AlertDialogContent className="rounded-2xl">
                    <AlertDialogHeader>
                        <AlertDialogTitle>ยืนยันข้อมูลบัญชี</AlertDialogTitle>
                        <AlertDialogDescription asChild>
                            <div className="space-y-3">
                                <p>กรุณาตรวจสอบข้อมูลให้ถูกต้อง:</p>
                                <div className="p-4 rounded-xl bg-slate-50 space-y-2 text-left">
                                    <p className="text-sm">
                                        <span className="text-slate-500">ธนาคาร:</span>{' '}
                                        <span className="font-medium text-slate-800">
                                            {THAI_BANKS.find(b => b.code === formData.bank_name)?.name}
                                        </span>
                                    </p>
                                    <p className="text-sm">
                                        <span className="text-slate-500">เลขบัญชี:</span>{' '}
                                        <span className="font-medium text-slate-800 font-mono">{formData.account_number}</span>
                                    </p>
                                    <p className="text-sm">
                                        <span className="text-slate-500">ชื่อบัญชี:</span>{' '}
                                        <span className="font-medium text-slate-800">{formData.account_name}</span>
                                    </p>
                                    <p className="text-sm">
                                        <span className="text-slate-500">เบอร์โทร:</span>{' '}
                                        <span className="font-medium text-slate-800">{formData.phone}</span>
                                    </p>
                                </div>
                                {activeInfo ? (
                                    <p className="text-amber-600 text-sm">
                                        หลังจากส่งคำขอ แอดมินจะโทรหาคุณเพื่อยืนยันตัวตนก่อนอนุมัติ
                                    </p>
                                ) : (
                                    <p className="text-emerald-600 text-sm">
                                        บัญชีจะถูกบันทึกและพร้อมใช้งานทันที
                                    </p>
                                )}
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-xl">แก้ไข</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmSubmit}
                            disabled={saving}
                            className="bg-emerald-500 hover:bg-emerald-600 rounded-xl"
                        >
                            {saving ? 'กำลังบันทึก...' : (activeInfo ? 'ยืนยันส่งคำขอ' : 'ยืนยันบันทึก')}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
