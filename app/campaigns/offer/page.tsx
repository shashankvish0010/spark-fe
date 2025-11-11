"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Plus, 
  Sparkles, 
  Search, 
  Filter,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Rocket,
  Zap,
  BriefcaseIcon
} from "lucide-react"
import { useOfferStore } from "@/src/stores/offer-store"
import ModernOfferCard from "@/components/offer/ModernOfferCard"
import { useBriefs, useDeleteOfferPrompt } from "@/src/features/ai"
import { toast } from "sonner"

export default function OffersPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(12)

  // Store
  const { resetOfferCreation } = useOfferStore()

  const deleteOfferPromptMutation = useDeleteOfferPrompt();

  // Check if coming from campaign creation flow
  const campaignId = searchParams.get('campaignId')
  const fromUploadLead = searchParams.get('fromUploadLead')
  const isCampaignMode = !!(campaignId && fromUploadLead)

  // Fetch briefs with pagination
  const { data: briefsData, isLoading, error } = useBriefs({ page, limit })
  const offers = briefsData?.briefs || []
  const pagination = briefsData?.pagination

  const filteredOffers = offers.filter(offer =>
    offer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    offer.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCreateOffer = useCallback(async () => {
    setIsCreating(true)
    try {
      const offerId = crypto.randomUUID()
      
      resetOfferCreation()
      
      const campaignId = searchParams.get('campaignId')
      const fromUploadLead = searchParams.get('fromUploadLead')
      
      let navUrl = `/campaigns/offer/${offerId}/icp`
      if (campaignId && fromUploadLead) {
        navUrl += `?campaignId=${campaignId}&fromUploadLead=true`
      }
      
      router.push(navUrl)
      
      toast.success("Starting Offer creation...")
    } catch (error) {
      console.error('Failed to create Offer:', error)
      toast.error("Failed to create Offer")
    } finally {
      setIsCreating(false)
    }
  }, [router, searchParams, resetOfferCreation])

  // Auto-redirect to create offer if coming from campaign creation flow
  useEffect(() => {
    if (isCampaignMode && !isCreating) {
      handleCreateOffer()
    }
  }, [isCampaignMode, isCreating, handleCreateOffer])

  const handleEditOffer = (offerId: string) => {
    const offer = offers.find(o => o.id === offerId)
    if (!offer) {
      toast.error("Offer not found")
      return
    }

    const { loadExistingOffer } = useOfferStore.getState()
    loadExistingOffer({
      id: offer.id,
      name: offer.name,
      description: offer.description || "",
      promptIds: offer.promptIds,
    })

    router.push(`/campaigns/offer/${offerId}/icp`)
  }

  const handleDeleteOffer = async (offerId: string) => {
    setDeletingId(offerId);
    try {
      await deleteOfferPromptMutation.mutateAsync(offerId);
    } catch (error) {
      // Error handled by hook
    } finally {
      setDeletingId(null);
    }
  };

  const handleApplyOffer = (offerId: string) => {
    toast.info("Apply to Campaign feature coming soon!")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/30 via-white to-yellow-50/30">
      <div className="w-full p-2">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
            <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
                <BriefcaseIcon className="h-8 w-8 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent">
                  Product Offers
                </h1>
                <p className="text-base text-gray-600 mt-1">
                  Reusable AI-powered campaign templates with ICP data and smart prompts
                </p>
              </div>
            </div>

            <Button 
              onClick={handleCreateOffer}
              disabled={isCreating}
              size="lg"
              className="rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {isCreating ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="h-5 w-5 mr-2" />
                  Create New Offer
                </>
              )}
            </Button>
          </div>

          {/* Search and Filter Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Search offers by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 h-12 text-base rounded-xl border-2 focus:border-primary/50"
              />
            </div>
            <Button 
              variant="outline" 
              size="lg"
              className="rounded-xl border-2 hover:border-primary/30 hover:bg-primary/5"
            >
              <Filter className="h-5 w-5 mr-2" />
              Filter
            </Button>
          </motion.div>
        </motion.div>

        {/* Content */}
        {isLoading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-gray-600">Loading your offers...</p>
          </motion.div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 mb-6">
              <Sparkles className="h-10 w-10 text-red-600" />
            </div>
            <h3 className="text-2xl font-bold text-red-900 mb-2">Error Loading Offers</h3>
            <p className="text-red-600 mb-8 max-w-md mx-auto">
              {error?.message || "Failed to load offers. Please try again."}
            </p>
            <Button 
              onClick={() => window.location.reload()}
              size="lg"
              className="rounded-xl"
            >
              Try Again
            </Button>
          </motion.div>
        ) : filteredOffers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20"
          >
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10 mb-4">
              {searchTerm ? (
                <Search className="h-12 w-12 text-primary" />
              ) : (
                <Rocket className="h-12 w-12 text-primary" />
              )}
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-3">
              {searchTerm ? "No Offers Found" : "Ready to Create Your First Offer?"}
            </h3>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              {searchTerm 
                ? "Try adjusting your search terms or create a new offer to get started"
                : "Offers are reusable campaign templates with ICP data and AI prompts. Create one to streamline your outreach campaigns."
              }
            </p>
            
            {!searchTerm && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-8">
                {[
                  { icon: Sparkles, title: "Define ICP", desc: "Target audience profile" },
                  { icon: Zap, title: "AI Prompts", desc: "Smart message templates" },
                  { icon: Rocket, title: "Apply & Launch", desc: "Use in campaigns" },
                ].map((step, index) => (
                  <motion.div
                    key={step.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    className="p-6 rounded-xl bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200"
                  >
                    <step.icon className="h-8 w-8 text-primary mb-3 mx-auto" />
                    <h4 className="font-semibold text-gray-900 mb-1">{step.title}</h4>
                    <p className="text-sm text-gray-600">{step.desc}</p>
                  </motion.div>
                ))}
              </div>
            )}
            
            <Button 
              onClick={handleCreateOffer} 
              disabled={isCreating}
              size="lg"
              className="rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Plus className="h-5 w-5 mr-2" />
              Create Your First Offer
            </Button>
          </motion.div>
        ) : (
          <>
            {/* Offers Grid */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <AnimatePresence mode="popLayout">
                  {filteredOffers.map((offer, index) => (
                    <motion.div
                      key={offer.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <ModernOfferCard
                        offer={offer}
                        onEdit={handleEditOffer}
                        onDelete={handleDeleteOffer}
                        onApply={handleApplyOffer}
                        isDeleting={deletingId === offer.id}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-white rounded-2xl border-2 border-gray-200 shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">Show:</span>
                    <Select value={limit.toString()} onValueChange={(value) => setLimit(Number(value))}>
                      <SelectTrigger className="w-20 rounded-lg">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="12">12</SelectItem>
                        <SelectItem value="24">24</SelectItem>
                        <SelectItem value="48">48</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="h-6 w-px bg-gray-300" />
                  <span className="text-sm text-gray-600">
                    Page <span className="font-semibold text-gray-900">{pagination.page}</span> of <span className="font-semibold text-gray-900">{pagination.totalPages}</span>
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="rounded-xl border-2"
                  >
                    <ChevronLeft className="h-5 w-5 mr-1" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setPage(page + 1)}
                    disabled={page === pagination.totalPages}
                    className="rounded-xl border-2"
                  >
                    Next
                    <ChevronRight className="h-5 w-5 ml-1" />
                  </Button>
                </div>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
