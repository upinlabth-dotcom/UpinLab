import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { Star, Quote } from 'lucide-react'

interface ReviewCardProps {
    review: {
        id: string
        rating: number
        comment: string | null
        created_at: string
        profiles: {
            full_name: string | null
            avatar_url: string | null
        } | null
        courses?: {
            title: string
        } | null
    }
}

export default function ReviewCard({ review }: ReviewCardProps) {
    const name = review.profiles?.full_name || 'นักเรียน'
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    const avatarUrl = review.profiles?.avatar_url

    // Format date in Thai
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
    }

    // Render stars
    const renderStars = (rating: number) => {
        return Array.from({ length: 5 }, (_, i) => (
            <Star
                key={i}
                className={`w-4 h-4 ${i < rating
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-200'
                    }`}
            />
        ))
    }

    return (
        <Card className="glass-card border-0 rounded-2xl overflow-hidden group hover:shadow-lg transition-all duration-300">
            <CardContent className="p-6">
                {/* Quote Icon */}
                <div className="absolute top-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Quote className="w-12 h-12 text-rose-500" />
                </div>

                {/* Rating Stars */}
                <div className="flex items-center gap-1 mb-4">
                    {renderStars(review.rating)}
                </div>

                {/* Comment */}
                <p className="text-slate-600 mb-6 line-clamp-4 relative z-10">
                    "{review.comment || 'คอร์สดีมาก แนะนำเลยครับ!'}"
                </p>

                {/* Reviewer Info */}
                <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12 ring-2 ring-white shadow-md">
                        <AvatarImage src={avatarUrl || ''} alt={name} />
                        <AvatarFallback className="bg-gradient-to-br from-slate-400 to-slate-500 text-white text-sm font-bold">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{name}</p>
                        {review.courses?.title && (
                            <p className="text-xs text-slate-400 truncate">
                                คอร์ส: {review.courses.title}
                            </p>
                        )}
                    </div>
                    <div className="text-xs text-slate-400">
                        {formatDate(review.created_at)}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
