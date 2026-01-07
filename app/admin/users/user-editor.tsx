'use client'

import { useState } from 'react'
import { updateUserProfile } from './actions'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogClose
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Pencil, Loader2, Calendar, Crown, Sparkles, User, Shield } from 'lucide-react'

interface UserEditorProps {
    user: {
        id: string
        email: string
        role: string
        full_name: string | null
        membership_expires_at: string | null
    }
}

const roleConfig: Record<string, { label: string; color: string; icon: any }> = {
    guest: { label: 'Guest', color: 'bg-slate-100 text-slate-700', icon: User },
    member: { label: 'Member', color: 'bg-amber-100 text-amber-700', icon: Sparkles },
    diamond: { label: 'Diamond', color: 'bg-cyan-100 text-cyan-700', icon: Crown },
    admin: { label: 'Admin', color: 'bg-rose-100 text-rose-700', icon: Shield },
}

export default function UserEditor({ user }: UserEditorProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [role, setRole] = useState(user.role)
    const [expiresAt, setExpiresAt] = useState(
        user.membership_expires_at
            ? new Date(user.membership_expires_at).toISOString().slice(0, 16)
            : ''
    )
    const [noExpiration, setNoExpiration] = useState(!user.membership_expires_at)

    const handleSave = async () => {
        setIsLoading(true)
        try {
            const result = await updateUserProfile(user.id, {
                role,
                membership_expires_at: noExpiration ? null : (expiresAt ? new Date(expiresAt).toISOString() : null)
            })

            if (result.error) {
                alert(result.error)
            } else {
                setIsOpen(false)
            }
        } catch (error) {
            alert('เกิดข้อผิดพลาด')
        }
        setIsLoading(false)
    }

    const handleQuickExpire = (days: number) => {
        const date = new Date()
        date.setDate(date.getDate() + days)
        setExpiresAt(date.toISOString().slice(0, 16))
        setNoExpiration(false)
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    <Pencil className="w-3 h-3" />
                    แก้ไข
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Pencil className="w-5 h-5 text-rose-500" />
                        แก้ไขผู้ใช้
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* User Info */}
                    <div className="p-4 bg-slate-50 rounded-xl">
                        <p className="font-medium text-slate-800">{user.full_name || 'ไม่ระบุชื่อ'}</p>
                        <p className="text-sm text-slate-500">{user.email}</p>
                    </div>

                    {/* Role Selection */}
                    <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                            <Crown className="w-4 h-4 text-amber-500" />
                            แพ็กเกจ / สถานะ
                        </Label>
                        <Select value={role} onValueChange={setRole}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="เลือกแพ็กเกจ" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="guest">
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-slate-500" />
                                        Guest (ทดลองใช้)
                                    </div>
                                </SelectItem>
                                <SelectItem value="member">
                                    <div className="flex items-center gap-2">
                                        <Sparkles className="w-4 h-4 text-amber-500" />
                                        Member
                                    </div>
                                </SelectItem>
                                <SelectItem value="diamond">
                                    <div className="flex items-center gap-2">
                                        <Crown className="w-4 h-4 text-cyan-500" />
                                        Diamond
                                    </div>
                                </SelectItem>
                                <SelectItem value="admin">
                                    <div className="flex items-center gap-2">
                                        <Shield className="w-4 h-4 text-rose-500" />
                                        Admin
                                    </div>
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Expiration Date */}
                    <div className="space-y-3">
                        <Label className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-500" />
                            วันหมดอายุสมาชิก
                        </Label>

                        {/* Quick buttons */}
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => handleQuickExpire(30)}
                                className="text-xs"
                            >
                                +30 วัน
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => handleQuickExpire(90)}
                                className="text-xs"
                            >
                                +90 วัน
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => handleQuickExpire(365)}
                                className="text-xs"
                            >
                                +1 ปี
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setNoExpiration(true)
                                    setExpiresAt('')
                                }}
                                className="text-xs"
                            >
                                ไม่มีวันหมดอายุ
                            </Button>
                        </div>

                        {/* Date Input */}
                        <div className="flex items-center gap-3">
                            <Input
                                type="datetime-local"
                                value={expiresAt}
                                onChange={(e) => {
                                    setExpiresAt(e.target.value)
                                    setNoExpiration(false)
                                }}
                                disabled={noExpiration}
                                className="flex-1"
                            />
                        </div>

                        {noExpiration && (
                            <p className="text-sm text-emerald-600 flex items-center gap-1">
                                <Sparkles className="w-3 h-3" />
                                ตลอดชีพ / ไม่มีวันหมดอายุ
                            </p>
                        )}
                        {!noExpiration && expiresAt && (
                            <p className="text-sm text-slate-500">
                                หมดอายุ: {new Date(expiresAt).toLocaleString('th-TH', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        )}
                    </div>
                </div>

                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button variant="outline" disabled={isLoading}>
                            ยกเลิก
                        </Button>
                    </DialogClose>
                    <Button
                        onClick={handleSave}
                        disabled={isLoading}
                        className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                กำลังบันทึก...
                            </>
                        ) : (
                            'บันทึก'
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
