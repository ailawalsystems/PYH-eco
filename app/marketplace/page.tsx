'use server'

import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { properties, agents, user as userTable } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import AppLayout from '@/components/app-layout'
import MarketplaceCard from '@/components/marketplace-card'
import { Button } from '@/components/ui/button'
import { Search, Plus } from 'lucide-react'
import Link from 'next/link'

export default async function MarketplacePage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  // Get all active properties from the database
  const allProperties = await db
    .select({
      id: properties.id,
      title: properties.title,
      address: properties.address,
      city: properties.city,
      state: properties.state,
      price: properties.price,
      bedrooms: properties.bedrooms,
      bathrooms: properties.bathrooms,
      propertyType: properties.propertyType,
      imageUrls: properties.imageUrls,
      listingStatus: properties.listingStatus,
      agentName: userTable.name,
      agentEmail: userTable.email,
      companyName: agents.companyName,
    })
    .from(properties)
    .innerJoin(agents, eq(properties.agentId, agents.id))
    .innerJoin(userTable, eq(agents.userId, userTable.id))
    .where(eq(properties.listingStatus, 'active'))

  return (
    <AppLayout>
      <div className="px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Marketplace</h1>
              <p className="text-muted-foreground mt-1">Browse properties and agent services</p>
            </div>
            <Link href="/properties/new">
              <Button className="gap-2">
                <Plus size={18} />
                <span className="hidden sm:inline">List Property</span>
              </Button>
            </Link>
          </div>

          {/* Search and filters */}
          <div className="mb-8 flex gap-4 flex-col sm:flex-row">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
              <input
                type="text"
                placeholder="Search properties..."
                className="w-full pl-10 pr-4 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select className="px-4 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">All Types</option>
              <option value="house">House</option>
              <option value="apartment">Apartment</option>
              <option value="commercial">Commercial</option>
              <option value="land">Land</option>
            </select>
          </div>

          {/* Properties Grid */}
          {allProperties.length === 0 ? (
            <div className="text-center py-12 border rounded-lg bg-card">
              <h3 className="text-lg font-semibold mb-2">No properties available</h3>
              <p className="text-muted-foreground mb-4">
                Be the first to list a property in the marketplace
              </p>
              <Link href="/properties/new">
                <Button>Create First Listing</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {allProperties.map((property) => (
                <MarketplaceCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
