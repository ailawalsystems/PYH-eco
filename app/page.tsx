'use client'

import Link from 'next/link'
import { Building2, Users, FileText } from 'lucide-react'

const PlatformCard = ({
  href,
  title,
  description,
  icon: Icon,
  color,
}: {
  href: string
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  color: string
}) => {
  return (
    <Link href={href}>
      <div className={`group relative h-80 rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 hover:shadow-2xl ${color}`}>
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br opacity-90 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Animated background pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-40 h-40 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 animate-pulse" />
          <div className="absolute bottom-0 right-0 w-40 h-40 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 animate-pulse delay-1000" />
        </div>

        {/* Content */}
        <div className="relative h-full flex flex-col items-center justify-center p-8 text-center">
          {/* Animated icon */}
          <div className="mb-6 p-6 rounded-2xl bg-white/10 backdrop-blur-md group-hover:bg-white/20 transition-all duration-500 transform group-hover:scale-110">
            <Icon className="w-16 h-16 text-white drop-shadow-lg animate-bounce" />
          </div>

          {/* Title */}
          <h2 className="text-3xl font-bold text-white mb-3 group-hover:translate-y-[-4px] transition-transform duration-300">
            {title}
          </h2>

          {/* Description */}
          <p className="text-white/80 text-lg font-medium group-hover:text-white transition-colors duration-300">
            {description}
          </p>

          {/* Arrow indicator */}
          <div className="absolute bottom-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center group-hover:bg-white/20 group-hover:translate-x-1 transition-all duration-300">
            <span className="text-white text-xl">→</span>
          </div>
        </div>

        {/* Hover border animation */}
        <div className="absolute inset-0 rounded-2xl border-2 border-white/20 group-hover:border-white/50 transition-colors duration-500" />
      </div>
    </Link>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl animate-pulse delay-500" />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-8">
        <div className="max-w-7xl w-full">
          {/* Header */}
          <div className="text-center mb-16 animate-fade-in">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
              Pick Your House Eco
            </h1>
            <p className="text-xl md:text-2xl text-white/70 mb-2">
              Complete Real Estate Platform
            </p>
            <p className="text-lg text-white/50">
              Choose your role and get started
            </p>
          </div>

          {/* Platform Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
            <PlatformCard
              href="/consumer"
              title="Consumer"
              description="Browse properties, find deals, explore the market"
              icon={Building2}
              color="bg-gradient-to-br from-blue-600 to-blue-800"
            />
            <PlatformCard
              href="/agent"
              title="Agent"
              description="Manage listings, connect with peers, grow your business"
              icon={Users}
              color="bg-gradient-to-br from-emerald-600 to-emerald-800"
            />
            <PlatformCard
              href="/middleman"
              title="Middleman"
              description="Facilitate deals, manage transactions, earn commissions"
              icon={FileText}
              color="bg-gradient-to-br from-purple-600 to-purple-800"
            />
          </div>

          {/* Footer Info */}
          <div className="mt-16 text-center text-white/50 text-sm">
            <p>Select a platform to begin. No account? You can sign up after selecting your role.</p>
          </div>
        </div>
      </div>

      {/* Styles for animations */}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }

        .delay-1000 {
          animation-delay: 1s;
        }

        .delay-500 {
          animation-delay: 0.5s;
        }
      `}</style>
    </div>
  )
}
