'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Users, MessageSquare, Store, User } from 'lucide-react'

const navItems = [
  {
    href: '/',
    label: 'Feed',
    icon: Home,
  },
  {
    href: '/friends',
    label: 'Network',
    icon: Users,
  },
  {
    href: '/messages',
    label: 'Messages',
    icon: MessageSquare,
  },
  {
    href: '/marketplace',
    label: 'Market',
    icon: Store,
  },
  {
    href: '/profile',
    label: 'Profile',
    icon: User,
  },
]

export default function BottomNav() {
  const pathname = usePathname()

  // Don't show bottom nav on auth pages
  if (pathname?.startsWith('/sign-in') || pathname?.startsWith('/sign-up')) {
    return null
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t bg-card border-border md:hidden z-50">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
                isActive
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon size={24} />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
