'use server'

import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { user as userTable, agents } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import AppLayout from '@/components/app-layout'
import EditProfileForm from '@/components/edit-profile-form'
import { Mail, Phone, MapPin, Building, Award } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function ProfilePage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const userData = await db
    .select()
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)

  const agentData = await db
    .select()
    .from(agents)
    .where(eq(agents.userId, session.user.id))
    .limit(1)

  const user = userData[0]
  const agent = agentData[0]

  return (
    <AppLayout>
      <div className="px-6 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg h-32 mb-8"></div>

          <div className="bg-card border rounded-lg p-8 mb-8 -mt-16 relative z-10">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Profile Photo */}
              <div className="flex flex-col items-center">
                {user?.image ? (
                  <img
                    src={user.image}
                    alt={user.name || 'Profile'}
                    className="w-32 h-32 rounded-full border-4 border-background object-cover"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full border-4 border-background bg-blue-100 flex items-center justify-center">
                    <span className="text-4xl font-bold text-blue-600">
                      {(user?.name || 'A')[0].toUpperCase()}
                    </span>
                  </div>
                )}
                <p className="text-sm text-muted-foreground mt-2">Profile Photo</p>
              </div>

              {/* Basic Info */}
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{user?.name || 'Agent'}</h1>
                <p className="text-muted-foreground mb-4">{user?.email}</p>

                {agent && (
                  <div className="space-y-2 mb-4">
                    {agent.companyName && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Building size={18} />
                        <span>{agent.companyName}</span>
                      </div>
                    )}
                    {agent.licenseNumber && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Award size={18} />
                        <span>License: {agent.licenseNumber}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-3">
                  <Button variant="outline" asChild>
                    <a href="#edit">Edit Profile</a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href="#settings">Settings</a>
                  </Button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 md:gap-8 p-4 bg-muted rounded-lg">
                <div className="text-center">
                  <p className="text-2xl font-bold">0</p>
                  <p className="text-xs text-muted-foreground">Properties</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">0</p>
                  <p className="text-xs text-muted-foreground">Connections</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">0</p>
                  <p className="text-xs text-muted-foreground">Deals</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bio Section */}
          {agent?.bio && (
            <div className="bg-card border rounded-lg p-6 mb-8">
              <h2 className="text-xl font-bold mb-4">About</h2>
              <p className="text-muted-foreground whitespace-pre-wrap">{agent.bio}</p>
            </div>
          )}

          {/* Contact Information */}
          <div className="bg-card border rounded-lg p-6 mb-8">
            <h2 className="text-xl font-bold mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Mail size={20} className="text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{user?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={20} className="text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{agent?.phoneNumber || 'Not provided'}</p>
                </div>
              </div>
              {agent?.address && (
                <div className="flex items-start gap-3">
                  <MapPin size={20} className="text-muted-foreground mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-medium">{agent.address}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Edit Profile Form */}
          <div id="edit" className="bg-card border rounded-lg p-6 mb-8">
            <h2 className="text-xl font-bold mb-6">Edit Profile</h2>
            <EditProfileForm user={user} agent={agent} />
          </div>

          {/* Gallery/Media Section */}
          <div className="bg-card border rounded-lg p-6 mb-8">
            <h2 className="text-xl font-bold mb-4">Media Gallery</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="aspect-square bg-muted rounded-lg flex items-center justify-center cursor-pointer hover:bg-muted/80 transition-colors border-2 border-dashed">
                <div className="text-center">
                  <p className="text-muted-foreground">+ Add Photo</p>
                  <p className="text-xs text-muted-foreground mt-1">Drag or click to upload</p>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Add photos to showcase your properties and build credibility with clients
            </p>
          </div>

          {/* Privacy Section */}
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Privacy & Settings</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Make profile public</p>
                  <p className="text-sm text-muted-foreground">Allow other agents to discover your profile</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 cursor-pointer" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Allow direct messages</p>
                  <p className="text-sm text-muted-foreground">Let connections message you directly</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 cursor-pointer" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Show contact information</p>
                  <p className="text-sm text-muted-foreground">Display phone and email on your profile</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 cursor-pointer" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
