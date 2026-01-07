'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    UserPlus, Copy, CheckCircle2, Gift, Star, Users,
    Sparkles, MessageCircle, Link as LinkIcon,
    Facebook, Twitter
} from 'lucide-react'

export default function ReferralPage() {
    const [profile, setProfile] = useState<any>(null)
    const [referralStats, setReferralStats] = useState({ total: 0, pending: 0, rewarded: 0 })
    const [copied, setCopied] = useState(false)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // Get profile with referral code
            const { data: profileData } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single()

            if (profileData) {
                // Generate referral code if not exists
                if (!profileData.referral_code) {
                    const code = generateReferralCode(profileData.full_name || user.email || '')
                    await supabase
                        .from('profiles')
                        .update({ referral_code: code })
                        .eq('id', user.id)
                    profileData.referral_code = code
                }
                setProfile(profileData)
            }

            // Get referral stats
            const { data: referrals } = await supabase
                .from('referrals')
                .select('*')
                .eq('referrer_id', user.id)

            if (referrals) {
                setReferralStats({
                    total: referrals.length,
                    pending: referrals.filter(r => r.status === 'pending' || r.status === 'registered').length,
                    rewarded: referrals.filter(r => r.status === 'rewarded').length
                })
            }
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    function generateReferralCode(name: string): string {
        const prefix = name.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X')
        const random = Math.random().toString(36).substring(2, 6).toUpperCase()
        return `${prefix}${random}`
    }

    const referralLink = typeof window !== 'undefined'
        ? `${window.location.origin}/login?ref=${profile?.referral_code || ''}`
        : ''

    async function copyToClipboard() {
        try {
            await navigator.clipboard.writeText(referralLink)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy:', err)
        }
    }

    function shareToSocial(platform: string) {
        const text = `มาเรียนรู้ AI และ Automation กับ UPIN LAB กันเถอะ! ใช้รหัสแนะนำ ${profile?.referral_code} รับแต้มสะสมฟรี!`
        const url = referralLink

        let shareUrl = ''
        switch (platform) {
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`
                break
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`
                break
            case 'line':
                shareUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
                break
        }

        if (shareUrl) {
            window.open(shareUrl, '_blank', 'width=600,height=400')
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 animate-pulse" />
            </div>
        )
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Header */}
            <div className="animate-slide-down">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-lg">
                        <UserPlus className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-slate-800">ชวนเพื่อน</h1>
                </div>
                <p className="text-slate-500 text-sm">ชวนเพื่อนมาเรียนรู้ด้วยกัน ได้แต้มทั้งคู่</p>
            </div>

            {/* Referral Code Section */}
            <div className="animate-slide-up delay-100">
                <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-r from-rose-500 via-pink-500 to-red-500">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOGM5Ljk0MSAwIDE4LTguMDU5IDE4LTE4cy04LjA1OS0xOC0xOC0xOHptMCAzMmMtNy43MzIgMC0xNC02LjI2OC0xNC0xNHM2LjI2OC0xNCAxNC0xNCAxNCA2LjI2OCAxNCAxNC02LjI2OCAxNC0xNCAxNHoiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjA1Ii8+PC9nPjwvc3ZnPg==')] opacity-30" />
                    <div className="relative text-center">
                        <p className="text-white/80 text-sm mb-2">รหัสแนะนำของคุณ</p>
                        <p className="text-4xl md:text-5xl font-bold text-white tracking-wider mb-4">
                            {profile?.referral_code || '---'}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
                            <Input
                                value={referralLink}
                                readOnly
                                className="flex-1 bg-white/20 border-white/30 text-white placeholder:text-white/50 rounded-xl text-center sm:text-left"
                            />
                            <Button
                                onClick={copyToClipboard}
                                className={`rounded-xl px-6 ${copied ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-white text-rose-600 hover:bg-white/90'} shadow-lg`}
                            >
                                {copied ? (
                                    <>
                                        <CheckCircle2 className="w-4 h-4 mr-2" />
                                        คัดลอกแล้ว!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="w-4 h-4 mr-2" />
                                        คัดลอกลิงก์
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Rewards Info */}
            <div className="grid grid-cols-3 gap-3 animate-slide-up delay-200">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 text-center">
                    <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mb-3 shadow-lg shadow-emerald-500/25">
                        <Gift className="w-5 h-5 text-white" />
                    </div>
                    <p className="text-xs text-slate-500 mb-1">เพื่อนสมัคร</p>
                    <div className="flex items-center justify-center gap-1">
                        <span className="text-xl font-bold text-emerald-600">+100</span>
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    </div>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 text-center">
                    <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center mb-3 shadow-lg shadow-violet-500/25">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <p className="text-xs text-slate-500 mb-1">เพื่อนซื้อแพ็กเกจ</p>
                    <div className="flex items-center justify-center gap-1">
                        <span className="text-xl font-bold text-violet-600">+500</span>
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    </div>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-100 text-center">
                    <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center mb-3 shadow-lg shadow-amber-500/25">
                        <Star className="w-5 h-5 text-white" />
                    </div>
                    <p className="text-xs text-slate-500 mb-1">เพื่อนได้รับ</p>
                    <div className="flex items-center justify-center gap-1">
                        <span className="text-xl font-bold text-amber-600">+50</span>
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    </div>
                </div>
            </div>

            {/* Share Buttons */}
            <div className="animate-slide-up delay-300">
                <div className="rounded-2xl bg-white border border-slate-100 p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center">
                            <LinkIcon className="w-3 h-3 text-white" />
                        </div>
                        <h2 className="font-semibold text-slate-800">แชร์ผ่าน</h2>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        <Button
                            onClick={() => shareToSocial('facebook')}
                            className="bg-[#1877F2] hover:bg-[#1877F2]/90 text-white rounded-xl h-12"
                        >
                            <Facebook className="w-5 h-5 mr-2" />
                            Facebook
                        </Button>
                        <Button
                            onClick={() => shareToSocial('line')}
                            className="bg-[#00B900] hover:bg-[#00B900]/90 text-white rounded-xl h-12"
                        >
                            <MessageCircle className="w-5 h-5 mr-2" />
                            LINE
                        </Button>
                        <Button
                            onClick={() => shareToSocial('twitter')}
                            className="bg-[#1DA1F2] hover:bg-[#1DA1F2]/90 text-white rounded-xl h-12"
                        >
                            <Twitter className="w-5 h-5 mr-2" />
                            Twitter
                        </Button>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="animate-slide-up delay-400">
                <div className="rounded-2xl bg-white border border-slate-100 p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center">
                            <Users className="w-3 h-3 text-white" />
                        </div>
                        <h2 className="font-semibold text-slate-800">สถิติการแนะนำ</h2>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        <div className="text-center p-4 rounded-xl bg-slate-50">
                            <p className="text-2xl font-bold text-slate-800">{referralStats.total}</p>
                            <p className="text-xs text-slate-500">แนะนำทั้งหมด</p>
                        </div>
                        <div className="text-center p-4 rounded-xl bg-amber-50">
                            <p className="text-2xl font-bold text-amber-600">{referralStats.pending}</p>
                            <p className="text-xs text-slate-500">รอรับแต้ม</p>
                        </div>
                        <div className="text-center p-4 rounded-xl bg-emerald-50">
                            <p className="text-2xl font-bold text-emerald-600">{referralStats.rewarded}</p>
                            <p className="text-xs text-slate-500">รับแต้มแล้ว</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* How it works */}
            <div className="animate-slide-up delay-500">
                <div className="rounded-2xl bg-gradient-to-br from-rose-50 via-pink-50 to-violet-50 border border-rose-100 p-5">
                    <div className="flex items-center gap-2 mb-5">
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center">
                            <Sparkles className="w-3 h-3 text-white" />
                        </div>
                        <h2 className="font-semibold text-slate-800">วิธีการทำงาน</h2>
                    </div>
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="text-center">
                            <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center mb-3 shadow-lg shadow-rose-500/25">
                                <span className="text-xl font-bold text-white">1</span>
                            </div>
                            <h3 className="font-semibold text-slate-800 mb-1">แชร์ลิงก์</h3>
                            <p className="text-sm text-slate-500">ส่งลิงก์หรือรหัสแนะนำให้เพื่อน</p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center mb-3 shadow-lg shadow-rose-500/25">
                                <span className="text-xl font-bold text-white">2</span>
                            </div>
                            <h3 className="font-semibold text-slate-800 mb-1">เพื่อนสมัคร</h3>
                            <p className="text-sm text-slate-500">เพื่อนสมัครผ่านลิงก์ของคุณ</p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center mb-3 shadow-lg shadow-rose-500/25">
                                <span className="text-xl font-bold text-white">3</span>
                            </div>
                            <h3 className="font-semibold text-slate-800 mb-1">รับแต้มฟรี!</h3>
                            <p className="text-sm text-slate-500">ได้รับแต้มทันทีเมื่อเพื่อนสมัคร</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
