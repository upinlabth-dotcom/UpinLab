'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Info, AlertTriangle, CheckCircle, Gift, X, ChevronLeft, ChevronRight, Bell } from 'lucide-react'

interface Announcement {
    id: string
    title: string
    content: string
    type: 'info' | 'warning' | 'success' | 'promo'
    priority: number
    created_at: string
}

interface AnnouncementModalProps {
    userRole: string
}

export default function AnnouncementModal({ userRole }: AnnouncementModalProps) {
    const [announcements, setAnnouncements] = useState<Announcement[]>([])
    const [currentIndex, setCurrentIndex] = useState(0)
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(true)

    const typeConfig = {
        info: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-100', border: 'border-blue-200', gradient: 'from-blue-500 to-cyan-500' },
        warning: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-100', border: 'border-amber-200', gradient: 'from-amber-500 to-orange-500' },
        success: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100', border: 'border-emerald-200', gradient: 'from-emerald-500 to-teal-500' },
        promo: { icon: Gift, color: 'text-purple-600', bg: 'bg-purple-100', border: 'border-purple-200', gradient: 'from-purple-500 to-pink-500' },
    }

    useEffect(() => {
        const fetchAnnouncements = async () => {
            const supabase = createClient()
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                setLoading(false)
                return
            }

            // Get dismissals
            const { data: dismissals } = await supabase
                .from('announcement_dismissals')
                .select('announcement_id')
                .eq('user_id', user.id)

            const dismissedIds = dismissals?.map(d => d.announcement_id) || []

            // Get active announcements for the user's role
            const now = new Date().toISOString()
            const { data } = await supabase
                .from('announcements')
                .select('id, title, content, type, priority, created_at')
                .eq('is_active', true)
                .eq('show_on_login', true)
                .contains('target_roles', [userRole])
                .or(`expires_at.is.null,expires_at.gt.${now}`)
                .lte('starts_at', now)
                .order('priority', { ascending: false })
                .order('created_at', { ascending: false })

            if (data && data.length > 0) {
                // Filter out dismissed announcements
                const unreadAnnouncements = data.filter(a => !dismissedIds.includes(a.id))
                if (unreadAnnouncements.length > 0) {
                    setAnnouncements(unreadAnnouncements)
                    setOpen(true)
                }
            }

            setLoading(false)
        }

        // Delay a bit to not interrupt the initial page load
        const timer = setTimeout(fetchAnnouncements, 1000)
        return () => clearTimeout(timer)
    }, [userRole])

    const dismissCurrent = async () => {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (user && announcements[currentIndex]) {
            await supabase.from('announcement_dismissals').insert({
                announcement_id: announcements[currentIndex].id,
                user_id: user.id,
            })
        }

        if (currentIndex < announcements.length - 1) {
            setCurrentIndex(currentIndex + 1)
        } else {
            setOpen(false)
        }
    }

    const dismissAll = async () => {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (user) {
            const dismissals = announcements.map(a => ({
                announcement_id: a.id,
                user_id: user.id,
            }))
            await supabase.from('announcement_dismissals').upsert(dismissals, {
                onConflict: 'announcement_id,user_id',
            })
        }

        setOpen(false)
    }

    if (loading || announcements.length === 0) {
        return null
    }

    const currentAnnouncement = announcements[currentIndex]
    const config = typeConfig[currentAnnouncement.type] || typeConfig.info
    const IconComponent = config.icon

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden rounded-2xl border-0 shadow-2xl">
                {/* Header with gradient */}
                <div className={`bg-gradient-to-r ${config.gradient} p-6 text-white`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                                <Bell className="w-5 h-5" />
                            </div>
                            <span className="text-sm font-medium opacity-90">ประกาศ</span>
                        </div>
                        {announcements.length > 1 && (
                            <span className="text-sm opacity-75">
                                {currentIndex + 1} / {announcements.length}
                            </span>
                        )}
                    </div>
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-white flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                                <IconComponent className="w-5 h-5" />
                            </div>
                            {currentAnnouncement.title}
                        </DialogTitle>
                    </DialogHeader>
                </div>

                {/* Content */}
                <div className="p-6">
                    <ScrollArea className="max-h-[200px]">
                        <p className="text-slate-600 whitespace-pre-wrap leading-relaxed">
                            {currentAnnouncement.content}
                        </p>
                    </ScrollArea>

                    <div className="text-xs text-slate-400 mt-4">
                        {new Date(currentAnnouncement.created_at).toLocaleDateString('th-TH', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                        })}
                    </div>
                </div>

                {/* Actions */}
                <div className="p-4 bg-slate-50 border-t border-slate-100">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            {announcements.length > 1 && (
                                <>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                                        disabled={currentIndex === 0}
                                        className="rounded-xl"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentIndex(Math.min(announcements.length - 1, currentIndex + 1))}
                                        disabled={currentIndex === announcements.length - 1}
                                        className="rounded-xl"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </Button>
                                </>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            {announcements.length > 1 && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={dismissAll}
                                    className="text-slate-500 hover:text-slate-700 rounded-xl"
                                >
                                    ปิดทั้งหมด
                                </Button>
                            )}
                            <Button
                                size="sm"
                                onClick={dismissCurrent}
                                className={`bg-gradient-to-r ${config.gradient} hover:opacity-90 text-white rounded-xl`}
                            >
                                {currentIndex < announcements.length - 1 ? 'ถัดไป' : 'รับทราบ'}
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
