'use server'

import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { properties, agents, user as userTable } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import AppLayout from '@/components/app-layout'
import { Button } from '@/components/ui/button'
import { Bed, Bath, MapPin, Home as HomeIcon, MessageCircle } from 'lucide-react'
import Link from 'next/link'

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const { id } = await params

  const propertyData = await db
    .select({
      id: properties.id,
      title: properties.title,
      description: properties.description,
      address: properties.address,
      city: properties.city,
      state: properties.state,
      zipCode: properties.zipCode,
      price: properties.price,
      bedrooms: properties.bedrooms,
      bathrooms: properties.bathrooms,
      squareFeet: properties.squareFeet,
      propertyType: properties.propertyType,
      yearBuilt: properties.yearBuilt,
      imageUrls: properties.imageUrls,
      listingStatus: properties.listingStatus,
      agentId: agents.id,
      userId: agents.userId,
      agentName: userTable.name,
      agentEmail: userTable.email,
      companyName: agents.companyName,
    })
    .from(properties)
    .innerJoin(agents, eq(properties.agentId, agents.id))
    .innerJoin(userTable, eq(agents.userId, userTable.id))
    .where(eq(properties.id, id))
    .limit(1)

  if (!propertyData.length) {
    redirect('/marketplace')
  }

  const property = propertyData[0]
  const priceNumber = property.price ? parseFloat(property.price) : 0
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(priceNumber)

  return (
    <AppLayout>
      <div className="px-6 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Images */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 rounded-lg overflow-hidden">
            {property.imageUrls && property.imageUrls.length > 0 ? (
              <>
                <img
                  src={property.imageUrls[0]}
                  alt={property.title}
                  className="w-full h-96 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.src = '/api/placeholder'
                  }}
                />
                {property.imageUrls.length > 1 && (
                  <div className="grid grid-cols-2 gap-2">
                    {property.imageUrls.slice(1, 5).map((image, idx) => (
                      <img
                        key={idx}
                        src={image}
                        alt={`${property.title} ${idx + 2}`}
                        className="w-full h-44 object-cover rounded-lg"
                        onError={(e) => {
                          e.currentTarget.src = '/api/placeholder'
                        }}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="col-span-2 h-96 bg-muted rounded-lg flex items-center justify-center">
                <HomeIcon size={48} className="text-muted-foreground opacity-50" />
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Main Info */}
            <div className="md:col-span-2">
              <h1 className="text-4xl font-bold mb-2">{property.title}</h1>
              
              <div className="flex items-start gap-2 text-lg text-muted-foreground mb-4">
                <MapPin size={20} />
                <div>
                  <p>{property.address}</p>
                  <p>
                    {property.city && `${property.city}, `}
                    {property.state} {property.zipCode}
                  </p>
                </div>
              </div>

              <p className="text-3xl font-bold text-blue-600 mb-6">{formattedPrice}</p>

              {/* Features */}
              <div className="grid grid-cols-3 gap-4 mb-8 p-4 bg-card border rounded-lg">
                {property.bedrooms && (
                  <div>
                    <Bed size={24} className="text-blue-600 mb-2" />
                    <p className="font-semibold">{property.bedrooms}</p>
                    <p className="text-sm text-muted-foreground">Bedrooms</p>
                  </div>
                )}
                {property.bathrooms && (
                  <div>
                    <Bath size={24} className="text-blue-600 mb-2" />
                    <p className="font-semibold">{property.bathrooms}</p>
                    <p className="text-sm text-muted-foreground">Bathrooms</p>
                  </div>
                )}
                {property.squareFeet && (
                  <div>
                    <HomeIcon size={24} className="text-blue-600 mb-2" />
                    <p className="font-semibold">{property.squareFeet.toLocaleString()} sqft</p>
                    <p className="text-sm text-muted-foreground">Size</p>
                  </div>
                )}
              </div>

              {/* Description */}
              {property.description && (
                <div className="mb-8">
                  <h2 className="text-xl font-bold mb-4">About this property</h2>
                  <p className="text-muted-foreground whitespace-pre-wrap">{property.description}</p>
                </div>
              )}

              {/* Additional Info */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-card border rounded-lg">
                {property.propertyType && (
                  <div>
                    <p className="text-sm text-muted-foreground">Property Type</p>
                    <p className="font-semibold">{property.propertyType}</p>
                  </div>
                )}
                {property.yearBuilt && (
                  <div>
                    <p className="text-sm text-muted-foreground">Year Built</p>
                    <p className="font-semibold">{property.yearBuilt}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Agent Info */}
            <div className="bg-card border rounded-lg p-6 h-fit">
              <h3 className="font-bold text-lg mb-4">Listing Agent</h3>
              <div className="mb-6 pb-6 border-b">
                <p className="font-semibold">{property.agentName}</p>
                {property.companyName && (
                  <p className="text-sm text-muted-foreground">{property.companyName}</p>
                )}
                <p className="text-sm text-muted-foreground mt-2">{property.agentEmail}</p>
              </div>

              <div className="space-y-3">
                {session.user.id !== property.userId && (
                  <>
                    <Button className="w-full gap-2" onClick={() => {
                      // Start conversation with agent
                      window.location.href = `/messages?agent=${property.userId}`
                    }}>
                      <MessageCircle size={18} />
                      Contact Agent
                    </Button>
                    <Button variant="outline" className="w-full">
                      Request Showing
                    </Button>
                  </>
                )}
                {session.user.id === property.userId && (
                  <>
                    <Button variant="outline" className="w-full">
                      Edit Listing
                    </Button>
                    <Button variant="destructive" className="w-full">
                      Delete Listing
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
