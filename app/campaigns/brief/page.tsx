"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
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
import { useBriefPackStore } from "@/src/stores/brief-pack-store"
import { BriefPackCard } from "@/components/brief-pack"
import { useBriefs } from "@/src/features/ai"
import { toast } from "sonner"

export default function BriefPacksPage() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  // Store
  const { resetBriefPackCreation } = useBriefPackStore()

  // Fetch briefs with pagination
  const { data: briefsData, isLoading, error } = useBriefs({ page, limit })
  const briefPacks = briefsData?.briefs || []
  const pagination = briefsData?.pagination

  const filteredBriefPacks = briefPacks.filter(briefPack =>
    briefPack.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    briefPack.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCreateBriefPack = async () => {
    setIsCreating(true)
    try {
      // Generate a unique ID without slugs
      const briefPackId = crypto.randomUUID()
      
      // Reset store for new brief pack
      resetBriefPackCreation()
      
      // Navigate directly to ICP step
      router.push(`/campaigns/brief/${briefPackId}/icp`)
      
      toast.success("Starting Brief Pack creation...")
    } catch (error) {
      console.error('Failed to create Brief Pack:', error)
      toast.error("Failed to create Brief Pack")
    } finally {
      setIsCreating(false)
    }
  }

  const handleEditBriefPack = (briefPackId: string) => {
    // Find the brief pack data
    const briefPack = briefPacks.find(bp => bp.id === briefPackId)
    if (!briefPack) {
      toast.error("Brief pack not found")
      return
    }

    // Load existing brief data into store
    const { loadExistingBrief } = useBriefPackStore.getState()
    loadExistingBrief({
      id: briefPack.id,
      name: briefPack.name,
      description: briefPack.description || "",
      icpSubmissionId: briefPack.icpSubmissionId,
      promptIds: briefPack.promptIds
    })

    // Navigate to ICP step
    router.push(`/campaigns/brief/${briefPackId}/icp`)
  }

  const handleDeleteBriefPack = async (briefPackId: string) => {
    setDeletingId(briefPackId)
    try {
      // Mock implementation - replace with actual API call when backend is ready
      console.log('Deleting Brief Pack:', briefPackId)
      toast.success("Brief Pack deleted successfully!")
    } catch (error) {
      console.error('Failed to delete Brief Pack:', error)
      toast.error("Failed to delete Brief Pack")
    } finally {
      setDeletingId(null)
    }
  }

  const handleApplyBriefPack = (briefPackId: string) => {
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
            <h1 className="text-xl font-medium text-gray-900">Context Brief Packs</h1>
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
                placeholder="Search Brief Packs..."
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
            onClick={handleCreateBriefPack}
            disabled={isCreating}
            className="yellow-button hover:yellow-button-hover"
          >
            {isCreating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Create Brief Pack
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
          <h3 className="text-lg font-medium text-red-900 mb-2">Error loading Brief Packs</h3>
          <p className="text-red-600 mb-6">
            {error?.message || "Failed to load brief packs. Please try again."}
          </p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      ) : filteredBriefPacks.length === 0 ? (
        <div className="text-center py-12">
          <Briefcase className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? "No Brief Packs found" : "No Brief Packs yet"}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm 
              ? "Try adjusting your search terms"
              : "Create your first Brief Pack to get started"
            }
          </p>
          {!searchTerm && (
            <Button onClick={handleCreateBriefPack} disabled={isCreating}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Brief Pack
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Brief Packs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBriefPacks.map((briefPack) => (
              <BriefPackCard
                key={briefPack.id}
                briefPack={briefPack}
                onEdit={handleEditBriefPack}
                onDelete={handleDeleteBriefPack}
                onApply={handleApplyBriefPack}
                isDeleting={deletingId === briefPack.id}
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
