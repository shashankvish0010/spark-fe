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

import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Mail, Clock, GitBranch, Save, Play, Trash2, Settings, Zap, Edit, Loader2, ChevronLeft, ChevronRight, Eye, EyeOff, ZoomIn, ZoomOut, RotateCcw } from "lucide-react"
import { CampaignPayload } from "@/src/types/campaign"
import { 
  convertVisualSequencerToPayload, 
  convertPayloadToVisualSequencer,
  loadCampaignFromDatabase 
} from "@/src/utils/campaign"
import { useCreateCampaignSequence, useCreateSequence, useCreateUserScripts } from "@/src/features/campaigns/hooks"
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
  type: "trigger" | "action"
  channel?: "email" | "linkedin" | "sms"
  position: Position
  data: {
    title: string
    description?: string
    subject?: string
    message?: string
    messageId?: string
    messageType?: "custom"
    messageFormat?: "html" | "text"
    aiPrompt?: string
    aiResponse?: string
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
        title: "Trigger",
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
      type: "action",
      channel: "email",
      position: { x: 500, y: 100 },
      data: {
        title: "Follow-up Email",
        subject: "Did you see our guide?",
        message: "Hi {{firstname}}, I noticed you haven't opened our email...",
        messageType: "custom",
        messageFormat: "html",
      },
    },
  ],
  connections: [
    { id: "conn_1", source: "node_1", target: "node_2", delay: 0, delayUnit: "minutes" },
    { id: "conn_2", source: "node_2", target: "node_3", delay: 2, delayUnit: "days" },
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

  
  // Zoom state
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const [lastPanPoint, setLastPanPoint] = useState({ x: 0, y: 0 })
  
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

  // Check for non-sequential node IDs and suggest normalization
  useEffect(() => {
    if (selectedSequencer.nodes.length > 0) {
      const hasNonSequentialIds = selectedSequencer.nodes.some(node => {
        const match = node.id.match(/^node_(\d+)$/)
        if (!match) return false
        const nodeNumber = parseInt(match[1])
        return nodeNumber > 1000 // Arbitrary threshold for non-sequential IDs
      })
      
      if (hasNonSequentialIds) {
        console.warn('⚠️ Non-sequential node IDs detected. Use the "Fix IDs" button to normalize.')
        // Optionally show a toast notification
        toast.warning('Non-sequential node IDs detected. Use "Fix IDs" button to normalize.', {
          duration: 5000,
          action: {
            label: 'Fix Now',
            onClick: () => normalizeNodeIds()
          }
        })
      }
    }
  }, [selectedSequencer.nodes])

  // Save sequence function - handles both campaign and standalone modes
  const handleSaveSequence = async () => {
    return handleSaveSequenceWithSequencer(selectedSequencer)
  }

  const handleSaveSequenceWithSequencer = async (sequencer: VisualSequencer) => {
    try {
      setIsSaving(true)
      
      // Check if we should auto-normalize IDs before saving
      const hasNonSequentialIds = sequencer.nodes.some(node => {
        const match = node.id.match(/^node_(\d+)$/)
        if (!match) return false
        const nodeNumber = parseInt(match[1])
        return nodeNumber > 1000 // Arbitrary threshold for non-sequential IDs
      })
      
      let sequencerToSave = sequencer
      
      // Auto-normalize if non-sequential IDs are detected
      if (hasNonSequentialIds) {
        console.log('🔧 Auto-normalizing node IDs before saving...')
        
        // Create a temporary sequencer with normalized IDs
        const nodes = [...sequencer.nodes]
        const connections = [...sequencer.connections]
        
        // Create a mapping from old IDs to new sequential IDs
        const idMapping = new Map<string, string>()
        let nodeCounter = 1
        
        // Sort nodes by type (trigger first) and then by position
        const sortedNodes = nodes.sort((a, b) => {
          if (a.type === 'trigger' && b.type !== 'trigger') return -1
          if (a.type !== 'trigger' && b.type === 'trigger') return 1
          return a.position.x - b.position.x
        })
        
        // Create new nodes with sequential IDs
        const normalizedNodes = sortedNodes.map(node => {
          const newId = `node_${nodeCounter}`
          idMapping.set(node.id, newId)
          nodeCounter++
          
          return {
            ...node,
            id: newId
          }
        })
        
        // Update connections with new IDs
        const normalizedConnections = connections.map(connection => {
          const newSource = idMapping.get(connection.source) || connection.source
          const newTarget = idMapping.get(connection.target) || connection.target
          
          return {
            ...connection,
            id: `conn_${newSource}_${newTarget}`,
            source: newSource,
            target: newTarget
          }
        })
        
        sequencerToSave = {
          ...sequencer,
          nodes: normalizedNodes,
          connections: normalizedConnections
        }
        
        // Update the UI to reflect the normalized IDs
        setSelectedSequencer(sequencerToSave)
        setInitialSequencerState(JSON.parse(JSON.stringify(sequencerToSave)))
        
        toast.success('Node IDs automatically normalized before saving')
      }
      
      // Debug: Log the sequencer being converted
      console.log('🔍 Converting sequencer with name:', sequencerToSave.name)
      console.log('🔍 Full sequencer object:', sequencerToSave)
      
      // Convert visual sequencer to database payload
      const payload = convertVisualSequencerToPayload(sequencerToSave)
      
      // Debug: Log the payload name
      console.log('🔍 Payload name:', payload.name)
      console.log('🔍 Full payload object:', payload)
      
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
      setInitialSequencerState(JSON.parse(JSON.stringify(sequencer))) // Update initial state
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
    
    // Debug: Log the current state
    console.log('🔍 Current selectedSequencer name:', selectedSequencer.name)
    console.log('🔍 Modal sequenceName:', sequenceName)
    
    // Create updated sequencer with new name
    const updatedSequencer = {
      ...selectedSequencer,
      name: sequenceName.trim()
    }
    
    // Debug: Log the updated sequencer
    console.log('🔍 Updated sequencer name:', updatedSequencer.name)
    console.log('🔍 Full updated sequencer:', updatedSequencer)
    
    // Update state immediately
    setSelectedSequencer(updatedSequencer)
    
    // Close modal and save with updated sequencer
    setIsSaveModalOpen(false)
    setSequenceName("")
    
    // Use the updatedSequencer directly to ensure we have the correct name
    console.log('🔍 About to call handleSaveSequenceWithSequencer with:', updatedSequencer.name)
    handleSaveSequenceWithSequencer(updatedSequencer)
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

  // AI Generation function - REMOVED
  // const generateAIMessage = async (prompt: string, channel: string) => {
  //   // This function has been removed as AI generation is no longer supported
  // }

  // const handleGenerateAI = async () => {
  //   // This function has been removed as AI generation is no longer supported
  // }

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
    
    const { message, subject } = selectedNode.data
    const { channel } = selectedNode
    
    if (!message) {
      console.error('No message to save')
      return
    }
    
    try {
      setIsSavingScript(true)
      
      const result = await createUserScriptsMutation.mutateAsync({
        message,
        messageType: 'custom',
        messageFormat: 'text',
        channel: channel as any,
        subject
      })
      
      updateNodeData('messageId', result.data.messageId)
      updateNodeData('messageFormat', 'text')
      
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

  // Function to generate sequential node IDs
  const generateNextNodeId = () => {
    const existingNodes = selectedSequencer.nodes
    let nextNumber = 1
    
    // Find the highest node number from sequential IDs
    for (const node of existingNodes) {
      const match = node.id.match(/^node_(\d+)$/)
      if (match) {
        const nodeNumber = parseInt(match[1])
        if (nodeNumber >= nextNumber) {
          nextNumber = nodeNumber + 1
        }
      }
    }
    
    // If we have non-sequential IDs (like node_1756287713256), 
    // we should suggest normalizing first
    const hasNonSequentialIds = existingNodes.some(node => {
      const match = node.id.match(/^node_(\d+)$/)
      if (!match) return false
      const nodeNumber = parseInt(match[1])
      return nodeNumber > 1000 // Arbitrary threshold for non-sequential IDs
    })
    
    if (hasNonSequentialIds) {
      console.warn('⚠️ Non-sequential node IDs detected. Consider using the "Fix IDs" button to normalize.')
    }
    
    return `node_${nextNumber}`
  }

  // Function to normalize node IDs to be sequential
  const normalizeNodeIds = () => {
    const nodes = [...selectedSequencer.nodes]
    const connections = [...selectedSequencer.connections]
    
    // Create a mapping from old IDs to new sequential IDs
    const idMapping = new Map<string, string>()
    let nodeCounter = 1
    
    // Sort nodes by type (trigger first) and then by position
    const sortedNodes = nodes.sort((a, b) => {
      if (a.type === 'trigger' && b.type !== 'trigger') return -1
      if (a.type !== 'trigger' && b.type === 'trigger') return 1
      return a.position.x - b.position.x
    })
    
    // Create new nodes with sequential IDs
    const normalizedNodes = sortedNodes.map(node => {
      const newId = `node_${nodeCounter}`
      idMapping.set(node.id, newId)
      nodeCounter++
      
      return {
        ...node,
        id: newId
      }
    })
    
    // Update connections with new IDs
    const normalizedConnections = connections.map(connection => {
      const newSource = idMapping.get(connection.source) || connection.source
      const newTarget = idMapping.get(connection.target) || connection.target
      
      return {
        ...connection,
        id: `conn_${newSource}_${newTarget}`,
        source: newSource,
        target: newTarget
      }
    })
    
    // Update the sequencer
    setSelectedSequencer(prev => ({
      ...prev,
      nodes: normalizedNodes,
      connections: normalizedConnections
    }))
    
    // Update initial state to track changes
    setInitialSequencerState(JSON.parse(JSON.stringify({
      ...selectedSequencer,
      nodes: normalizedNodes,
      connections: normalizedConnections
    })))
    
    toast.success('Node IDs normalized to sequential order')
  }

  const handleCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (!draggedNodeType || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const newNode: SequencerNode = {
      id: generateNextNodeId(),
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
    
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      const adjustedX = (e.clientX - rect.left - pan.x) / zoom
      const adjustedY = (e.clientY - rect.top - pan.y) / zoom
      
      setDragOffset({
        x: adjustedX - node.position.x,
        y: adjustedY - node.position.y,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggingNodeId && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      const adjustedX = (e.clientX - rect.left - pan.x) / zoom
      const adjustedY = (e.clientY - rect.top - pan.y) / zoom
      
      setSelectedSequencer((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) =>
          n.id === draggingNodeId
            ? { ...n, position: { x: adjustedX - dragOffset.x, y: adjustedY - dragOffset.y } }
            : n
        ),
      }));
    }
  };

  const handleMouseUp = () => {
    setDraggingNodeId(null)
    setIsPanning(false)
  }

  // Zoom control functions
  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3))
  }

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 0.25))
  }

  const handleResetZoom = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) { // Middle mouse or Alt + Left click
      e.preventDefault()
      setIsPanning(true)
      setLastPanPoint({ x: e.clientX, y: e.clientY })
    }
  }

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    // Handle panning
    if (isPanning) {
      const deltaX = e.clientX - lastPanPoint.x
      const deltaY = e.clientY - lastPanPoint.y
      setPan(prev => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY
      }))
      setLastPanPoint({ x: e.clientX, y: e.clientY })
    }
    
    // Handle node dragging
    handleMouseMove(e)
    
    // Handle connection drawing with zoom/pan compensation
    if (connectingFromNodeId && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      const adjustedX = (e.clientX - rect.left - pan.x) / zoom
      const adjustedY = (e.clientY - rect.top - pan.y) / zoom
      setMousePosition({ x: adjustedX, y: adjustedY })
    }
  }

  const handleCanvasWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      // Only prevent default and handle zoom when cursor is over the canvas
      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect()
        const isOverCanvas = e.clientX >= rect.left && e.clientX <= rect.right && 
                           e.clientY >= rect.top && e.clientY <= rect.bottom
        
        if (isOverCanvas) {
          e.preventDefault()
          const delta = e.deltaY > 0 ? -0.1 : 0.1
          setZoom(prev => Math.max(0.25, Math.min(3, prev + delta)))
        }
      }
    }
  }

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
          {/* Normalize Node IDs button */}
          <Button 
            variant="outline" 
            onClick={normalizeNodeIds}
            disabled={isSaving}
            className="min-w-[120px] text-orange-600 border-orange-200 hover:bg-orange-50"
            title="Fix node numbering to be sequential (node_1, node_2, etc.)"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Fix IDs
          </Button>
          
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
                onChange={(e) => {
                  console.log('🔍 Input changed to:', e.target.value)
                  setSequenceName(e.target.value)
                }}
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
          {/* Zoom Controls */}
          <div className="absolute top-4 right-4 z-50 flex flex-col items-end space-y-2">
            <div className="flex items-center space-x-2 bg-white rounded-lg shadow-lg border p-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleZoomOut}
                disabled={zoom <= 0.25}
                className="h-8 w-8 p-0"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <div className="px-2 text-sm font-medium min-w-[60px] text-center">
                {Math.round(zoom * 100)}%
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleZoomIn}
                disabled={zoom >= 3}
                className="h-8 w-8 p-0"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetZoom}
                className="h-8 w-8 p-0"
                title="Reset Zoom"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div
            ref={canvasRef}
            className="w-full h-full bg-gray-25 relative"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleCanvasDrop}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={(e) => {
              handleMouseUp();
              if (connectingFromNodeId) {
                setConnectingFromNodeId(null);
                setMousePosition(null);
              }
            }}
            onMouseDown={handleCanvasMouseDown}
            onWheel={handleCanvasWheel}
          >
            {/* Transform container for zoom and pan */}
            <div 
              className="absolute inset-0 origin-top-left"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: '0 0'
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
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                      <span className="text-gray-600">Custom Message</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Only custom messages are supported</p>
                  </div>

                  <div>
                    <Label htmlFor="message">Message</Label>
                    <div className="mt-1">
                      <Textarea
                        id="message"
                        value={selectedNode.data.message || ""}
                        onChange={(e) => updateNodeData("message", e.target.value)}
                        className="min-h-[120px]"
                        placeholder="Enter your message content..."
                      />
                    </div>
                    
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



              <div className="pt-4 border-t">
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setSelectedSequencer((prev) => {
                      const updatedSequencer = {
                        ...prev,
                        nodes: prev.nodes.filter((n) => n.id !== selectedNode.id),
                        connections: prev.connections.filter(
                          (c) => c.source !== selectedNode.id && c.target !== selectedNode.id
                        ),
                      };
                      
                      // Check if we should suggest renormalizing IDs after deletion
                      const hasGaps = updatedSequencer.nodes.some((node, index) => {
                        const match = node.id.match(/^node_(\d+)$/)
                        if (!match) return false
                        const nodeNumber = parseInt(match[1])
                        return nodeNumber !== index + 1
                      });
                      
                      if (hasGaps) {
                        // Show a toast suggesting to normalize IDs
                        setTimeout(() => {
                          toast.info('Node IDs have gaps after deletion. Use "Fix IDs" to renumber sequentially.', {
                            duration: 4000,
                            action: {
                              label: 'Fix Now',
                              onClick: () => normalizeNodeIds()
                            }
                          })
                        }, 500);
                      }
                      
                      return updatedSequencer;
                    });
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
