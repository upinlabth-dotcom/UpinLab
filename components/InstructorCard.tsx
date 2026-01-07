import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { BookOpen, Users, Star, CheckCircle2, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface InstructorProfile {
    full_name: string | null
    avatar_url: string | null
    email?: string
}

interface InstructorCardProps {
    instructor: {
        id: string
        user_id: string
        bio: string | null
        expertise: string[] | null
        total_courses: number
        total_students: number
        rating: number
        profiles: InstructorProfile
    }
}

export default function InstructorCard({ instructor }: InstructorCardProps) {
    const name = instructor.profiles?.full_name || 'Instructor'
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    const avatarUrl = instructor.profiles?.avatar_url

    return (
        <Card className="glass-card border-0 rounded-3xl overflow-hidden group hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6">
                {/* Avatar & Name */}
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="relative mb-4">
                        <div className="absolute inset-0 bg-gradient-to-r from-rose-500 to-pink-500 rounded-full blur-lg opacity-30 group-hover:opacity-50 transition-opacity" />
                        <Avatar className="h-24 w-24 ring-4 ring-white shadow-xl relative">
                            <AvatarImage src={avatarUrl || ''} alt={name} />
                            <AvatarFallback className="bg-gradient-to-br from-rose-500 to-pink-500 text-white text-2xl font-bold">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        {/* Verified Badge */}
                        <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center ring-2 ring-white">
                            <CheckCircle2 className="w-4 h-4 text-white" />
                        </div>
                    </div>

                    <h3 className="text-xl font-bold text-slate-800 mb-1">{name}</h3>
                    <p className="text-sm text-rose-500 font-medium">Verified Instructor</p>
                </div>

                {/* Bio */}
                <p className="text-sm text-slate-600 text-center mb-4 line-clamp-3">
                    {instructor.bio || 'ผู้เชี่ยวชาญด้าน AI และ Technology'}
                </p>

                {/* Expertise Badges */}
                <div className="flex flex-wrap justify-center gap-2 mb-6">
                    {instructor.expertise?.slice(0, 4).map((skill, index) => (
                        <Badge
                            key={index}
                            variant="secondary"
                            className="bg-slate-100 text-slate-600 hover:bg-slate-200 text-xs"
                        >
                            {skill}
                        </Badge>
                    ))}
                    {(instructor.expertise?.length || 0) > 4 && (
                        <Badge variant="secondary" className="bg-slate-100 text-slate-500 text-xs">
                            +{(instructor.expertise?.length || 0) - 4}
                        </Badge>
                    )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-slate-400 mb-1">
                            <BookOpen className="w-4 h-4" />
                        </div>
                        <p className="text-lg font-bold text-slate-800">{instructor.total_courses}</p>
                        <p className="text-xs text-slate-500">คอร์ส</p>
                    </div>
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-slate-400 mb-1">
                            <Users className="w-4 h-4" />
                        </div>
                        <p className="text-lg font-bold text-slate-800">{instructor.total_students.toLocaleString()}</p>
                        <p className="text-xs text-slate-500">นักเรียน</p>
                    </div>
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-amber-400 mb-1">
                            <Star className="w-4 h-4 fill-amber-400" />
                        </div>
                        <p className="text-lg font-bold text-slate-800">{instructor.rating.toFixed(1)}</p>
                        <p className="text-xs text-slate-500">คะแนน</p>
                    </div>
                </div>

                {/* CTA */}
                <Button
                    asChild
                    variant="outline"
                    className="w-full rounded-xl gap-2 group-hover:bg-rose-50 group-hover:border-rose-200 group-hover:text-rose-600 transition-colors"
                >
                    <Link href={`/instructors/${instructor.user_id}`}>
                        ดูโปรไฟล์
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </Button>
            </CardContent>
        </Card>
    )
}
