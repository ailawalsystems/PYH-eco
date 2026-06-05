'use client'

import Link from 'next/link'
import { Bed, Bath, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface MarketplaceCardProps {
  property: {
    id: string
    title: string
    address: string
    city?: string
    state?: string
    price?: string
    bedrooms?: number | null
    bathrooms?: number | null
    propertyType?: string
    imageUrls?: string[] | null
    agentName?: string
    companyName?: string
  }
}

export default function MarketplaceCard({ property }: MarketplaceCardProps) {
  const priceNumber = property.price ? parseFloat(property.price) : 0
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(priceNumber)

  const imageUrl = property.imageUrls && property.imageUrls.length > 0 
    ? property.imageUrls[0] 
    : '/placeholder-property.svg'

  return (
    <Link href={`/properties/${property.id}`}>
      <div className="border rounded-lg overflow-hidden bg-card hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col">
        {/* Image */}
        <div className="relative h-48 bg-muted overflow-hidden">
          <img
            src={imageUrl}
            alt={property.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform"
            onError={(e) => {
              e.currentTarget.src = '/api/placeholder'
            }}
          />
          <div className="absolute top-4 right-4">
            <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
              {property.propertyType || 'Property'}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 flex flex-col">
          <h3 className="font-semibold text-lg mb-2 line-clamp-2">{property.title}</h3>

          <div className="flex items-start gap-1 text-sm text-muted-foreground mb-3">
            <MapPin size={16} className="flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">
              {property.address}
              {property.city && `, ${property.city}`}
              {property.state && ` ${property.state}`}
            </span>
          </div>

          {/* Features */}
          {(property.bedrooms || property.bathrooms) && (
            <div className="flex gap-4 text-sm text-muted-foreground mb-4">
              {property.bedrooms && (
                <div className="flex items-center gap-1">
                  <Bed size={16} />
                  <span>{property.bedrooms} beds</span>
                </div>
              )}
              {property.bathrooms && (
                <div className="flex items-center gap-1">
                  <Bath size={16} />
                  <span>{property.bathrooms} baths</span>
                </div>
              )}
            </div>
          )}

          {/* Agent Info */}
          <div className="text-xs text-muted-foreground mb-4 border-t pt-3">
            <p className="font-medium text-foreground">{property.agentName}</p>
            {property.companyName && (
              <p>{property.companyName}</p>
            )}
          </div>

          {/* Price and Action */}
          <div className="flex items-center justify-between gap-2 mt-auto pt-4 border-t">
            {property.price && (
              <p className="text-xl font-bold text-blue-600">{formattedPrice}</p>
            )}
            <Button size="sm" variant="outline" className="ml-auto">
              View Details
            </Button>
          </div>
        </div>
      </div>
    </Link>
  )
}
