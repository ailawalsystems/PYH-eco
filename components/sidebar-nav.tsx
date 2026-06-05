'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Users, MessageSquare, Store, User, LogOut, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { auth } from '@/lib/auth'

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
    label: 'Marketplace',
    icon: Store,
  },
  {
    href: '/profile',
    label: 'Profile',
    icon: User,
  },
]

export default function SidebarNav() {
  const pathname = usePathname()

  // Don't show sidebar on auth pages
  if (pathname?.startsWith('/sign-in') || pathname?.startsWith('/sign-up')) {
    return null
  }

  const handleLogout = async () => {
    await fetch('/api/auth/sign-out', { method: 'POST' })
    window.location.href = '/sign-in'
  }

  return (
    <aside className="hidden md:flex flex-col w-64 bg-card border-r border-border h-screen sticky top-0">
      {/* Logo/Header */}
      <div className="p-6 border-b border-border">
        <h1 className="text-2xl font-bold text-blue-600">PYH</h1>
        <p className="text-xs text-muted-foreground mt-1">Real Estate Network</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-blue-100 text-blue-600 font-medium'
                  : 'text-foreground hover:bg-muted'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border space-y-2">
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          asChild
        >
          <Link href="/settings">
            <Settings size={18} />
            Settings
          </Link>
        </Button>
        <Button
          variant="outline"
          className="w-full justify-start gap-2 text-destructive hover:text-destructive"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Sign Out
        </Button>
      </div>
    </aside>
  )
}
