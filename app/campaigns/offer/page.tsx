"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Plus, 
  Briefcase, 
  Search, 
  Filter,
  Loader2,
  Target,
  MessageSquare,
  Play,
  ChevronLeft,
  ChevronRight
} from "lucide-react"
import { useOfferStore } from "@/src/stores/offer-store"
import { OfferCard } from "@/components/offer"
import { useBriefs, useDeleteOfferPrompt } from "@/src/features/ai"
import { toast } from "sonner"

export default function OffersPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  // Store
  const { resetOfferCreation } = useOfferStore()

  const deleteOfferPromptMutation = useDeleteOfferPrompt();

  // Fetch briefs with pagination
  const { data: briefsData, isLoading, error } = useBriefs({ page, limit })
  const offers = briefsData?.briefs || []
  const pagination = briefsData?.pagination

  const filteredOffers = offers.filter(offer =>
    offer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    offer.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCreateOffer = async () => {
    setIsCreating(true)
    try {
      // Generate a unique ID without slugs
      const offerId = crypto.randomUUID()
      
      // Reset store for new offer
      resetOfferCreation()
      
      // Preserve query parameters if coming from uploadLead
      const campaignId = searchParams.get('campaignId')
      const fromUploadLead = searchParams.get('fromUploadLead')
      
      let navUrl = `/campaigns/offer/${offerId}/icp`
      if (campaignId && fromUploadLead) {
        navUrl += `?campaignId=${campaignId}&fromUploadLead=true`
      }
      
      // Navigate to ICP step first
      router.push(navUrl)
      
      toast.success("Starting Offer creation...")
    } catch (error) {
      console.error('Failed to create Offer:', error)
      toast.error("Failed to create Offer")
    } finally {
      setIsCreating(false)
    }
  }

  const handleEditOffer = (offerId: string) => {
    // Find the offer data
    const offer = offers.find(o => o.id === offerId)
    if (!offer) {
      toast.error("Offer not found")
      return
    }

    // Load existing offer data into store
    const { loadExistingOffer } = useOfferStore.getState()
    loadExistingOffer({
      id: offer.id,
      name: offer.name,
      description: offer.description || "",
      promptIds: offer.promptIds, // Pass the full prompts array
    })

    // Navigate to ICP step first
    router.push(`/campaigns/offer/${offerId}/icp`)
  }

  const handleDeleteOffer = async (offerId: string) => {
    setDeletingId(offerId);
    try {
      await deleteOfferPromptMutation.mutateAsync(offerId);
    } catch (error) {
      // Error is already handled by the hook's onError
    } finally {
      setDeletingId(null);
    }
  };

  const handleApplyOffer = (offerId: string) => {
    // For now, just show a toast - future implementation will open campaign selection
    toast.info("Apply to Campaign feature coming soon!")
  }

  return (
    <div className="w-full px-2">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl border border-gray-200 bg-gradient-to-br from-yellow-50 to-yellow-100">
            <Briefcase className="h-8 w-8 text-yellow-600" />
          </div>
          <div>
            <h1 className="text-xl font-medium text-gray-900">Offers</h1>
            <p className="text-gray-600 mt-1">
              Create reusable campaign templates with ICP data and AI prompts
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
          <div className="flex gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search Offers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>

          <Button 
            onClick={handleCreateOffer}
            disabled={isCreating}
            className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-sm disabled:opacity-50"
          >
            {isCreating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Create Offer
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <Briefcase className="h-16 w-16 text-red-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-red-900 mb-2">Error loading Offers</h3>
          <p className="text-red-600 mb-6">
            {error?.message || "Failed to load offers. Please try again."}
          </p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      ) : filteredOffers.length === 0 ? (
        <div className="text-center py-12">
          <Briefcase className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? "No Offers found" : "No Offers yet"}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm 
              ? "Try adjusting your search terms"
              : "Create your first Offer to get started"
            }
          </p>
          {!searchTerm && (
            <Button onClick={handleCreateOffer} disabled={isCreating}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Offer
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Offers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOffers.map((offer) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                onEdit={handleEditOffer}
                onDelete={handleDeleteOffer}
                onApply={handleApplyOffer}
                isDeleting={deletingId === offer.id}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-8 pt-6 border-t">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Items per page:</span>
                  <Select value={limit.toString()} onValueChange={(value) => setLimit(Number(value))}>
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <span className="text-sm text-gray-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page === pagination.totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

