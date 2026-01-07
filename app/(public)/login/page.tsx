
'use client'

import { login, signup } from './actions'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { ArrowLeft, Mail, Lock, Sparkles, Chrome } from 'lucide-react'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [mode, setMode] = useState<'login' | 'signup'>('login')

    const handleGoogleLogin = async () => {
        try {
            const supabase = createClient()
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/api/auth/callback`,
                },
            })
            if (error) {
                setMessage(error.message)
            }
        } catch (err) {
            setMessage("An unexpected error occurred. Check console.")
        }
    }

    const handleSubmit = async (formData: FormData) => {
        setIsLoading(true)
        setMessage('')

        try {
            const action = mode === 'login' ? login : signup
            const result = await action(formData)

            if (result && 'error' in result) {
                setMessage(result.error || 'เกิดข้อผิดพลาด')
            } else if (result && 'success' in result && result.success) {
                if (result.message) {
                    setMessage(result.message)
                } else {
                    setMessage('สำเร็จ!')
                }
                if (mode === 'signup' && result.requiresConfirmation) {
                    setTimeout(() => {
                        setMode('login')
                    }, 3000)
                }
            } else if (mode === 'signup') {
                setMessage('กรุณาตรวจสอบอีเมลเพื่อยืนยันตัวตน!')
            }
        } catch (e) {
            setMessage('Something went wrong')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-pink-50 flex items-center justify-center p-4 overflow-hidden">
            {/* Animated Background Blobs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="blob blob-1" />
                <div className="blob blob-2" />
            </div>

            {/* Back Button */}
            <Link
                href="/"
                className="absolute top-6 left-6 flex items-center gap-2 text-slate-500 hover:text-rose-600 transition-colors z-10"
            >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-sm font-medium">กลับหน้าหลัก</span>
            </Link>

            <div className="relative w-full max-w-md">
                {/* Decorative elements */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-rose-400 to-pink-400 rounded-full blur-3xl opacity-30 animate-float" />
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-gradient-to-br from-purple-400 to-indigo-400 rounded-full blur-3xl opacity-30 animate-float-delayed" />

                <Card className="glass-card border-0 rounded-3xl shadow-2xl shadow-rose-500/10 overflow-hidden">
                    <CardHeader className="space-y-4 text-center pb-2 pt-8">
                        {/* Logo */}
                        <Link href="/" className="inline-flex items-center gap-2 mx-auto group">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-rose-500 to-pink-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                                <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-lg">
                                    <Sparkles className="w-5 h-5 text-white" />
                                </div>
                            </div>
                            <span className="font-black text-2xl tracking-tight bg-gradient-to-r from-rose-500 via-pink-500 to-red-500 bg-clip-text text-transparent">
                                UPIN LAB
                            </span>
                        </Link>

                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-rose-100 to-pink-100 border border-rose-200 mx-auto">
                            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                            <span className="text-xs font-medium text-rose-700">
                                {mode === 'login' ? 'ยินดีต้อนรับกลับ' : 'เริ่มต้นการเรียนรู้'}
                            </span>
                        </div>

                        <CardTitle className="text-2xl font-bold text-slate-800">
                            {mode === 'login' ? 'เข้าสู่ระบบ' : 'สร้างบัญชีใหม่'}
                        </CardTitle>
                        <CardDescription className="text-slate-500">
                            {mode === 'login'
                                ? 'เข้าสู่ระบบเพื่อเรียนรู้ต่อ'
                                : 'สมัครสมาชิกเพื่อเริ่มเรียนรู้กับ UPIN LAB'}
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-5 px-8 pb-8">
                        {/* Google Login Button */}
                        <Button
                            variant="outline"
                            type="button"
                            className="w-full rounded-xl py-6 border-2 border-slate-200 hover:border-rose-300 hover:bg-rose-50 group"
                            onClick={handleGoogleLogin}
                            disabled={isLoading}
                        >
                            <Chrome className="w-5 h-5 mr-3 text-slate-600 group-hover:text-rose-600" />
                            <span className="text-slate-700 group-hover:text-rose-700">
                                ดำเนินการต่อด้วย Google
                            </span>
                        </Button>

                        {/* Divider */}
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-slate-200" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white px-4 text-slate-400 font-medium">
                                    หรือใช้อีเมล
                                </span>
                            </div>
                        </div>

                        {/* Email Form */}
                        <form action={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-slate-700 font-medium">อีเมล</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="example@email.com"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="pl-11 py-6 rounded-xl border-slate-200 focus:border-rose-400 focus:ring-rose-400"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-slate-700 font-medium">รหัสผ่าน</Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                    <Input
                                        id="password"
                                        name="password"
                                        type="password"
                                        placeholder="••••••••"
                                        required
                                        minLength={6}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="pl-11 py-6 rounded-xl border-slate-200 focus:border-rose-400 focus:ring-rose-400"
                                    />
                                </div>
                            </div>

                            {/* Message */}
                            {message && (
                                <div className={`text-sm text-center p-4 rounded-xl ${
                                    message.includes('สมัครสำเร็จ') || message.includes('กรุณาตรวจสอบ') || message.includes('✅')
                                        ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                                        : 'text-red-700 bg-red-50 border border-red-200'
                                }`}>
                                    {message}
                                </div>
                            )}

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white rounded-xl py-6 text-base shadow-lg shadow-rose-500/25 shimmer"
                                disabled={isLoading}
                            >
                                {isLoading
                                    ? (mode === 'login' ? 'กำลังเข้าสู่ระบบ...' : 'กำลังลงทะเบียน...')
                                    : (mode === 'login' ? 'เข้าสู่ระบบ' : 'ลงทะเบียน')}
                            </Button>
                        </form>

                        {/* Toggle Mode */}
                        <div className="text-center text-sm text-slate-500 pt-2">
                            {mode === 'login' ? 'ยังไม่มีบัญชี? ' : 'มีบัญชีอยู่แล้ว? '}
                            <button
                                type="button"
                                onClick={() => {
                                    setMode(mode === 'login' ? 'signup' : 'login')
                                    setMessage('')
                                }}
                                className="font-semibold text-rose-600 hover:text-rose-700 underline underline-offset-4"
                            >
                                {mode === 'login' ? 'สมัครสมาชิก' : 'ลงชื่อเข้าใช้'}
                            </button>
                        </div>
                    </CardContent>
                </Card>

                {/* Bottom text */}
                <p className="text-center text-xs text-slate-400 mt-6">
                    การเข้าสู่ระบบหมายความว่าคุณยอมรับ{' '}
                    <Link href="/terms" className="underline hover:text-rose-500">เงื่อนไขการใช้งาน</Link>
                    {' '}และ{' '}
                    <Link href="/privacy" className="underline hover:text-rose-500">นโยบายความเป็นส่วนตัว</Link>
                </p>
            </div>
        </div>
    )
}
