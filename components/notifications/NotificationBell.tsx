'use client'

import { useState, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Bell, Gift, Coins, Check, ChevronRight, Megaphone, Users, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { th } from 'date-fns/locale'
import Link from 'next/link'

interface Notification {
    id: string
    type: string
    title: string
    message: string
    data: Record<string, any>
    is_read: boolean
    created_at: string
}

interface NotificationBellProps {
    userId: string
    initialNotifications?: Notification[]
    initialUnreadCount?: number
}

const notificationIcons: Record<string, { icon: React.ElementType; color: string }> = {
    reward: { icon: Gift, color: 'from-rose-500 to-pink-500' },
    coins: { icon: Coins, color: 'from-amber-500 to-orange-500' },
    announcement: { icon: Megaphone, color: 'from-violet-500 to-purple-500' },
    referral: { icon: Users, color: 'from-cyan-500 to-blue-500' },
    system: { icon: Star, color: 'from-emerald-500 to-teal-500' },
}

export function NotificationBell({ userId, initialNotifications = [], initialUnreadCount = 0 }: NotificationBellProps) {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [notifications, setNotifications] = useState<Notification[]>(initialNotifications)
    const [unreadCount, setUnreadCount] = useState(initialUnreadCount)
    const [isOpen, setIsOpen] = useState(false)

    // Fetch notifications when dropdown opens
    useEffect(() => {
        if (isOpen) {
            fetchNotifications()
        }
    }, [isOpen])

    // Poll for new notifications every 30 seconds
    useEffect(() => {
        const interval = setInterval(fetchUnreadCount, 30000)
        return () => clearInterval(interval)
    }, [])

    const fetchNotifications = async () => {
        try {
            const res = await fetch('/api/notifications?limit=10')
            if (res.ok) {
                const data = await res.json()
                setNotifications(data.notifications || [])
                setUnreadCount(data.unreadCount || 0)
            }
        } catch (error) {
            console.error('Error fetching notifications:', error)
        }
    }

    const fetchUnreadCount = async () => {
        try {
            const res = await fetch('/api/notifications/unread-count')
            if (res.ok) {
                const data = await res.json()
                setUnreadCount(data.count || 0)
            }
        } catch (error) {
            console.error('Error fetching unread count:', error)
        }
    }

    const markAsRead = async (notificationId: string) => {
        try {
            await fetch(`/api/notifications/${notificationId}/read`, {
                method: 'POST',
            })
            setNotifications(prev =>
                prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
            )
            setUnreadCount(prev => Math.max(0, prev - 1))
        } catch (error) {
            console.error('Error marking notification as read:', error)
        }
    }

    const markAllAsRead = async () => {
        try {
            await fetch('/api/notifications/mark-all-read', {
                method: 'POST',
            })
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
            setUnreadCount(0)
        } catch (error) {
            console.error('Error marking all as read:', error)
        }
    }

    const getNotificationConfig = (type: string) => {
        return notificationIcons[type] || notificationIcons.system
    }

    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative rounded-xl hover:bg-rose-50">
                    <Bell className="w-5 h-5 text-slate-500" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gradient-to-r from-rose-500 to-pink-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-lg animate-pulse">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className="w-80 p-0 rounded-2xl bg-white/95 backdrop-blur-xl border-slate-200/50 shadow-xl"
                align="end"
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-800">การแจ้งเตือน</h3>
                        {unreadCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 text-xs font-semibold">
                                {unreadCount} ใหม่
                            </span>
                        )}
                    </div>
                    {unreadCount > 0 && (
                        <button
                            onClick={markAllAsRead}
                            className="text-xs text-rose-600 hover:text-rose-700 font-medium"
                        >
                            อ่านทั้งหมด
                        </button>
                    )}
                </div>

                {/* Notifications List */}
                <div className="max-h-[400px] overflow-y-auto">
                    {notifications.length > 0 ? (
                        notifications.map((notification) => {
                            const config = getNotificationConfig(notification.type)
                            const Icon = config.icon
                            return (
                                <div
                                    key={notification.id}
                                    onClick={() => !notification.is_read && markAsRead(notification.id)}
                                    className={cn(
                                        'flex items-start gap-3 p-4 cursor-pointer transition-colors border-b border-slate-50 last:border-0',
                                        !notification.is_read ? 'bg-rose-50/50 hover:bg-rose-50' : 'hover:bg-slate-50'
                                    )}
                                >
                                    <div className={cn(
                                        'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                                        `bg-gradient-to-br ${config.color}`
                                    )}>
                                        <Icon className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className={cn(
                                                'text-sm line-clamp-1',
                                                !notification.is_read ? 'font-semibold text-slate-800' : 'font-medium text-slate-700'
                                            )}>
                                                {notification.title}
                                            </p>
                                            {!notification.is_read && (
                                                <span className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0 mt-1.5" />
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                                            {notification.message}
                                        </p>
                                        <p className="text-[10px] text-slate-400 mt-1">
                                            {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true, locale: th })}
                                        </p>
                                        {notification.data?.amount && (
                                            <div className="flex items-center gap-1 mt-1">
                                                <Coins className="w-3 h-3 text-amber-500" />
                                                <span className={cn(
                                                    'text-xs font-semibold',
                                                    notification.data.amount > 0 ? 'text-emerald-600' : 'text-red-600'
                                                )}>
                                                    {notification.data.amount > 0 ? '+' : ''}{notification.data.amount.toLocaleString()} Coins
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                        })
                    ) : (
                        <div className="py-12 text-center">
                            <Bell className="w-12 h-12 mx-auto text-slate-200 mb-3" />
                            <p className="text-slate-500 text-sm">ไม่มีการแจ้งเตือน</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {notifications.length > 0 && (
                    <>
                        <DropdownMenuSeparator />
                        <Link
                            href="/dashboard/notifications"
                            className="flex items-center justify-center gap-2 p-3 text-sm font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                        >
                            ดูทั้งหมด
                            <ChevronRight className="w-4 h-4" />
                        </Link>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
