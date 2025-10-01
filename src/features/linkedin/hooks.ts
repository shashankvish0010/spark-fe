import { useQuery } from '@tanstack/react-query'
import { linkedinCalls, LinkedInConnectResponse } from './calls'
import { toast } from 'sonner'

// Query keys for LinkedIn
export const linkedinKeys = {
  all: ['linkedin'] as const,
  connect: () => [...linkedinKeys.all, 'connect'] as const,
}

// LinkedIn connection query (GET call that initiates redirect)
export const useLinkedInConnect = () => {
  const query = useQuery({
    queryKey: linkedinKeys.connect(),
    queryFn: linkedinCalls.connect,
    enabled: false, // Don't run automatically, only when manually triggered
    retry: false, // Don't retry on failure
    refetchOnWindowFocus: false, // Don't refetch on window focus
  })

  const triggerConnect = () => {
    query.refetch().then((result) => {
      if (result.data) {
        handleConnectResponse(result.data)
      }
    }).catch((error) => {
      console.error('LinkedIn connection error:', error)
      toast.error('Failed to initiate LinkedIn connection. Please try again.')
    })
  }

  const handleConnectResponse = (data: LinkedInConnectResponse) => {
    if (data.success && data.redirectUrl) {
      // Success case - redirect to LinkedIn auth page
      toast.success('Redirecting to LinkedIn authentication...')
      window.location.href = data.redirectUrl
    } else if (data.redirectUrl) {
      // Error case with redirect URL - redirect to error page
      const errorMessage = data.message || data.error || 'LinkedIn connection failed'
      toast.error(errorMessage)
      window.location.href = data.redirectUrl
    } else {
      // Error case without redirect URL - show error message
      const errorMessage = data.message || data.error || 'LinkedIn connection failed'
      toast.error(errorMessage)
    }
  }

  return {
    ...query,
    triggerConnect,
    isConnecting: query.isFetching,
  }
}