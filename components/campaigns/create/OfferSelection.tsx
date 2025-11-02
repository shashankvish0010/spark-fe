"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, AlertTriangle, Briefcase } from "lucide-react"
import { useRouter } from "next/navigation"

interface OfferSelectionProps {
  offers: any[]
  selectedOffer: any
  onSelectOffer: (offer: any) => void
  isLoading: boolean
  error: Error | null
  disabled: boolean
  campaignId?: string
  onCreateOffer?: () => void
}

export function OfferSelection({ offers, selectedOffer, onSelectOffer, isLoading, error, disabled, campaignId, onCreateOffer }: OfferSelectionProps) {
  const router = useRouter()

  const handleCreateOffer = () => {
    if (onCreateOffer) {
      onCreateOffer()
    } else if (campaignId) {
      router.push(`/campaigns/offer?campaignId=${campaignId}&fromUploadLead=true`)
    } else {
      router.push('/campaigns/offer')
    }
  }

  const renderOfferList = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-24">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      )
    }

    if (error) {
      return (
        <div className="text-center text-red-600">
          <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
          <p>Failed to load offers. Please try again later.</p>
        </div>
      )
    }

    if (offers.length === 0) {
      return (
        <div className="space-y-3">
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No offers found.</p>
          </div>
          <Card className="cursor-pointer hover:bg-gray-50 border-dashed" onClick={handleCreateOffer}>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <Briefcase className="h-5 w-5 text-gray-400" />
                <div>
                  <div className="font-medium">Create New Offer</div>
                  <div className="text-sm text-gray-500">Build a new offer from scratch</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    }

    return (
      <div className="space-y-3">
        {offers.map((offer: any) => (
          <Card
            key={offer.id}
            className={`cursor-pointer hover:bg-gray-50 ${selectedOffer?.id === offer.id ? 'ring-2 ring-emerald-500' : ''}`}
            onClick={() => onSelectOffer(offer)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Briefcase className="h-5 w-5 text-emerald-600" />
                  <div>
                    <div className="font-medium">{offer.name || `Offer ${offer.id}`}</div>
                    <div className="text-sm text-gray-500">
                      {offer.description || 'No description'} • Created {offer.createdAt ? new Date(offer.createdAt).toLocaleDateString() : 'N/A'}
                    </div>
                  </div>
                </div>
                <input 
                  type="radio" 
                  name="offer" 
                  value={offer.id} 
                  checked={selectedOffer?.id === offer.id} 
                  onChange={() => {}}
                />
              </div>
            </CardContent>
          </Card>
        ))}
        <Card className="cursor-pointer hover:bg-gray-50 border-dashed" onClick={handleCreateOffer}>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Briefcase className="h-5 w-5 text-gray-400" />
              <div>
                <div className="font-medium">Create New Offer</div>
                <div className="text-sm text-gray-500">Build a new offer from scratch</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <Card className={disabled ? 'opacity-50' : ''}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Select an Offer
        </CardTitle>
        <CardDescription>
          {disabled
            ? "Please complete the CSV upload first before selecting an offer."
            : "Choose an offer to associate with this campaign."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {disabled ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mt-4">Please upload and process your CSV file to enable offer selection.</p>
          </div>
        ) : (
          renderOfferList()
        )}
      </CardContent>
    </Card>
  )
}
