export function SparklesIcon({ className = "w-6 h-6" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z"
                fill="currentColor"
                className="animate-pulse"
            />
            <path
                d="M19 3L19.5 5.5L22 6L19.5 6.5L19 9L18.5 6.5L16 6L18.5 5.5L19 3Z"
                fill="currentColor"
                opacity="0.7"
            />
            <path
                d="M5 15L5.5 17L7 17.5L5.5 18L5 20L4.5 18L3 17.5L4.5 17L5 15Z"
                fill="currentColor"
                opacity="0.7"
            />
        </svg>
    )
}

export function RocketIcon({ className = "w-6 h-6" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M13.5 2C13.5 2 16.5 2.5 19.5 5.5C22.5 8.5 23 11.5 23 11.5L13.5 21L13 17.5L10.5 15L7 14.5L13.5 2Z"
                fill="url(#gradient1)"
            />
            <path
                d="M10.5 15L7.5 18C7.5 18 6 18.5 4.5 20C3 21.5 1 22 1 22C1 22 1.5 20 3 18.5C4.5 17 5 15.5 5 15.5L8 12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            <circle cx="16" cy="8" r="1.5" fill="white" />
            <defs>
                <linearGradient id="gradient1" x1="13.5" y1="2" x2="13.5" y2="21" gradientUnits="userSpaceOnUse">
                    <stop stopColor="currentColor" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0.7" />
                </linearGradient>
            </defs>
        </svg>
    )
}

export function BrainIcon({ className = "w-6 h-6" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M12 3C10.5 3 9.5 4 9.5 5.5C8 5.5 7 6.5 7 8C5.5 8 4.5 9 4.5 10.5C4.5 12 5.5 13 7 13V19C7 20.5 8 21.5 9.5 21.5H14.5C16 21.5 17 20.5 17 19V13C18.5 13 19.5 12 19.5 10.5C19.5 9 18.5 8 17 8C17 6.5 16 5.5 14.5 5.5C14.5 4 13.5 3 12 3Z"
                fill="url(#gradient2)"
            />
            <path
                d="M9 10C9 10 10 11 12 11C14 11 15 10 15 10"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.5"
            />
            <defs>
                <linearGradient id="gradient2" x1="12" y1="3" x2="12" y2="21.5" gradientUnits="userSpaceOnUse">
                    <stop stopColor="currentColor" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0.8" />
                </linearGradient>
            </defs>
        </svg>
    )
}

export function CrownIcon({ className = "w-6 h-6" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M2 19H22V21H2V19Z"
                fill="currentColor"
            />
            <path
                d="M2 8L5 14L12 10L19 14L22 8L19 11L12 7L5 11L2 8Z"
                fill="url(#gradient3)"
            />
            <circle cx="12" cy="7" r="1.5" fill="white" />
            <circle cx="5" cy="11" r="1.5" fill="white" />
            <circle cx="19" cy="11" r="1.5" fill="white" />
            <path
                d="M5 14V19H19V14"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
            />
            <defs>
                <linearGradient id="gradient3" x1="12" y1="7" x2="12" y2="14" gradientUnits="userSpaceOnUse">
                    <stop stopColor="currentColor" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0.7" />
                </linearGradient>
            </defs>
        </svg>
    )
}

export function LightningIcon({ className = "w-6 h-6" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M13 2L3 14H12L11 22L21 10H12L13 2Z"
                fill="url(#gradient4)"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
            <defs>
                <linearGradient id="gradient4" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                    <stop stopColor="currentColor" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0.6" />
                </linearGradient>
            </defs>
        </svg>
    )
}

export function GemIcon({ className = "w-6 h-6" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M6 3H18L22 9L12 21L2 9L6 3Z"
                fill="url(#gradient5)"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
            <path
                d="M6 3L2 9H22L18 3"
                stroke="currentColor"
                strokeWidth="1.5"
                opacity="0.5"
            />
            <path
                d="M2 9L12 21L22 9"
                stroke="currentColor"
                strokeWidth="1.5"
            />
            <defs>
                <linearGradient id="gradient5" x1="12" y1="3" x2="12" y2="21" gradientUnits="userSpaceOnUse">
                    <stop stopColor="currentColor" stopOpacity="0.3" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0.1" />
                </linearGradient>
            </defs>
        </svg>
    )
}

export function StarBurstIcon({ className = "w-6 h-6" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M12 1L14 10L23 12L14 14L12 23L10 14L1 12L10 10L12 1Z"
                fill="url(#gradient6)"
                stroke="currentColor"
                strokeWidth="1"
            />
            <circle cx="12" cy="12" r="3" fill="white" opacity="0.8" />
            <defs>
                <linearGradient id="gradient6" x1="12" y1="1" x2="12" y2="23" gradientUnits="userSpaceOnUse">
                    <stop stopColor="currentColor" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0.6" />
                </linearGradient>
            </defs>
        </svg>
    )
}
