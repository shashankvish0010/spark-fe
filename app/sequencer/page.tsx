"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { RichTextEditor, HTMLPreview, textToHTML } from "@/components/ui/rich-text-editor"
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Mail, Clock, GitBranch, Save, Play, Trash2, Settings, Zap, Bot, Edit, Loader2, ChevronLeft, ChevronRight, Eye, EyeOff } from "lucide-react"
import { CampaignPayload } from "@/src/types/campaign"
import { 
  convertVisualSequencerToPayload, 
  convertPayloadToVisualSequencer,
  loadCampaignFromDatabase 
} from "@/src/utils/campaign"
import { useCreateCampaignSequence, useCreateSequence, useCreateUserScripts, useGenerateAI } from "@/src/features/campaigns/hooks"
import { useSearchParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { useConfirmationDialog } from "@/components/ui/confirmation-dialog"

// Types for visual sequencer
interface Position {
  x: number
  y: number
}

interface SequencerNode {
  id: string
  type: "trigger" | "action" | "condition" | "delay"
  channel?: "email" | "linkedin" | "sms"
  position: Position
  data: {
    title: string
    description?: string
    subject?: string
    message?: string
    messageId?: string
    messageType?: "custom" | "ai_generated"
    messageFormat?: "html" | "text"
    aiPrompt?: string
    aiResponse?: string
    delay?: number
    delayUnit?: "minutes" | "hours" | "days"
    condition?: string
  }
}

interface Connection {
  id: string
  source: string
  target: string
  delay?: number
  delayUnit?: "minutes" | "hours" | "days"
}

interface VisualSequencer {
  id: string
  name: string
  description: string
  nodes: SequencerNode[]
  connections: Connection[]
  isActive: boolean
}

// Node types for the sidebar
const nodeTypes = [
  {
    type: "trigger",
    title: "Trigger",
    description: "Start point for your sequence",
    icon: <Zap className="h-5 w-5" />,
    color: "bg-green-100 border-green-200 text-green-700",
  },
  {
    type: "action",
    title: "Send Message",
    description: "Send email, LinkedIn, or SMS",
    icon: <Mail className="h-5 w-5" />,
    color: "bg-blue-100 border-blue-200 text-blue-700",
  },
  {
    type: "condition",
    title: "Condition",
    description: "Branch based on user behavior",
    icon: <GitBranch className="h-5 w-5" />,
    color: "bg-purple-100 border-purple-200 text-purple-700",
  },
  {
    type: "delay",
    title: "Wait",
    description: "Add a delay before next step",
    icon: <Clock className="h-5 w-5" />,
    color: "bg-orange-100 border-orange-200 text-orange-700",
  },
]

// Mock data
const mockSequencer: VisualSequencer = {
  id: "seq_1",
  name: "Lead Nurture Sequence",
  description: "Automated lead nurturing workflow",
  isActive: true,
  nodes: [
    {
      id: "node_1",
      type: "trigger",
      position: { x: 100, y: 100 },
      data: {
        title: "Lead Magnet Download",
        description: "Triggered when someone downloads our guide",
      },
    },
    {
      id: "node_2",
      type: "action",
      channel: "email",
      position: { x: 300, y: 100 },
      data: {
        title: "Welcome Email",
        subject: "Welcome to Wealth Tree",
        message: "Hi {{firstname}}, Thanks for downloading our guide...",
        messageType: "custom",
        messageFormat: "html",
      },
    },
    {
      id: "node_3",
      type: "condition",
      position: { x: 500, y: 100 },
      data: {
        title: "Email Opened?",
        condition: "email_opened",
      },
    },
    {
      id: "node_4",
      type: "action",
      channel: "email",
      position: { x: 400, y: 250 },
      data: {
        title: "Follow-up Email",
        subject: "Did you see our guide?",
        message: "Hi {{firstname}}, I noticed you haven't opened our email...",
        messageType: "custom",
        messageFormat: "html",
      },
    },
    {
      id: "node_5",
      type: "action",
      channel: "email",
      position: { x: 600, y: 250 },
      data: {
        title: "Next Steps Email",
        subject: "Ready for the next step?",
        message: "Hi {{firstname}}, Since you're engaged, let's talk about...",
        messageType: "custom",
        messageFormat: "html",
      },
    },
  ],
  connections: [
    { id: "conn_1", source: "node_1", target: "node_2", delay: 0, delayUnit: "minutes" },
    { id: "conn_2", source: "node_2", target: "node_3", delay: 2, delayUnit: "days" },
    { id: "conn_3", source: "node_3", target: "node_4", delay: 1, delayUnit: "days" },
    { id: "conn_4", source: "node_3", target: "node_5", delay: 0, delayUnit: "minutes" },
  ],
}

export default function SequencerPage() {
  const [activeTab, setActiveTab] = useState("editor")
  const [selectedSequencer, setSelectedSequencer] = useState<VisualSequencer>(mockSequencer)
  const [selectedNode, setSelectedNode] = useState<SequencerNode | null>(null)
  const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null)
  const [draggedNodeType, setDraggedNodeType] = useState<string | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [connectionStart, setConnectionStart] = useState<string | null>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [connectingFromNodeId, setConnectingFromNodeId] = useState<string | null>(null)
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [lastSavedPayload, setLastSavedPayload] = useState<CampaignPayload | null>(null)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isSavingScript, setIsSavingScript] = useState(false)
  const [messageFormat, setMessageFormat] = useState<"html" | "text">("html")
  const [showPreview, setShowPreview] = useState(false)
  
  // New state for change tracking and modals
  const [hasChanges, setHasChanges] = useState(false)
  const [initialSequencerState, setInitialSequencerState] = useState<VisualSequencer | null>(null)
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false)
  const [sequenceName, setSequenceName] = useState("")
  const [isActivateModalOpen, setIsActivateModalOpen] = useState(false)
  
  // Get campaign ID from URL params
  const campaignId = useSearchParams().get('campaignId')
  const router = useRouter()
  
  // Confirmation dialog hook
  const { openDialog, ConfirmationDialogComponent } = useConfirmationDialog()
  
  // Conditionally use hooks based on whether we have a campaign ID
  const createCampaignSequenceMutation = useCreateCampaignSequence()
  const createStandaloneSequenceMutation = useCreateSequence()
  const createUserScriptsMutation = useCreateUserScripts()
  const generateAIMessageMutation = useGenerateAI()

  console.log('Sequencer mode:', campaignId ? 'Campaign Sequence' : 'Standalone Sequence')
  console.log(selectedSequencer)

  // Initialize initial state for change tracking
  useEffect(() => {
    if (!initialSequencerState) {
      setInitialSequencerState(JSON.parse(JSON.stringify(selectedSequencer)))
    }
  }, [initialSequencerState, selectedSequencer])

  // Track changes by comparing current state with initial state
  useEffect(() => {
    if (initialSequencerState) {
      const currentState = JSON.stringify(selectedSequencer)
      const initialState = JSON.stringify(initialSequencerState)
      const hasChangesMade = currentState !== initialState
      setHasChanges(hasChangesMade)
    }
  }, [selectedSequencer, initialSequencerState])

  // Initialize sequence name when modal opens
  useEffect(() => {
    if (isSaveModalOpen && !sequenceName) {
      setSequenceName(selectedSequencer.name || "")
    }
  }, [isSaveModalOpen, sequenceName, selectedSequencer.name])

  // Save sequence function - handles both campaign and standalone modes
  const handleSaveSequence = async () => {
    try {
      setIsSaving(true)
      
      // Convert visual sequencer to database payload
      const payload = convertVisualSequencerToPayload(selectedSequencer)
      
      if (campaignId) {
        // Mode 1: Save as part of campaign sequence
        console.log('💾 Saving campaign sequence for campaign:', campaignId)
        await createCampaignSequenceMutation.mutateAsync({
          id: campaignId,
          name: payload.name,
          description: payload.description,
          payload: {
            steps: payload.steps,
            config: payload.config
          }
        })
        
        console.log('✅ Campaign sequence saved successfully!')
        toast.success('Campaign sequence saved! Redirecting to next step...')
        
        // Redirect to step 4 of campaign creation
        router.push(`/campaigns/create/configuration/${campaignId}`)
      } else {
        // Mode 2: Save as standalone sequence
        console.log('💾 Saving standalone sequence')
        const result = await createStandaloneSequenceMutation.mutateAsync({
          name: payload.name,
          description: payload.description,
          payload: {
            steps: payload.steps,
            config: payload.config
          }
        })

        const sequenceId = result.data.id
        
        console.log('✅ Standalone sequence saved successfully!')
        toast.success('Sequence saved successfully!')
        
        // For standalone mode, don't redirect - stay on sequencer
        // Only redirect if we're in campaign mode
        if (campaignId) {
          router.push(`/campaigns/create?sequenceId=${sequenceId}`)
        }
      }
      
      setLastSavedPayload(payload)
      setHasChanges(false) // Reset changes after successful save
      setInitialSequencerState(JSON.parse(JSON.stringify(selectedSequencer))) // Update initial state
    } catch (error) {
      console.error('❌ Error saving sequence:', error)
      
      // Show context-aware error message
      const errorMessage = campaignId 
        ? 'Failed to save campaign sequence. Please try again.'
        : 'Failed to save standalone sequence. Please try again.'
      
      toast.error(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  // Handle Save and Continue with modal
  const handleSaveAndContinue = () => {
    if (!sequenceName.trim()) {
      toast.error('Please enter a sequence name')
      return
    }
    
    // Update sequencer name before saving
    setSelectedSequencer(prev => ({
      ...prev,
      name: sequenceName.trim()
    }))
    
    // Close modal and save
    setIsSaveModalOpen(false)
    setSequenceName("")
    handleSaveSequence()
  }

  // Handle Activate button - auto-save first then open campaign creation modal
  const handleActivate = async () => {
    if (!hasChanges) {
      toast.error('Please make changes to the sequencer before activating')
      return
    }
    
    // Show confirmation dialog
    openDialog({
      title: "Activate Sequence",
      message: "This will save your sequence and create a new campaign. Are you sure you want to proceed?",
      confirmText: "Create Campaign",
      cancelText: "Cancel",
      variant: "info",
      showIcon: true,
      onConfirm: async () => {
        try {
          // First, save the sequence to get the sequenceId
          setIsSaving(true)
          
          const payload = convertVisualSequencerToPayload(selectedSequencer)
          
          // Save as standalone sequence first
          const result = await createStandaloneSequenceMutation.mutateAsync({
            name: payload.name,
            description: payload.description,
            payload: {
              steps: payload.steps,
              config: payload.config
            }
          })
          
          // Get the sequence ID from the response
          const sequenceId = result.data.id
          
          console.log('✅ Sequence saved with ID:', sequenceId)
          toast.success('Sequence saved! Creating campaign...')
          
          // Reset changes after successful save
          setHasChanges(false)
          setInitialSequencerState(JSON.parse(JSON.stringify(selectedSequencer)))
          
          // Now redirect to campaign creation with sequenceId
          router.push(`/campaigns/create?sequenceId=${sequenceId}`)
          
        } catch (error) {
          console.error('❌ Error saving sequence for activation:', error)
          toast.error('Failed to save sequence. Please try again.')
        } finally {
          setIsSaving(false)
        }
      }
    })
  }

  // AI Generation function
  const generateAIMessage = async (prompt: string, channel: string) => {
    try {
      const channelType = channel === "linkedin" ? "linkedin" : channel === "sms" ? "message" : "email"
      
      console.log('🔵 [FRONTEND] Calling AI generate API:', {
        channelType,
        prompt: prompt.substring(0, 100) + (prompt.length > 100 ? '...' : '')
      })
      
      const response = await generateAIMessageMutation.mutateAsync({
        message: prompt,
        channel: channelType,
        tone: "Professional",
        leadData: {
          firstName: "{{first_name}}",
          lastName: "{{last_name}}",
          company: "{{company}}",
          title: "{{title}}",
          industry: "{{industry}}"
        }
      })

      console.log('✅ [FRONTEND] AI generate success:', {
        hasResponse: !!response.response,
        responseLength: response.response?.length
      })
      
      return response.response || "Generated message content"
    } catch (error) {
      console.error('❌ [FRONTEND] AI Generation Error:', error)
      return "Error generating AI message. Please try again or use custom message."
    }
  }

  const handleGenerateAI = async () => {
    if (!selectedNode || !selectedNode.data.aiPrompt || !selectedNode.channel) return
    
    const aiResponse = await generateAIMessage(selectedNode.data.aiPrompt, selectedNode.channel)
    
    // Convert plain text response to HTML format
    const htmlResponse = messageFormat === "html" ? textToHTML(aiResponse) : aiResponse
    
    setSelectedNode((prev) =>
      prev ? { ...prev, data: { ...prev.data, aiResponse: htmlResponse, message: htmlResponse } } : null
    )
    
    setSelectedSequencer((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === selectedNode.id
          ? { ...n, data: { ...n.data, aiResponse: htmlResponse, message: htmlResponse } }
          : n
      ),
    }))
  }

  const updateNodeData = (field: string, value: any) => {
    if (!selectedNode) return
    
    setSelectedNode((prev) =>
      prev ? { ...prev, data: { ...prev.data, [field]: value } } : null
    )
    
    setSelectedSequencer((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === selectedNode.id
          ? { ...n, data: { ...n.data, [field]: value } }
          : n
      ),
    }))
  }

  const handleSaveScript = async () => {
    if (!selectedNode || selectedNode.type !== 'action') return
    
    const { message, subject, messageType } = selectedNode.data
    const { channel } = selectedNode
    
    if (!message) {
      console.error('No message to save')
      return
    }
    
    try {
      setIsSavingScript(true)
      
      // Map messageType to backend expected values
      const backendMessageType = messageType === 'ai_generated' ? 'ai' : 'custom'
      
      const result = await createUserScriptsMutation.mutateAsync({
        message,
        messageType: backendMessageType as 'custom' | 'ai',
        messageFormat: messageFormat,
        channel: channel as any,
        subject
      })
      
      updateNodeData('messageId', result.data.messageId)
      updateNodeData('messageFormat', messageFormat)
      
      updateNodeData('message', '')
      
    } catch (error) {
      console.error('Error saving script:', error)
    } finally {
      setIsSavingScript(false)
    }
  }

  const handleNodeDragStart = (nodeType: string) => {
    setDraggedNodeType(nodeType)
  }

  const handleCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (!draggedNodeType || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const newNode: SequencerNode = {
      id: `node_${Date.now()}`,
      type: draggedNodeType as any,
      position: { x: x - 75, y: y - 40 }, // Center the node on cursor
      data: {
        title: nodeTypes.find((nt) => nt.type === draggedNodeType)?.title || "New Node",
        messageType: draggedNodeType === "action" ? "custom" : undefined,
      },
    }

    setSelectedSequencer((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }))

    setDraggedNodeType(null)
  }

  const handleNodeClick = (node: SequencerNode) => {
    setSelectedNode(node)
    setSelectedConnection(null)
  }

  const handleConnectionClick = (connection: Connection) => {
    setSelectedConnection(connection)
    setSelectedNode(null)
  }

  const getNodeIcon = (node: SequencerNode) => {
    return nodeTypes.find((nt) => nt.type === node.type)?.icon || <Mail className="h-4 w-4" />
  }

  const getNodeColor = (node: SequencerNode) => {
    return nodeTypes.find((nt) => nt.type === node.type)?.color || "bg-gray-100 border-gray-200 text-gray-700"
  }

  const renderConnection = (connection: Connection) => {
    const sourceNode = selectedSequencer.nodes.find((n) => n.id === connection.source)
    const targetNode = selectedSequencer.nodes.find((n) => n.id === connection.target)

    if (!sourceNode || !targetNode) return null

    const startX = sourceNode.position.x + 75 // Half node width
    const startY = sourceNode.position.y + 40 // Half node height
    const endX = targetNode.position.x + 75
    const endY = targetNode.position.y + 40

    const midX = (startX + endX) / 2
    const midY = (startY + endY) / 2

    return (
      <g key={connection.id}>
        {/* Connection line */}
        <path
          d={`M ${startX} ${startY} Q ${midX} ${startY} ${midX} ${midY} Q ${midX} ${endY} ${endX} ${endY}`}
          stroke="#e5e7eb"
          strokeWidth="2"
          fill="none"
          className="hover:stroke-yellow-400 cursor-pointer"
          onClick={() => handleConnectionClick(connection)}
        />

        {/* Arrow head */}
        <polygon
          points={`${endX - 8},${endY - 4} ${endX},${endY} ${endX - 8},${endY + 4}`}
          fill="#e5e7eb"
          className="hover:fill-yellow-400"
        />

        {/* Delay indicator */}
        {connection.delay && connection.delay > 0 && (
          <g>
            <circle
              cx={midX}
              cy={midY}
              r="12"
              fill="white"
              stroke="#f59e0b"
              strokeWidth="2"
              className="cursor-pointer"
              onClick={() => handleConnectionClick(connection)}
            />
            <text
              x={midX}
              y={midY + 4}
              textAnchor="middle"
              className="text-xs font-medium fill-yellow-600 pointer-events-none"
            >
              {connection.delay}
              {connection.delayUnit?.charAt(0)}
            </text>
          </g>
        )}
      </g>
    )
  }

  const handleNodeMouseDown = (e: React.MouseEvent, node: SequencerNode) => {
    e.stopPropagation();
    setDraggingNodeId(node.id);
    setDragOffset({
      x: e.clientX - node.position.x,
      y: e.clientY - node.position.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggingNodeId) {
      setSelectedSequencer((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) =>
          n.id === draggingNodeId
            ? { ...n, position: { x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y } }
            : n
        ),
      }));
    }
  };

  const handleMouseUp = () => {
    setDraggingNodeId(null);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between py-4 border-b bg-white">
        <div>
          <h1 className="text-xl font-semibold">
            Visual Sequencer
            {campaignId && (
              <span className="text-sm font-normal text-blue-600">
                (Campaign Mode)
              </span>
            )}
          </h1>
          <div className="text-gray-500">
            {campaignId 
              ? `Creating sequence for campaign • ${selectedSequencer.name} • Will redirect to step 4 after save`
              : `Standalone sequence • ${selectedSequencer.name} • Save to create campaigns later`
            }
            {hasChanges && (
              <span className="ml-2 inline-flex items-center gap-1 text-orange-600 bg-orange-50 px-2 py-1 rounded-full text-xs">
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                Unsaved changes
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button 
            variant="outline" 
            onClick={() => setIsSaveModalOpen(true)}
            disabled={!hasChanges || isSaving}
            className="min-w-[140px]"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {campaignId ? 'Save & Continue' : 'Save Sequence'}
              </>
            )}
          </Button>
          
          {/* Only show Activate button when not in campaign mode */}
          {!campaignId && (
            <Button
              onClick={handleActivate}
              disabled={!hasChanges || isSaving}
              className="min-w-[100px] bg-green-600 hover:bg-green-700"
            >
              <Play className="h-4 w-4 mr-2" />
              Activate
            </Button>
          )}
        </div>
      </div>

      {/* Save Modal */}
      <Dialog open={isSaveModalOpen} onOpenChange={setIsSaveModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Save className="h-5 w-5 text-blue-600" />
              {campaignId ? 'Save & Continue' : 'Save Sequence'}
            </DialogTitle>
            <DialogDescription>
              {campaignId 
                ? `Save your sequence and continue to the next step of campaign creation.`
                : selectedSequencer.name 
                  ? `Update the name for "${selectedSequencer.name}" or keep the current name.`
                  : "Give your sequence a name to save it. This will help you identify it later."
              }
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="sequence-name" className="text-sm font-medium">
                Sequence Name *
              </Label>
              <Input
                id="sequence-name"
                value={sequenceName}
                onChange={(e) => setSequenceName(e.target.value)}
                placeholder="Enter a descriptive name for your sequence"
                className="w-full"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && sequenceName.trim()) {
                    handleSaveAndContinue()
                  }
                }}
              />
              <p className="text-xs text-gray-500">
                Choose a name that describes what this sequence does, e.g., "Lead Nurture Sequence" or "Follow-up Campaign"
              </p>
            </div>
            
            {/* Sequence Preview */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Sequence Preview</Label>
              <div className="bg-gray-50 rounded-lg p-3 border">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Nodes:</span>
                    <span className="text-gray-600">{selectedSequencer.nodes.length}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Connections:</span>
                    <span className="text-gray-600">{selectedSequencer.connections.length}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Actions:</span>
                    <span className="text-gray-600">
                      {selectedSequencer.nodes.filter(n => n.type === 'action').length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button 
              variant="outline" 
              onClick={() => {
                setIsSaveModalOpen(false)
                setSequenceName("")
              }}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveAndContinue} 
              disabled={!sequenceName.trim() || isSaving}
              className="w-full sm:w-auto"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {campaignId ? 'Save & Continue' : 'Save Sequence'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Node Types */}
        <div className="w-64 bg-gray-50 border-r p-4 overflow-y-auto">
          <h3 className="font-semibold mb-4">Nodes</h3>
          <div className="space-y-3">
            {nodeTypes.map((nodeType) => (
              <div
                key={nodeType.type}
                draggable
                onDragStart={() => handleNodeDragStart(nodeType.type)}
                className={`p-3 rounded-lg border-2 border-dashed cursor-grab active:cursor-grabbing hover:shadow-md transition-all ${nodeType.color}`}
              >
                <div className="flex items-center space-x-3">
                  {nodeType.icon}
                  <div>
                    <div className="font-medium text-sm">{nodeType.title}</div>
                    <div className="text-xs opacity-75">{nodeType.description}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Canvas */}
        <div className="flex-1 relative overflow-hidden">
          <div
            ref={canvasRef}
            className="w-full h-full bg-gray-25 relative"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleCanvasDrop}
            onMouseMove={(e) => {
              handleMouseMove(e);
              if (connectingFromNodeId && canvasRef.current) {
                const rect = canvasRef.current.getBoundingClientRect();
                setMousePosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
              }
            }}
            onMouseUp={(e) => {
              handleMouseUp();
              if (connectingFromNodeId) {
                setConnectingFromNodeId(null);
                setMousePosition(null);
              }
            }}
          >
            {/* Grid background */}
            <div className="absolute inset-0 opacity-30">
              <svg width="100%" height="100%">
                <defs>
                  <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>
            </div>

            {/* Connections */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <g className="pointer-events-auto">{selectedSequencer.connections.map(renderConnection)}</g>
            </svg>

            {/* Temporary connection line */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-50">
              {connectingFromNodeId && mousePosition && (() => {
                const sourceNode = selectedSequencer.nodes.find(n => n.id === connectingFromNodeId);
                if (!sourceNode) return null;
                const startX = sourceNode.position.x + 144;
                const startY = sourceNode.position.y + 40;
                return (
                  <line
                    x1={startX}
                    y1={startY}
                    x2={mousePosition.x}
                    y2={mousePosition.y}
                    stroke="#f59e0b"
                    strokeWidth="3"
                    strokeDasharray="4"
                  />
                );
              })()}
            </svg>

            {/* Nodes */}
            {selectedSequencer.nodes.map((node) => (
              <div
                key={node.id}
                className={`absolute w-36 h-20 rounded-lg border-2 cursor-pointer transition-all hover:shadow-lg ${getNodeColor(node)} ${
                  selectedNode?.id === node.id ? "ring-2 ring-yellow-400 ring-offset-2" : ""
                }`}
                style={{
                  left: node.position.x,
                  top: node.position.y,
                  cursor: draggingNodeId === node.id ? "grabbing" : "grab",
                }}
                onClick={() => handleNodeClick(node)}
                onMouseDown={(e) => handleNodeMouseDown(e, node)}
                onMouseUp={(e) => {
                  if (connectingFromNodeId && connectingFromNodeId !== node.id) {
                    setSelectedSequencer((prev) => ({
                      ...prev,
                      connections: [
                        ...prev.connections,
                        {
                          id: `conn_${Date.now()}`,
                          source: connectingFromNodeId,
                          target: node.id,
                          delay: 0,
                          delayUnit: "minutes",
                        },
                      ],
                    }));
                  }
                  setConnectingFromNodeId(null);
                  setMousePosition(null);
                }}
              >
                {/* Connection handle */}
                <div
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-yellow-400 rounded-full cursor-crosshair z-10"
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    setConnectingFromNodeId(node.id);
                    setMousePosition({ x: node.position.x + 144, y: node.position.y + 40 });
                  }}
                />
                <div className="p-3 h-full flex flex-col">
                  <div className="flex items-center space-x-2 mb-1">
                    {getNodeIcon(node)}
                    <span className="text-xs font-medium truncate">{node.data.title}</span>
                  </div>
                  {node.data.description && <p className="text-xs opacity-75 line-clamp-2">{node.data.description}</p>}
                  {node.channel && (
                    <Badge variant="secondary" className="text-xs mt-auto self-start">
                      {node.channel}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        <div className={`${isSidebarCollapsed ? 'w-12' : 'w-80'} bg-white border-l transition-all duration-300 ease-in-out overflow-hidden`}>
          <div className="p-4 h-full overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              {!isSidebarCollapsed && <h3 className="font-semibold">Properties</h3>}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="p-2"
                title={isSidebarCollapsed ? "Expand Properties" : "Collapse Properties"}
              >
                {isSidebarCollapsed ? (
                  <ChevronLeft className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            </div>

            {isSidebarCollapsed ? null : (
              <div className="space-y-4">

          {selectedNode && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="node-title">Title</Label>
                <Input
                  id="node-title"
                  value={selectedNode.data.title}
                  onChange={(e) => {
                    setSelectedNode((prev) =>
                      prev
                        ? { ...prev, data: { ...prev.data, title: e.target.value } }
                        : null
                    );
                    setSelectedSequencer((prev) => ({
                      ...prev,
                      nodes: prev.nodes.map((n) =>
                        n.id === selectedNode.id
                          ? { ...n, data: { ...n.data, title: e.target.value } }
                          : n
                      ),
                    }));
                  }}
                />
              </div>

              {selectedNode.type === "action" && (
                <>
                  <div>
                    <Label htmlFor="channel">Channel</Label>
                    <Select value={selectedNode.channel || ""} onValueChange={(value) => {
                      setSelectedNode((prev) =>
                        prev ? { ...prev, channel: value as any } : null
                      );
                      setSelectedSequencer((prev) => ({
                        ...prev,
                        nodes: prev.nodes.map((n) =>
                          n.id === selectedNode.id
                            ? { ...n, channel: value as any }
                            : n
                        ),
                      }));
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select channel" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="linkedin">LinkedIn</SelectItem>
                        <SelectItem value="sms">SMS</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedNode.channel === "email" && (
                    <div>
                      <Label htmlFor="subject">Subject</Label>
                      <Input
                        id="subject"
                        value={selectedNode.data.subject || ""}
                        placeholder="Email subject line"
                        onChange={(e) => {
                          setSelectedNode((prev) =>
                            prev
                              ? { ...prev, data: { ...prev.data, subject: e.target.value } }
                              : null
                          );
                          setSelectedSequencer((prev) => ({
                            ...prev,
                            nodes: prev.nodes.map((n) =>
                              n.id === selectedNode.id
                                ? { ...n, data: { ...n.data, subject: e.target.value } }
                                : n
                            ),
                          }));
                        }}
                      />
                    </div>
                  )}

                  <div>
                    <Label htmlFor="message-type">Message Type</Label>
                    <Select
                      value={selectedNode.data.messageType || "custom"}
                      onValueChange={(value) => updateNodeData("messageType", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select message type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="custom">Custom Message</SelectItem>
                        <SelectItem value="ai_generated">AI Generated</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedNode.data.messageType === "ai_generated" && (
                    <Card className="border-blue-200 bg-blue-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-blue-800 flex items-center gap-2">
                          <Bot className="h-4 w-4" />
                          AI Message Generation
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label htmlFor="ai-prompt" className="text-sm text-blue-700">
                            Prompt for AI
                          </Label>
                          <Textarea
                            id="ai-prompt"
                            value={selectedNode.data.aiPrompt || ""}
                            onChange={(e) => updateNodeData("aiPrompt", e.target.value)}
                            className="mt-1 min-h-[80px] border-blue-200 focus:border-blue-400"
                            placeholder="Describe what kind of message you want AI to generate..."
                          />
                        </div>
                        
                        <Button
                          onClick={handleGenerateAI}
                          disabled={!selectedNode.data.aiPrompt || generateAIMessageMutation.isPending}
                          className="w-full bg-blue-600 hover:bg-blue-700"
                          size="sm"
                        >
                          {generateAIMessageMutation.isPending ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <Bot className="h-4 w-4 mr-2" />
                              Generate Message
                            </>
                          )}
                        </Button>

                        {selectedNode.data.aiResponse && (
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <Label htmlFor="ai-response" className="text-sm text-blue-700">
                                Generated Message
                              </Label>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => updateNodeData("message", selectedNode.data.aiResponse)}
                                className="text-blue-600 hover:text-blue-700 h-auto p-1"
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                Use
                              </Button>
                            </div>
                            {messageFormat === "html" ? (
                              <RichTextEditor
                                value={selectedNode.data.aiResponse}
                                onChange={(value) => updateNodeData("aiResponse", value)}
                                className="min-h-[100px] border-blue-200 focus:border-blue-400"
                                placeholder="AI generated message will appear here..."
                              />
                            ) : (
                              <Textarea
                                id="ai-response"
                                value={selectedNode.data.aiResponse}
                                onChange={(e) => updateNodeData("aiResponse", e.target.value)}
                                className="min-h-[100px] border-blue-200 focus:border-blue-400"
                                placeholder="AI generated message will appear here..."
                              />
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Label htmlFor="message">
                          {selectedNode.data.messageType === "ai_generated" ? "Final Message" : "Message"}
                        </Label>
                        <div className="flex items-center space-x-1">
                          <Button
                            variant={messageFormat === "html" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setMessageFormat("html")}
                            className="h-6 px-2 text-xs"
                          >
                            HTML
                          </Button>
                          <Button
                            variant={messageFormat === "text" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setMessageFormat("text")}
                            className="h-6 px-2 text-xs"
                          >
                            Text
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {selectedNode.data.message && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowPreview(!showPreview)}
                            className="h-auto py-1 px-2"
                          >
                            {showPreview ? <EyeOff className="h-3 w-3 mr-1" /> : <Eye className="h-3 w-3 mr-1" />}
                            {showPreview ? "Hide" : "Preview"}
                          </Button>
                        )}
                      </div>
                    </div>

                    {showPreview && selectedNode.data.message ? (
                      <div className="mt-1">
                        <HTMLPreview 
                          html={selectedNode.data.message} 
                          className="min-h-[120px]"
                        />
                      </div>
                    ) : (
                      <div className="mt-1">
                        {messageFormat === "html" ? (
                          <RichTextEditor
                            value={selectedNode.data.message || ""}
                            onChange={(value) => updateNodeData("message", value)}
                            placeholder={
                              selectedNode.data.messageType === "ai_generated"
                                ? "Your final message (generated or manually edited)"
                                : "Enter your message content..."
                            }
                            className="min-h-[120px]"
                          />
                        ) : (
                          <Textarea
                            id="message"
                            value={selectedNode.data.message || ""}
                            onChange={(e) => updateNodeData("message", e.target.value)}
                            className="min-h-[120px]"
                            placeholder={
                              selectedNode.data.messageType === "ai_generated"
                                ? "Your final message (generated or manually edited)"
                                : "Enter your message content..."
                            }
                          />
                        )}
                      </div>
                    )}

                    {selectedNode.data.messageType === "ai_generated" && (
                      <p className="text-xs text-gray-500 mt-1">
                        You can edit the AI-generated message or write your own
                      </p>
                    )}
                    
                    {/* Save Script Button - Repositioned below the editor */}
                    {selectedNode.data.message && !selectedNode.data.messageId && (
                      <div className="mt-3 flex justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleSaveScript}
                          disabled={isSavingScript}
                          className="px-4 w-full py-2"
                        >
                          {isSavingScript ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Saving Script...
                            </>
                          ) : (
                            <>
                              <Save className="h-4 w-4 mr-2" />
                              Save Script
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                    
                    {selectedNode.data.messageId && (
                      <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-md">
                        <p className="text-xs text-green-700">
                          <strong>Script saved!</strong> Message ID: {selectedNode.data.messageId}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}

              {selectedNode.type === "condition" && (
                <div>
                  <Label htmlFor="condition">Condition</Label>
                  <Select value={selectedNode.data.condition || ""} onValueChange={(value) => {
                    setSelectedNode((prev) =>
                      prev ? { ...prev, data: { ...prev.data, condition: value } } : null
                    );
                    setSelectedSequencer((prev) => ({
                      ...prev,
                      nodes: prev.nodes.map((n) =>
                        n.id === selectedNode.id
                          ? { ...n, data: { ...n.data, condition: value } }
                          : n
                      ),
                    }));
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select condition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email_opened">Email Opened</SelectItem>
                      <SelectItem value="email_clicked">Email Clicked</SelectItem>
                      <SelectItem value="replied">Replied</SelectItem>
                      <SelectItem value="no_response">No Response</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="pt-4 border-t">
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setSelectedSequencer((prev) => ({
                      ...prev,
                      nodes: prev.nodes.filter((n) => n.id !== selectedNode.id),
                      connections: prev.connections.filter(
                        (c) => c.source !== selectedNode.id && c.target !== selectedNode.id
                      ),
                    }));
                    setSelectedNode(null);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Node
                </Button>
              </div>
            </div>
          )}

          {selectedConnection && (
            <div className="space-y-4">
              <h4 className="font-medium">Connection Settings</h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="delay">Delay</Label>
                  <Input 
                    id="delay" 
                    type="number" 
                    value={selectedConnection.delay || 0} 
                    min="0"
                    onChange={(e) => {
                      const delay = parseInt(e.target.value) || 0;
                      setSelectedConnection((prev) =>
                        prev ? { ...prev, delay } : null
                      );
                      setSelectedSequencer((prev) => ({
                        ...prev,
                        connections: prev.connections.map((c) =>
                          c.id === selectedConnection.id
                            ? { ...c, delay }
                            : c
                        ),
                      }));
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="delay-unit">Unit</Label>
                  <Select 
                    value={selectedConnection.delayUnit || "minutes"}
                    onValueChange={(value) => {
                      const delayUnit = value as "minutes" | "hours" | "days";
                      setSelectedConnection((prev) =>
                        prev ? { ...prev, delayUnit } : null
                      );
                      setSelectedSequencer((prev) => ({
                        ...prev,
                        connections: prev.connections.map((c) =>
                          c.id === selectedConnection.id
                            ? { ...c, delayUnit }
                            : c
                        ),
                      }));
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minutes">Minutes</SelectItem>
                      <SelectItem value="hours">Hours</SelectItem>
                      <SelectItem value="days">Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setSelectedSequencer((prev) => ({
                      ...prev,
                      connections: prev.connections.filter((c) => c.id !== selectedConnection.id),
                    }));
                    setSelectedConnection(null);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Connection
                </Button>
              </div>
            </div>
          )}

          {!selectedNode && !selectedConnection && (
            <div className="space-y-6">
              <div className="text-center text-gray-500 py-8">
                <Settings className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Select a node or connection to edit its properties</p>
              </div>
              
              {lastSavedPayload && (
                <Card className="border-blue-200 bg-blue-50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-blue-800 flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Generated Campaign Payload
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-white rounded-md p-3 max-h-96 overflow-auto">
                      <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                        {JSON.stringify(lastSavedPayload, null, 2)}
                      </pre>
                    </div>
                    <div className="mt-3 text-xs text-blue-700">
                      <p><strong>Steps:</strong> {lastSavedPayload.steps.length}</p>
                      <p><strong>Status:</strong> {lastSavedPayload.status}</p>
                      <p><strong>Trigger:</strong> {lastSavedPayload.config.startTrigger}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
              </div>
            )}
          </div>
        </div>
      </div>
      
      <ConfirmationDialogComponent />
    </div>
  )
}
