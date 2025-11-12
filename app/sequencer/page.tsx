"use client"

import type React from "react"
import { useRef, useEffect, useCallback, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { VariableDropdown } from "@/components/VariableDropdown"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@/components/ui/dialog"
import { Mail, Save, Play, Trash2, Zap, Loader2, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, RotateCcw, Settings, AlertCircle, AlertTriangle, CheckCircle, MessageSquare, Clock, Hash, Smartphone, Send } from "lucide-react"
import { LinkedInLogo } from "@/components/logos"
import { CampaignPayload } from "@/src/types/campaign"
import { convertVisualSequencerToPayload } from "@/src/utils/campaign"
import { useGetCampaignSequence, useLeadListHeaders } from "@/src/features/campaigns/hooks"
import { useSearchParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { useConfirmationDialog } from "@/components/ui/confirmation-dialog"
import { mockSequencer, SequencerNode, Connection, VisualSequencer, LINKEDIN_ACTIONS, LinkedInAction } from "./types"
import { ConnectionThread } from "@/components/ConnectionThread"

// Store and hooks
import { useSequencerStore } from "@/src/stores/sequencer-store"
import { useSequencerOperations } from "@/src/hooks/use-sequencer-operations"
import { useCanvasInteractions } from "@/src/hooks/use-canvas-interactions"

const nodeTypes = [
  {
    type: "trigger",
    title: "Trigger",
    description: "Start point for your sequence",
    icon: <Zap className="h-5 w-5" />,
    color: "bg-green-100 border-green-200 text-green-700",
    isClickable: false,
  },
  {
    type: "action",
    title: "Send Message",
    description: "Send email, LinkedIn, or SMS",
    icon: <Mail className="h-5 w-5" />,
    color: "bg-blue-100 border-blue-200 text-blue-700",
    isClickable: false,
  },
  {
    type: "send_inmail",
    title: "Send InMail",
    description: "Send LinkedIn InMail message",
    icon: <LinkedInLogo variant="icon" size={24} />,
    color: "bg-purple-50 border-purple-200 text-purple-700",
    isClickable: false,
  },
  {
    type: "linkedin",
    title: "LinkedIn",
    description: "LinkedIn outreach actions",
    icon: <LinkedInLogo variant="icon" size={24} />,
    color: "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100",
    isClickable: true,
  },
]

export default function SequencerPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const campaignId = searchParams.get('campaignId')
  const mode = searchParams.get('mode')
  
  // Store state - optimized with selective subscriptions
  const sequencer = useSequencerStore(state => state.sequencer);
  const selectedNode = useSequencerStore(state => state.selectedNode);
  const selectedConnection = useSequencerStore(state => state.selectedConnection);
  const isSidebarCollapsed = useSequencerStore(state => state.isSidebarCollapsed);
  const isLinkedInModalOpen = useSequencerStore(state => state.isLinkedInModalOpen);
  const pendingLinkedInNode = useSequencerStore(state => state.pendingLinkedInNode);
  const isSaveModalOpen = useSequencerStore(state => state.isSaveModalOpen);
  const sequenceName = useSequencerStore(state => state.sequenceName);
  const hasChanges = useSequencerStore(state => state.hasChanges);
  const isSaving = useSequencerStore(state => state.isSaving);
  const isEditMode = useSequencerStore(state => state.isEditMode);
  const isLoadingExistingSequence = useSequencerStore(state => state.isLoadingExistingSequence);
  const zoom = useSequencerStore(state => state.zoom);
  const pan = useSequencerStore(state => state.pan);
  const isPanning = useSequencerStore(state => state.isPanning);
  const lastPanPoint = useSequencerStore(state => state.lastPanPoint);
  const draggedNodeType = useSequencerStore(state => state.draggedNodeType);
  const draggingNodeId = useSequencerStore(state => state.draggingNodeId);
  const connectingFromNodeId = useSequencerStore(state => state.connectingFromNodeId);
  const connectingCondition = useSequencerStore(state => state.connectingCondition);
  const mousePosition = useSequencerStore(state => state.mousePosition);
  const isConnecting = useSequencerStore(state => state.isConnecting);
  const lastSavedPayload = useSequencerStore(state => state.lastSavedPayload);
  const originalSavedMessage = useSequencerStore(state => state.originalSavedMessage);
  const isSavingScript = useSequencerStore(state => state.isSavingScript);
  
  // Actions - these are stable references from the store
  const setSequencer = useSequencerStore(state => state.setSequencer);
  const selectNode = useSequencerStore(state => state.selectNode);
  const selectConnection = useSequencerStore(state => state.selectConnection);
  const setSidebarCollapsed = useSequencerStore(state => state.setSidebarCollapsed);
  const setLinkedInModalOpen = useSequencerStore(state => state.setLinkedInModalOpen);
  const setPendingLinkedInNode = useSequencerStore(state => state.setPendingLinkedInNode);
  const setSaveModalOpen = useSequencerStore(state => state.setSaveModalOpen);
  const setSequenceName = useSequencerStore(state => state.setSequenceName);
  const setHasChanges = useSequencerStore(state => state.setHasChanges);
  const setSaving = useSequencerStore(state => state.setSaving);
  const setEditMode = useSequencerStore(state => state.setEditMode);
  const setLoadingExistingSequence = useSequencerStore(state => state.setLoadingExistingSequence);
  const setOriginalSavedMessage = useSequencerStore(state => state.setOriginalSavedMessage);
  const setSavingScript = useSequencerStore(state => state.setSavingScript);
  const clearSelection = useSequencerStore(state => state.clearSelection);
  const updateNode = useSequencerStore(state => state.updateNode);
  const updateNodeData = useSequencerStore(state => state.updateNodeData);
  const deleteNode = useSequencerStore(state => state.deleteNode);
  const updateConnection = useSequencerStore(state => state.updateConnection);
  const deleteConnection = useSequencerStore(state => state.deleteConnection);
  const normalizeNodeIds = useSequencerStore(state => state.normalizeNodeIds);
  const clearSequencerStore = useSequencerStore(state => state.clearSequencerStore);
  
  // Custom hooks
  const sequencerOperations = useSequencerOperations()
  const canvasInteractions = useCanvasInteractions()
  
  // Check if we're in edit mode
  const isEditingExistingCampaign = Boolean(mode === 'edit' && campaignId)
  
  const { openDialog, ConfirmationDialogComponent } = useConfirmationDialog()
  
  const { data: campaignSequenceData, isLoading: isLoadingSequence } = useGetCampaignSequence(
    isEditingExistingCampaign ? campaignId : null
  )

  // Lead list headers for variable insertion
  const { data: leadListHeaders, isLoading: isLoadingHeaders } = useLeadListHeaders(campaignId)
  
  // Variable dropdown state
  const [showVariableDropdown, setShowVariableDropdown] = useState(false)
  const [showSubjectVariableDropdown, setShowSubjectVariableDropdown] = useState(false)
  const [dropdownPosition, setDropdownPosition] = useState({ x: 0, y: 0 })
  const [subjectDropdownPosition, setSubjectDropdownPosition] = useState({ x: 0, y: 0 })
  const [cursorPosition, setCursorPosition] = useState(0)
  const [subjectCursorPosition, setSubjectCursorPosition] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const subjectInputRef = useRef<HTMLInputElement>(null)

  // Loading states
  const [isInitializing, setIsInitializing] = useState(true)

  // Initialize sequencer and loading state
  useEffect(() => {
    if (!sequencer.nodes.length) {
      setSequencer(mockSequencer)
    }
    
    // Delay initial render to prevent flash and allow store to hydrate
    const timer = setTimeout(() => setIsInitializing(false), 100);
    return () => clearTimeout(timer);
  }, [sequencer.nodes.length, setSequencer])

  // Prevent multiple sequence loads
  const hasLoadedSequenceRef = useRef(false);

  // Load existing campaign sequence when in edit mode
  useEffect(() => {
    if (
      isEditingExistingCampaign && 
      campaignSequenceData && 
      !isLoadingExistingSequence &&
      !hasLoadedSequenceRef.current
    ) {
      hasLoadedSequenceRef.current = true;
      const sequenceData = campaignSequenceData.sequence || [];
      const sequenceName = campaignSequenceData.name || 'Campaign Sequence';
      
      sequencerOperations.loadExistingSequence(sequenceData, sequenceName);
    }
  }, [isEditingExistingCampaign, campaignSequenceData, isLoadingExistingSequence]);

  // Reset ref when leaving edit mode
  useEffect(() => {
    return () => {
      hasLoadedSequenceRef.current = false;
    };
  }, []);

  // Cleanup mismatched sequences on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && campaignId) {
      // Check if there's a stored sequence that belongs to a different campaign
      const storedSequencer = localStorage.getItem('sequencer-store');
      if (storedSequencer) {
        try {
          const parsed = JSON.parse(storedSequencer);
          const storedState = parsed.state || parsed;
          
          // If there's a stored sequence with nodes/connections but no campaignId match,
          // or if it's associated with a different campaign, clear it
          if (storedState.sequencer && 
              (storedState.sequencer.nodes.length > 0 || storedState.sequencer.connections.length > 0)) {
            
            // Check if this sequence was created for a different campaign
            // We can detect this by checking if we're in edit mode but the sequence doesn't match
            // or if we're creating a new campaign but there's an existing sequence
            const isMismatchedSequence = !isEditingExistingCampaign && 
              (storedState.sequencer.nodes.length > 0 || storedState.sequencer.connections.length > 0);
            
            if (isMismatchedSequence) {
              console.log('🧹 Clearing mismatched sequencer data for new campaign');
              clearSequencerStore();
            }
          }
        } catch (error) {
          console.warn('Failed to parse stored sequencer data, clearing it:', error);
          clearSequencerStore();
        }
      }
    }
  }, [campaignId, isEditingExistingCampaign, clearSequencerStore]);

  // Track changes - optimized to prevent infinite loops
  const sequencerStateHash = useMemo(() => {
    return JSON.stringify(sequencer);
  }, [sequencer.nodes, sequencer.connections, sequencer.name]);

  const initialStateHash = useRef<string | null>(null);

  useEffect(() => {
    const initialState = useSequencerStore.getState().initialSequencerState;
    if (!initialState) return;
    
    if (!initialStateHash.current) {
      initialStateHash.current = JSON.stringify(initialState);
    }
    
    const hasChangesMade = sequencerStateHash !== initialStateHash.current;
    setHasChanges(hasChangesMade);
  }, [sequencerStateHash, setHasChanges]);

  // Handle save
  const handleSave = useCallback(async () => {
    try {
      await sequencerOperations.saveSequencer(sequencer, campaignId, isEditMode)
      setHasChanges(false)
    } catch (error) {
      // Error handling is done in the hook
    }
  }, [sequencer, campaignId, isEditMode, sequencerOperations, setHasChanges])

  // Handle LinkedIn action selection
  const handleLinkedInActionSelect = useCallback((action: LinkedInAction) => {
    if (!pendingLinkedInNode) return
    
    const newNode = sequencerOperations.createLinkedInNode(action, pendingLinkedInNode)
    sequencerOperations.addNode(newNode)
    setLinkedInModalOpen(false)
    setPendingLinkedInNode(null)
  }, [pendingLinkedInNode, sequencerOperations, setLinkedInModalOpen, setPendingLinkedInNode])

  // Handle LinkedIn node click
  const handleLinkedInNodeClick = useCallback((nodeType: string, event: React.MouseEvent) => {
    if (nodeType === "linkedin") {
      event.preventDefault()
      event.stopPropagation()
      setLinkedInModalOpen(true)
      setPendingLinkedInNode({ x: event.clientX, y: event.clientY })
    }
  }, [setLinkedInModalOpen, setPendingLinkedInNode])

  // Handle save and continue
  const handleSaveAndContinue = useCallback(async () => {
    if (!sequenceName.trim()) {
      toast.error('Please enter a sequence name')
      return
    }
    
    const updatedSequencer = {
      ...sequencer,
      name: sequenceName.trim()
    }
    setSequencer(updatedSequencer)
    setSaveModalOpen(false)
    setSequenceName("")
    
    // Save with the updated sequencer
    try {
      await sequencerOperations.saveSequencer(updatedSequencer, campaignId, isEditMode)
      setHasChanges(false)
    } catch (error) {
      // Error handling is done in the hook
    }
  }, [sequenceName, sequencer, setSequencer, setSaveModalOpen, setSequenceName, sequencerOperations, campaignId, isEditMode, setHasChanges])

  // Handle activate
  const handleActivate = useCallback(async () => {
    if (!hasChanges) {
      toast.error('Please make changes to the sequencer before activating')
      return
    }
    
    openDialog({
      title: "Activate Sequence",
      message: "This will save your sequence and create a new campaign. Are you sure you want to proceed?",
      confirmText: "Create Campaign",
      cancelText: "Cancel",
      variant: "info",
      showIcon: true,
      onConfirm: async () => {
        try {
          await sequencerOperations.saveSequencer(sequencer, null, false)
          setHasChanges(false)
          router.push('/campaigns/create')
        } catch (error) {
          toast.error('Failed to save sequence. Please try again.')
        }
      }
    })
  }, [hasChanges, sequencer, sequencerOperations, setHasChanges, router, openDialog])

  // Handle save script
  const handleSaveScript = useCallback(async () => {
    if (!selectedNode || (selectedNode.type !== 'action' && selectedNode.type !== 'send_inmail')) return
    await sequencerOperations.saveScript(selectedNode)
  }, [selectedNode, sequencerOperations])

  // Character counting utility for LinkedIn messages (excluding variables)
  const getActualCharacterCount = useCallback((text: string): number => {
    if (!text) return 0
    // Remove all {{variable}} patterns and count remaining characters
    return text.replace(/\{\{[^}]+\}\}/g, '').length
  }, [])

  // Check if current node is a LinkedIn message type
  const isLinkedInMessage = useCallback(() => {
    if (!selectedNode) return false
    return (
      selectedNode.channel === "linkedin" || 
      selectedNode.type === "send_inmail" ||
      selectedNode.data.messageType === "InMail"
    )
  }, [selectedNode])

  // Get node type styling and icon
  const getNodeTypeInfo = useCallback((node: SequencerNode) => {
    const typeConfig = {
      trigger: { 
        icon: Zap, 
        label: "Trigger", 
        color: "bg-yellow-100 text-yellow-800 border-yellow-200",
        description: "Sequence starting point"
      },
      action: { 
        icon: Send, 
        label: "Action", 
        color: "bg-blue-100 text-blue-800 border-blue-200",
        description: "Send message action"
      },
      linkedin: { 
        icon: LinkedInLogo, 
        iconProps: { variant: "icon" as const, size: 16 }, 
        label: "LinkedIn", 
        color: "bg-purple-100 text-purple-800 border-purple-200",
        description: "LinkedIn outreach action"
      },
      send_inmail: { 
        icon: LinkedInLogo, 
        iconProps: { variant: "icon" as const, size: 16 }, 
        label: "InMail", 
        color: "bg-purple-100 text-purple-800 border-purple-200",
        description: "LinkedIn InMail message"
      }
    }
    return typeConfig[node.type] || typeConfig.action
  }, [])

  // Get channel styling
  const getChannelInfo = useCallback((channel?: string) => {
    const channelConfig = {
      email: { icon: Mail, label: "Email", color: "bg-blue-100 text-blue-800" },
      linkedin: { icon: LinkedInLogo, iconProps: { variant: "icon" as const, size: 12 }, label: "LinkedIn", color: "bg-purple-100 text-purple-800" },
      sms: { icon: Smartphone, label: "SMS", color: "bg-green-100 text-green-800" }
    }
    return channelConfig[channel as keyof typeof channelConfig] || { icon: Mail, label: "Email", color: "bg-gray-100 text-gray-800" }
  }, [])

  // Handle variable dropdown logic
  const handleMessageChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let value = e.target.value
    const cursorPos = e.target.selectionStart || 0
    
    // Check if user typed $per and instantly replace with {{personalized_content}}
    if (value.includes('$per')) {
      const lastIndex = value.lastIndexOf('$per')
      const textAfter = value.substring(lastIndex + 4)
      
      // Only replace if $per is at the end or followed by whitespace/newline
      if (textAfter === '' || /^\s/.test(textAfter)) {
        const beforePer = value.substring(0, lastIndex)
        const replacement = '{{personalized_content}}'
        value = beforePer + replacement + textAfter
        
        // Update the node data with replaced value
        updateNodeData(selectedNode?.id || '', { message: value })
        
        // Update cursor position after replacement
        setTimeout(() => {
          if (textareaRef.current) {
            textareaRef.current.value = value
            const newCursorPos = beforePer.length + replacement.length
            textareaRef.current.setSelectionRange(newCursorPos, newCursorPos)
            textareaRef.current.focus()
          }
        }, 0)
        
        // Don't show variable dropdown for $per
        setShowVariableDropdown(false)
        return
      }
    }
    
    // Check if user typed $var
    if (value.includes('$var')) {
      const lastIndex = value.lastIndexOf('$var')
      const textAfter = value.substring(lastIndex + 4)
      
      // Only show dropdown if $var is at the end or followed by whitespace/newline
      if (textAfter === '' || /^\s/.test(textAfter)) {
        // Simple positioning - above the textarea for better visibility
        if (textareaRef.current) {
          const rect = textareaRef.current.getBoundingClientRect()
          setDropdownPosition({
            x: rect.left,
            y: rect.top - 8 // Position above the textarea
          })
        }
        setCursorPosition(lastIndex)
        setShowVariableDropdown(true)
      } else {
        setShowVariableDropdown(false)
      }
    } else {
      setShowVariableDropdown(false)
    }
    
    // Update the node data
    updateNodeData(selectedNode?.id || '', { message: value })
  }, [selectedNode, updateNodeData])

  const handleVariableSelect = useCallback((header: string) => {
    if (!selectedNode || !textareaRef.current) return
    
    const currentMessage = selectedNode.data.message || ''
    const beforeVar = currentMessage.substring(0, cursorPosition)
    const afterVar = currentMessage.substring(cursorPosition + 4) // Remove $var (4 characters)
    const newMessage = beforeVar + `{{${header}}}` + afterVar
    
    // Update the node data
    updateNodeData(selectedNode.id, { message: newMessage })
    setShowVariableDropdown(false)
    
    // Focus back to textarea and position cursor after the inserted variable
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus()
        const newCursorPos = beforeVar.length + `{{${header}}}`.length
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos)
      }
    }, 0)
  }, [selectedNode, cursorPosition, updateNodeData])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      setShowVariableDropdown(false)
    }
  }, [])

  // Handle subject variable dropdown logic
  const handleSubjectChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    const cursorPos = e.target.selectionStart || 0
    
    // Check if user typed $var
    if (value.includes('$var')) {
      const lastIndex = value.lastIndexOf('$var')
      const textAfter = value.substring(lastIndex + 4)
      
      // Only show dropdown if $var is at the end or followed by whitespace/newline
      if (textAfter === '' || /^\s/.test(textAfter)) {
        // Simple positioning - above the subject input for better visibility
        if (subjectInputRef.current) {
          const rect = subjectInputRef.current.getBoundingClientRect()
          setSubjectDropdownPosition({
            x: rect.left,
            y: rect.top - 8 // Position above the subject input
          })
        }
        setSubjectCursorPosition(lastIndex)
        setShowSubjectVariableDropdown(true)
      } else {
        setShowSubjectVariableDropdown(false)
      }
    } else {
      setShowSubjectVariableDropdown(false)
    }
    
    // Update the node data
    updateNodeData(selectedNode?.id || '', { subject: value })
  }, [selectedNode, updateNodeData])

  const handleSubjectKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setShowSubjectVariableDropdown(false)
    }
  }, [])

  const handleSubjectVariableSelect = useCallback((header: string) => {
    if (!selectedNode || !subjectInputRef.current) return
    
    const currentSubject = selectedNode.data.subject || ''
    const beforeVar = currentSubject.substring(0, subjectCursorPosition)
    const afterVar = currentSubject.substring(subjectCursorPosition + 4) // Remove $var (4 characters)
    const newSubject = beforeVar + `{{${header}}}` + afterVar
    
    // Update the node data
    updateNodeData(selectedNode.id, { subject: newSubject })
    setShowSubjectVariableDropdown(false)
    
    // Focus back to subject input and position cursor after the inserted variable
    setTimeout(() => {
      if (subjectInputRef.current) {
        subjectInputRef.current.focus()
        const newCursorPos = beforeVar.length + `{{${header}}}`.length
        subjectInputRef.current.setSelectionRange(newCursorPos, newCursorPos)
      }
    }, 0)
  }, [selectedNode, subjectCursorPosition, updateNodeData])

  // Get node icon
  const getNodeIcon = useCallback((node: SequencerNode) => {
    return nodeTypes.find((nt) => nt.type === node.type)?.icon || <Mail className="h-4 w-4" />
  }, [])

  // Get node color
  const getNodeColor = useCallback((node: SequencerNode) => {
    if (node.type === 'linkedin') {
      return "bg-blue-50 border-blue-200 text-blue-700"
    }
    if (node.type === 'send_inmail') {
      return "bg-purple-50 border-purple-200 text-purple-700"
    }
    return nodeTypes.find((nt) => nt.type === node.type)?.color || "bg-gray-100 border-gray-200 text-gray-700"
  }, [])

  // Check if connection point is connected
  const isConnectionPointConnected = useCallback((nodeId: string, condition?: "yes" | "no") => {
    if (condition) {
      return sequencer.connections.some(conn => 
        conn.source === nodeId && conn.condition === condition
      )
    } else {
      return sequencer.connections.some(conn => conn.target === nodeId)
    }
  }, [sequencer.connections])

  // Render connections - memoized for performance
  const renderedConnections = useMemo(() => {
    return sequencer.connections.map((connection) => {
    const sourceNode = sequencer.nodes.find((n) => n.id === connection.source)
    const targetNode = sequencer.nodes.find((n) => n.id === connection.target)

    if (!sourceNode || !targetNode) return null

    // Calculate start position based on source node type and condition
    let startX, startY
    if (sourceNode.type === 'linkedin' && sourceNode.data.hasCondition && connection.condition) {
      const threadOffset = connection.condition === 'yes' ? 32 : 64
      startX = sourceNode.position.x + 192 + 40
      startY = sourceNode.position.y + threadOffset
    } else {
      const nodeWidth = sourceNode.type === 'linkedin' ? 192 : 144
      if (sourceNode.type === 'linkedin' && sourceNode.data.hasCondition) {
        startX = sourceNode.position.x
      } else {
        startX = sourceNode.position.x + nodeWidth
      }
      startY = sourceNode.position.y + 40
    }

    const endX = targetNode.position.x + 75
    const endY = targetNode.position.y + 40

    const midX = (startX + endX) / 2
    const midY = (startY + endY) / 2

    return (
      <ConnectionThread
        key={connection.id}
        connection={connection}
        startX={startX}
        startY={startY}
        endX={endX}
        endY={endY}
        midX={midX}
        midY={midY}
        onConnectionClick={selectConnection}
        onDelayClick={selectConnection}
      />
    )
    })
  }, [sequencer.connections, sequencer.nodes, selectConnection])

  // Memoize node rendering for performance
  const renderedNodes = useMemo(() => {
    return sequencer.nodes.map((node) => (
      <div key={node.id}>
        {/* Main Node */}
        <div
          className={`absolute rounded-lg border-2 cursor-pointer shadow-md hover:shadow-xl transition-all duration-200 ${getNodeColor(node)} ${
            selectedNode?.id === node.id ? "ring-2 ring-yellow-400 ring-offset-2" : ""
          } ${
            node.type === 'linkedin' ? 'w-48 h-24' : 'w-36 h-20'
          }`}
          style={{
            left: node.position.x,
            top: node.position.y,
            cursor: draggingNodeId === node.id ? "grabbing" : "grab",
          }}
          onClick={() => selectNode(node)}
          onMouseDown={(e) => canvasInteractions.handleNodeMouseDown(e, node)}
          onMouseUp={(e) => {
            if (connectingFromNodeId && connectingFromNodeId !== node.id) {
              canvasInteractions.handleConnectionEnd(node.id)
            }
          }}
        >
          {/* Connection handle */}
          <div
            className={`absolute ${node.type === 'linkedin' && node.data.hasCondition ? 'left-0' : 'right-0'} top-1/2 -translate-y-1/2 w-4 h-4 rounded-full cursor-crosshair z-10 ${
              isConnectionPointConnected(node.id) 
                ? 'bg-green-500 border-2 border-white' 
                : 'bg-yellow-400 border-2 border-white'
            }`}
            onMouseDown={(e) => {
              e.stopPropagation();
              canvasInteractions.handleConnectionStart(node.id);
            }}
            title={isConnectionPointConnected(node.id) ? "Already connected - click to reconnect" : "Click to connect"}
          />
          <div className="p-3 h-full flex flex-col">
            <div className="flex items-center space-x-2 mb-1">
              {getNodeIcon(node)}
              <span className="text-xs font-medium truncate">{node.data.title}</span>
            </div>
            
            {/* LinkedIn specific content */}
            {node.type === 'linkedin' && (
              <div className="flex flex-col space-y-1">
                {node.data.linkedinMessageType && (
                  <Badge variant="outline" className="text-xs w-fit">
                    {node.data.linkedinMessageType}
                  </Badge>
                )}
                
                {node.data.hasCondition && (
                  <div className="text-xs bg-white bg-opacity-20 rounded px-2 py-1">
                    {node.data.conditionText}
                  </div>
                )}
                
                {!node.data.hasCondition && !node.data.linkedinMessageType && (
                  <div className="text-xs text-blue-600 font-medium">
                    Single Action
                  </div>
                )}
              </div>
            )}
            
            {/* Regular channel badge for non-LinkedIn nodes */}
            {node.type !== 'linkedin' && node.channel && (
              <Badge variant="secondary" className="text-xs mt-auto self-start">
                {node.channel}
              </Badge>
            )}
          </div>
        </div>

        {/* LinkedIn conditional threads */}
        {node.type === 'linkedin' && node.data.hasCondition && (
          <div className="absolute" style={{ left: node.position.x + 192, top: node.position.y + 17 }}>
            {/* Yes Thread */}
            <div className="flex items-center space-x-0 mb-4">
              <div className={`w-8 h-0.5 ${
                isConnectionPointConnected(node.id, "yes") ? 'bg-green-500' : 'bg-yellow-400'
              }`}></div>
              <div className={`w-16 h-6 border rounded-full flex items-center justify-center ${
                isConnectionPointConnected(node.id, "yes") 
                  ? 'bg-green-100 border-green-300' 
                  : 'bg-yellow-100 border-yellow-300'
              }`}>
                <span className={`text-xs font-medium ${
                  isConnectionPointConnected(node.id, "yes") ? 'text-green-700' : 'text-yellow-700'
                }`}>Yes</span>
              </div>
              <div
                className={`w-4 h-4 rounded-full border-2 border-white cursor-crosshair z-20 shadow-sm ${
                  isConnectionPointConnected(node.id, "yes")
                    ? 'bg-green-600'
                    : 'bg-yellow-400'
                }`}
                title={isConnectionPointConnected(node.id, "yes") ? "Yes - Already connected" : "Yes - Profile viewed"}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  canvasInteractions.handleConnectionStart(node.id, "yes");
                }}
              />
            </div>
            
            {/* No Thread */}
            <div className="flex items-center space-x-0">
              <div className={`w-8 h-0.5 ${
                isConnectionPointConnected(node.id, "no") ? 'bg-red-500' : 'bg-yellow-400'
              }`}></div>
              <div className={`w-16 h-6 border rounded-full flex items-center justify-center ${
                isConnectionPointConnected(node.id, "no") 
                  ? 'bg-red-100 border-red-300' 
                  : 'bg-yellow-100 border-yellow-300'
              }`}>
                <span className={`text-xs font-medium ${
                  isConnectionPointConnected(node.id, "no") ? 'text-red-700' : 'text-yellow-700'
                }`}>No</span>
              </div>
              <div
                className={`w-4 h-4 rounded-full border-2 border-white cursor-crosshair z-20 shadow-sm ${
                  isConnectionPointConnected(node.id, "no")
                    ? 'bg-red-600'
                    : 'bg-yellow-400'
                }`}
                title={isConnectionPointConnected(node.id, "no") ? "No - Already connected" : "No - Profile not viewed"}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  canvasInteractions.handleConnectionStart(node.id, "no");
                }}
              />
            </div>
          </div>
        )}
      </div>
    ));
  }, [
    sequencer.nodes,
    selectedNode,
    draggingNodeId,
    getNodeIcon,
    getNodeColor,
    selectNode,
    canvasInteractions.handleNodeMouseDown,
    canvasInteractions.handleConnectionEnd,
    connectingFromNodeId,
    isConnectionPointConnected
  ]);

  // Loading state - prevent rendering during initialization
  if (isInitializing || isLoadingSequence) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">
            {isLoadingSequence ? 'Loading sequence...' : 'Initializing sequencer...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col">
      {/* Header */}
        <div className="flex items-center justify-between border-b px-6 bg-white mt-2">
          <div className="flex items-center gap-4">
            <div className="flex flex-col gap-1">
            {isEditMode && (
              <div
                onClick={() => router.push(`/campaigns/${campaignId}/edit`)}
                className="flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="h-3 w-3" />
                <p className="text-xs">Back to Campaign</p>
              </div>
            )}
              <div className="text-gray-500 text-sm mb-4">
                {campaignId 
                  ? isEditMode
                  ? `Editing sequence for campaign • ${sequencer.name} • Save to update existing sequence`
                  : `Creating sequence for campaign • ${sequencer.name} • Will redirect to step 4 after save`
                : `Standalone sequence • ${sequencer.name} • Save to create campaigns later`
                }
                {hasChanges && (
                  <span className="ml-2 inline-flex items-center gap-1 text-orange-600 bg-orange-50 px-2 py-1 rounded-full text-xs">
                    <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                    Unsaved changes
                  </span>
                )}
              </div>
            </div>
        </div>
        <div className="flex items-center space-x-3 mb-2">          
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setSaveModalOpen(true)}
            disabled={!hasChanges || isSaving}
            className="min-w-[140px]"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                {isEditMode ? 'Updating...' : 'Saving...'}
              </>
            ) : (
              <>
                <Save className="h-3 w-3 mr-2" />
                {campaignId 
                  ? isEditMode 
                    ? 'Update Sequence' 
                    : 'Save & Continue'
                  : 'Save Sequence'
                }
              </>
            )}
          </Button>
          
          <Button
            onClick={() => {
              if (confirm('Are you sure you want to reset the sequencer? This will clear all nodes and connections.')) {
                clearSequencerStore();
                toast.success('Sequencer reset successfully!');
              }
            }}
            size="sm"
            variant="outline"
            className="min-w-[80px] text-orange-600 border-orange-200 hover:bg-orange-50"
          >
            <RotateCcw className="h-3 w-3 mr-2" />
            Reset
          </Button>
          
          {!campaignId && (
            <Button
              onClick={handleActivate}
              size="sm"
              disabled={!hasChanges || isSaving}
              className="min-w-[100px] bg-green-600 hover:bg-green-700"
            >
              <Play className="h-3 w-3 mr-2" />
              Activate
            </Button>
          )}
        </div>
      </div>

      {/* Loading state */}
      {isLoadingExistingSequence && (
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-gray-600">Loading existing campaign sequence...</p>
          </div>
        </div>
      )}

      {/* Save Modal */}
      <Dialog open={isSaveModalOpen} onOpenChange={setSaveModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Save className="h-5 w-5 text-blue-600" />
              {campaignId ? 'Save & Continue' : 'Save Sequence'}
            </DialogTitle>
            <DialogDescription>
              {campaignId 
                ? `Save your sequence and continue to the next step of campaign creation.`
                : sequencer.name 
                  ? `Update the name for "${sequencer.name}" or keep the current name.`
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
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Sequence Preview</Label>
              <div className="bg-gray-50 rounded-lg p-3 border">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Nodes:</span>
                    <span className="text-gray-600">{sequencer.nodes.length}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Connections:</span>
                    <span className="text-gray-600">{sequencer.connections.length}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Actions:</span>
                    <span className="text-gray-600">
                      {sequencer.nodes.filter(n => n.type === 'action').length}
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
                setSaveModalOpen(false)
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

      {!isLoadingExistingSequence && (
        <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Node Types */}
        <div className="w-64 bg-gray-50 border-r p-4 overflow-y-auto">
          <h3 className="font-semibold mb-4">Nodes</h3>
          <div className="space-y-3">
            {nodeTypes.map((nodeType) => (
              <div
                key={nodeType.type}
                draggable={!nodeType.isClickable}
                  onDragStart={nodeType.isClickable ? undefined : () => canvasInteractions.handleNodeDragStart(nodeType.type)}
                onClick={(e) => handleLinkedInNodeClick(nodeType.type, e)}
                className={`p-3 rounded-lg border-2 border-dashed transition-all ${
                  nodeType.isClickable 
                    ? 'cursor-pointer hover:shadow-md' 
                    : 'cursor-grab active:cursor-grabbing hover:shadow-md'
                } ${nodeType.color}`}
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
        <div className="flex-1 relative overflow-auto" style={{ background: '#f8fafc' }}>
          {/* Zoom Controls */}
          <div className="absolute top-4 right-4 z-50 flex flex-col items-end space-y-2">
            <div className="flex items-center space-x-2 backdrop-blur-sm bg-white/90 rounded-lg shadow-lg border p-2">
              <Button
                variant="outline"
                size="sm"
                  onClick={canvasInteractions.handleZoomOut}
                disabled={zoom <= 0.25}
                className="h-8 w-8 p-0 hover:bg-gray-50"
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
                  onClick={canvasInteractions.handleZoomIn}
                disabled={zoom >= 3}
                className="h-8 w-8 p-0 hover:bg-gray-50"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                  onClick={canvasInteractions.handleResetZoom}
                className="h-8 w-8 p-0 hover:bg-gray-50"
                title="Reset Zoom"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div
              ref={canvasInteractions.canvasRef}
            className="relative bg-slate-50"
            style={{ width: '8000px', height: '6000px', minWidth: '100%', minHeight: '100%' }}
            onDragOver={(e) => e.preventDefault()}
              onDrop={canvasInteractions.handleCanvasDrop}
              onMouseMove={canvasInteractions.handleCanvasMouseMove}
              onMouseUp={canvasInteractions.handleMouseUp}
              onMouseDown={canvasInteractions.handleCanvasMouseDown}
              onWheel={canvasInteractions.handleCanvasWheel}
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
              <div className="absolute inset-0 opacity-40">
                <svg width="100%" height="100%">
                  <defs>
                    <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#e0e0e0" strokeWidth="0.5" />
                      <circle cx="0" cy="0" r="1" fill="#d0d0d0" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
              </div>

              {/* Connections */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <g className="pointer-events-auto">{renderedConnections}</g>
              </svg>

              {/* Temporary connection line */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-50">
                {connectingFromNodeId && mousePosition && (() => {
                    const sourceNode = sequencer.nodes.find(n => n.id === connectingFromNodeId);
                  if (!sourceNode) return null;
                  
                  let startX, startY
                  if (sourceNode.type === 'linkedin' && sourceNode.data.hasCondition && connectingCondition) {
                      const threadOffset = connectingCondition === 'yes' ? 32 : 64
                      startX = sourceNode.position.x + 192 + 40
                    startY = sourceNode.position.y + threadOffset
                  } else {
                    const nodeWidth = sourceNode.type === 'linkedin' ? 192 : 144
                    if (sourceNode.type === 'linkedin' && sourceNode.data.hasCondition) {
                      startX = sourceNode.position.x
                    } else {
                      startX = sourceNode.position.x + nodeWidth
                    }
                    startY = sourceNode.position.y + 40
                  }
                  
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
              {renderedNodes}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        <div className={`${isSidebarCollapsed ? 'w-12' : 'w-80'} bg-white border-l transition-all duration-300 ease-in-out overflow-hidden`}>
          <div className="p-4 h-full overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              {!isSidebarCollapsed && <h3 className="font-semibold">Properties</h3>}
              <Button
                variant="ghost"
                size="sm"
                  onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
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
                  <>
                    {/* Header Section */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        {(() => {
                          const nodeInfo = getNodeTypeInfo(selectedNode)
                          const IconComponent = nodeInfo.icon
                          const iconProps = (nodeInfo as any).iconProps
                          return (
                            <div className={`flex items-center gap-1.5 p-1.5 rounded-md border text-sm ${nodeInfo.color}`}>
                              {iconProps ? <IconComponent {...iconProps} /> : <IconComponent className="h-3 w-3" />}
                              <span className="text-md font-medium">{nodeInfo.label}</span>
                            </div>
                          )
                        })()}
                        
                        {selectedNode.channel && (() => {
                          const channelInfo = getChannelInfo(selectedNode.channel)
                          const ChannelIcon = channelInfo.icon
                          const iconProps = (channelInfo as any).iconProps
                          return (
                            <div className={`flex items-center gap-1.5 p-1.5 rounded-md border text-sm ${channelInfo.color}`}>
                              {iconProps ? <ChannelIcon {...iconProps} /> : <ChannelIcon className="h-3 w-3" />}
                              <span className="text-md font-medium">{channelInfo.label}</span>
                            </div>
                          )
                        })()}
                      </div>
                      
                      <div>
                        <Label htmlFor="node-title" className="text-sm font-medium text-gray-700">
                          Node Title
                        </Label>
                        <Input
                          id="node-title"
                          value={selectedNode.data.title}
                          onChange={(e) => updateNodeData(selectedNode.id, { title: e.target.value })}
                          className="mt-1"
                          placeholder="Enter node title..."
                        />
                      </div>
                    </div>

                    <Separator />

                    {/* Channel Settings Section */}
                    {(selectedNode.type === "action" || selectedNode.type === "send_inmail") && (
                      <Card className="border-gray-200">
                        <CardHeader className="mb-1">
                          <CardTitle className="text-sm font-medium text-gray-800 flex items-center gap-2">
                            <Settings className="h-4 w-4" />
                            Channel Settings
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div>
                            <Label htmlFor="channel" className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                              <Hash className="h-3.5 w-3.5" />
                              Channel
                            </Label>
                            <Select 
                              value={selectedNode.channel || ""} 
                              onValueChange={(value) => updateNode(selectedNode.id, { channel: value as any })}
                              disabled={selectedNode.type === "send_inmail"}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Select channel" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="email">Email</SelectItem>
                                <SelectItem value="linkedin">LinkedIn</SelectItem>
                                <SelectItem value="sms">SMS</SelectItem>
                              </SelectContent>
                            </Select>
                            {selectedNode.type === "send_inmail" && (
                              <p className="text-xs text-gray-500 mt-1">Channel is fixed to LinkedIn for InMail messages</p>
                            )}
                          </div>

                          <div>
                            <Label htmlFor="message-type" className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                              <MessageSquare className="h-3.5 w-3.5" />
                              Message Type
                            </Label>
                            <Select 
                              value={selectedNode.data.messageType || (selectedNode.type === "send_inmail" ? "InMail" : "custom")} 
                              onValueChange={(value) => updateNodeData(selectedNode.id, { messageType: value as "custom" | "InMail" })}
                              disabled={selectedNode.type === "send_inmail"}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Select message type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="custom">Custom Message</SelectItem>
                                {selectedNode.channel === "linkedin" && selectedNode.type !== "send_inmail" && (
                                  <SelectItem value="InMail">InMail</SelectItem>
                                )}
                              </SelectContent>
                            </Select>
                            <p className="text-xs text-gray-500 mt-1">
                              {selectedNode.type === "send_inmail"
                                ? "Message type is fixed to InMail"
                                : selectedNode.channel === "linkedin" 
                                  ? "Choose between Custom Message or InMail for LinkedIn"
                                  : "Only custom messages are supported"
                              }
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Message Content Section */}
                    {(selectedNode.type === "action" || selectedNode.type === "send_inmail") && (
                      <Card className="border-gray-200">
                        <CardHeader className="mb-1">
                          <CardTitle className="text-sm font-medium text-gray-800 flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            Message Content
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {(selectedNode.channel === "email" || selectedNode.type === "send_inmail") && (
                            <div className="relative">
                              <Label htmlFor="subject" className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                                <Hash className="h-3.5 w-3.5" />
                                Subject Line
                              </Label>
                              <Input
                                ref={subjectInputRef}
                                id="subject"
                                value={selectedNode.data.subject || ""}
                                placeholder={selectedNode.type === "send_inmail" ? "InMail subject line... Type $var to insert variables" : "Email subject line... Type $var to insert variables"}
                                onChange={handleSubjectChange}
                                onKeyDown={handleSubjectKeyDown}
                                className="mt-1"
                              />
                              
                              <VariableDropdown
                                options={leadListHeaders || []}
                                isOpen={showSubjectVariableDropdown}
                                position={subjectDropdownPosition}
                                onSelect={handleSubjectVariableSelect}
                                onClose={() => setShowSubjectVariableDropdown(false)}
                                isLoading={isLoadingHeaders}
                                emptyMessage={!campaignId ? "Select a campaign to use variables" : "No variables available"}
                              />
                            </div>
                          )}

                          <div>
                            <Label htmlFor="message" className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                              <MessageSquare className="h-3.5 w-3.5" />
                              Message
                            </Label>
                            <div className="mt-1 relative">
                              <Textarea
                                ref={textareaRef}
                                id="message"
                                value={selectedNode.data.message || ""}
                                onChange={handleMessageChange}
                                onKeyDown={handleKeyDown}
                                className="min-h-[120px]"
                                placeholder="Enter your message content... Type $var to insert variables"
                              />
                              
                              <VariableDropdown
                                options={leadListHeaders || []}
                                isOpen={showVariableDropdown}
                                position={dropdownPosition}
                                onSelect={handleVariableSelect}
                                onClose={() => setShowVariableDropdown(false)}
                                isLoading={isLoadingHeaders}
                                emptyMessage={!campaignId ? "Select a campaign to use variables" : "No variables available"}
                              />
                            </div>
                            
                            {/* Character count for LinkedIn messages */}
                            {isLinkedInMessage() && (
                              <div className="mt-2">
                                {(() => {
                                  const message = selectedNode?.data.message || ""
                                  const actualCount = getActualCharacterCount(message)
                                  const isOverLimit = actualCount > 8000
                                  const isApproaching = actualCount > 7500 && !isOverLimit
                                  
                                  return (
                                    <div className={`rounded-md border p-2.5 ${
                                      isOverLimit 
                                        ? 'bg-red-50 border-red-200' 
                                        : isApproaching 
                                          ? 'bg-orange-50 border-orange-200' 
                                          : 'bg-green-50 border-green-200'
                                    }`}>
                                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                                        <div className="flex items-center gap-1.5">
                                          {isOverLimit ? (
                                            <AlertCircle className="h-3.5 w-3.5 text-red-600" />
                                          ) : isApproaching ? (
                                            <AlertTriangle className="h-3.5 w-3.5 text-orange-600" />
                                          ) : (
                                            <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                                          )}
                                          <span className={`font-medium text-sm ${
                                            isOverLimit ? 'text-red-700' : isApproaching ? 'text-orange-700' : 'text-green-700'
                                          }`}>
                                            {actualCount} / 8000 characters
                                          </span>
                                        </div>
                                        
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                                          {isOverLimit && (
                                            <span className="text-xs text-red-600 font-medium">
                                              Exceeds LinkedIn limit
                                            </span>
                                          )}
                                          {isApproaching && (
                                            <span className="text-xs text-orange-600 font-medium">
                                              Approaching limit
                                            </span>
                                          )}
                                          {!isOverLimit && !isApproaching && (
                                            <span className="text-xs text-green-600 font-medium">
                                              Within limit
                                            </span>
                                          )}
                                        </div>
                                        <span className="text-xs text-gray-500">
                                          Variables don't count
                                        </span>
                                      </div>
                                      
                                      <div className="mt-1.5">
                                        <div className="w-full bg-gray-200 rounded-full h-1">
                                          <div 
                                            className={`h-1 rounded-full transition-all duration-300 ${
                                              isOverLimit 
                                                ? 'bg-red-500' 
                                                : isApproaching 
                                                  ? 'bg-orange-500' 
                                                  : 'bg-green-500'
                                            }`}
                                            style={{ width: `${Math.min((actualCount / 8000) * 100, 100)}%` }}
                                          ></div>
                                        </div>
                                      </div>
                                    </div>
                                  )
                                })()}
                              </div>
                            )}
                            
                            {selectedNode.data.message && (!selectedNode.data.messageId || selectedNode.data.message !== originalSavedMessage) && (
                              <div className="mt-2">
                                {(() => {
                                  const message = selectedNode?.data.message || ""
                                  const actualCount = getActualCharacterCount(message)
                                  const isLinkedInOverLimit = isLinkedInMessage() && actualCount > 8000
                                  
                                  return (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={handleSaveScript}
                                      disabled={isSavingScript || isLinkedInOverLimit}
                                      className={`w-full ${
                                        isLinkedInOverLimit ? 'opacity-50 cursor-not-allowed' : ''
                                      }`}
                                      title={isLinkedInOverLimit ? 'Cannot save: LinkedIn message exceeds 8000 character limit' : ''}
                                    >
                                      {isSavingScript ? (
                                        <>
                                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                          {selectedNode.data.messageId ? 'Updating Script...' : 'Saving Script...'}
                                        </>
                                      ) : isLinkedInOverLimit ? (
                                        <>
                                          <AlertCircle className="h-4 w-4 mr-2" />
                                          Character limit exceeded
                                        </>
                                      ) : (
                                        <>
                                          <Save className="h-4 w-4 mr-2" />
                                          {selectedNode.data.messageId ? 'Update Script' : 'Save Script'}
                                        </>
                                      )}
                                    </Button>
                                  )
                                })()}
                              </div>
                            )}
                            
                            {selectedNode.data.messageId && selectedNode.data.message === originalSavedMessage && (
                              <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-md">
                                <p className="text-xs text-center text-green-700">
                                  <strong>Script saved!</strong>
                                </p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    <Separator />

                    {/* Danger Zone */}
                    <Card className="border-red-200 bg-red-50">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-red-800 flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4" />
                          Danger Zone
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="w-full"
                          onClick={() => {
                            deleteNode(selectedNode.id);
                            selectNode(null);
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Node
                        </Button>
                      </CardContent>
                    </Card>
                  </>
                )}

                {selectedConnection && (
                  <Card className="border-blue-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-blue-800 flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Connection Settings
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label htmlFor="delay" className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" />
                            Delay
                          </Label>
                          <Input 
                            id="delay" 
                            type="number" 
                            value={selectedConnection.delay || 0} 
                            min="0"
                            onChange={(e) => {
                              const delay = parseInt(e.target.value) || 0;
                              updateConnection(selectedConnection.id, { delay });
                            }}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="delay-unit" className="text-sm font-medium text-gray-700">
                            Unit
                          </Label>
                          <Select 
                            value={selectedConnection.delayUnit || "minutes"}
                            onValueChange={(value) => {
                              updateConnection(selectedConnection.id, { delayUnit: value as "minutes" | "hours" | "days" });
                            }}
                          >
                            <SelectTrigger className="mt-1">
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

                      <Separator />

                      <Button
                        variant="destructive"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          deleteConnection(selectedConnection.id);
                          selectConnection(null);
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Connection
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {!selectedNode && !selectedConnection && (
                  <div className="space-y-4">
                    <div className="text-center py-6">
                      <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                        <Settings className="h-6 w-6 text-gray-400" />
                      </div>
                      <h3 className="text-base font-medium text-gray-900 mb-1">No Selection</h3>
                      <p className="text-sm text-gray-500 mb-3">Select a node or connection to edit its properties</p>
                      
                      <div className="space-y-1.5 text-xs text-gray-600">
                        <div className="flex items-center gap-2 justify-center">
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                          <span>Drag nodes from the left panel to create your sequence</span>
                        </div>
                        <div className="flex items-center gap-2 justify-center">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                          <span>Connect nodes to define the flow</span>
                        </div>
                        <div className="flex items-center gap-2 justify-center">
                          <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
                          <span>Click on nodes to configure their settings</span>
                        </div>
                      </div>
                    </div>
                    
                    {lastSavedPayload && (
                      <Card className="border-blue-200 bg-blue-50">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium text-blue-800 flex items-center gap-2">
                            <Settings className="h-4 w-4" />
                            Generated Campaign Payload
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="bg-white rounded-md p-2.5 max-h-80 overflow-auto">
                            <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                              {JSON.stringify(lastSavedPayload, null, 2)}
                            </pre>
                          </div>
                          <div className="mt-2 text-xs text-blue-700">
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
      )}
      
      <ConfirmationDialogComponent />

      {/* LinkedIn Action Selection Modal */}
      <Dialog open={isLinkedInModalOpen} onOpenChange={setLinkedInModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Select LinkedIn Action</DialogTitle>
            <DialogDescription>
              Choose the LinkedIn action you want to add to your sequence
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-2">
            {LINKEDIN_ACTIONS.map((action) => (
              <Button
                key={action.value}
                variant="outline"
                className="w-full justify-start h-auto p-4"
                onClick={() => handleLinkedInActionSelect(action.value)}
              >
                <div className="text-left">
                  <div className="font-medium">{action.label}</div>
                  <div className="text-sm text-gray-500">{action.description}</div>
                </div>
              </Button>
            ))}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setLinkedInModalOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
