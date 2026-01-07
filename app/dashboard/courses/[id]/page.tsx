import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { PlayCircle, Lock } from 'lucide-react'

// Mock video URL for MVP - in real app would verify enrollment
const MOCK_VIDEO = "https://www.youtube.com/embed/dQw4w9WgXcQ?si=adP33s_yG9X8O4j_"

// Role hierarchy for access control
const ROLE_HIERARCHY: Record<string, number> = {
    'guest': 0,
    'member': 1,
    'diamond': 2,
    'admin': 3,
    'super_admin': 4,
}

function hasAccess(userRole: string, requiredRole: string): boolean {
    const userLevel = ROLE_HIERARCHY[userRole] || 0
    const requiredLevel = ROLE_HIERARCHY[requiredRole] || 0
    return userLevel >= requiredLevel
}

export default async function CoursePlayerPage({ params }: { params: { id: string } }) {
    const { id: courseId } = await params
    const supabase = await createClient()

    // Auth Guard
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    // Get user profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    const userRole = profile?.role || 'guest'

    // 1. Get Course Info
    const { data: course, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single()

    if (courseError || !course) {
        return <div className="p-8 text-center">Course not found</div>
    }

    // Role Guard: Check if user has access to this course
    const canAccess = course.is_free || hasAccess(userRole, course.required_role || 'member')
    
    if (!canAccess) {
        redirect('/pricing?message=กรุณาอัปเกรดเพื่อเข้าถึงคอร์สนี้')
    }

    // 2. Get Lessons
    const { data: lessons } = await supabase
        .from('lessons')
        .select('*')
        .eq('course_id', courseId)
        .order('order_index', { ascending: true })

    // 3. Mock current lesson (default to first one)
    const activeLesson = lessons?.[0]

    return (
        <div className="flex h-[calc(100vh-3.5rem)] flex-col md:flex-row">
            {/* Main Video Area */}
            <div className="flex-1 overflow-y-auto bg-background p-6">
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="aspect-video w-full bg-black rounded-lg overflow-hidden shadow-xl border border-muted">
                        {activeLesson ? (
                            <iframe
                                width="100%"
                                height="100%"
                                src={activeLesson.video_url || MOCK_VIDEO}
                                title="Video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                            ></iframe>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                Select a lesson to start
                            </div>
                        )}
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold bg-brand-gradient bg-clip-text text-transparent w-fit mb-2">
                            {activeLesson?.title || course.title}
                        </h1>
                        <p className="text-muted-foreground">
                            {course.description}
                        </p>
                    </div>
                </div>
            </div>

            {/* Sidebar Lesson List */}
            <div className="w-full md:w-80 border-l bg-muted/10 flex flex-col">
                <div className="p-4 font-semibold border-b flex justify-between items-center bg-background/50 backdrop-blur">
                    <span>Course Content</span>
                    <span className="text-xs text-muted-foreground">{lessons?.length || 0} Lessons</span>
                </div>
                <ScrollArea className="flex-1">
                    <div className="p-4 space-y-2">
                        {lessons?.length === 0 ? (
                            <div className="text-sm text-muted-foreground text-center py-4">No lessons yet</div>
                        ) : (
                            lessons?.map((lesson, index) => (
                                <div key={lesson.id} className={`flex items-start gap-3 p-3 rounded-lg text-sm transition-colors cursor-pointer ${index === 0 ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 font-medium' : 'hover:bg-muted'}`}>
                                    {index === 0 ? <PlayCircle className="w-5 h-5 shrink-0 mt-0.5" /> : <Lock className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground" />}
                                    <div>
                                        <div className="line-clamp-2">
                                            {index + 1}. {lesson.title}
                                        </div>
                                        <div className="text-xs text-muted-foreground mt-1">10:00</div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </ScrollArea>
                <div className="p-4 border-t bg-background">
                    <Button asChild variant="outline" className="w-full">
                        <Link href="/dashboard/courses">Back to Courses</Link>
                    </Button>
                </div>
            </div>
        </div>
    )
}

