"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Mail, Clock, GitBranch, Save, Play, Trash2, Settings, Zap, Bot, Edit, Loader2 } from "lucide-react"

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
    messageType?: "custom" | "ai_generated"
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
        message: "Hi {{first_name}}, Thanks for downloading our guide...",
        messageType: "custom",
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
        message: "Hi {{first_name}}, I noticed you haven't opened our email...",
        messageType: "custom",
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
        message: "Hi {{first_name}}, Since you're engaged, let's talk about...",
        messageType: "custom",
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
  const [isGeneratingAI, setIsGeneratingAI] = useState(false)

  // AI Generation function
  const generateAIMessage = async (prompt: string, channel: string) => {
    try {
      setIsGeneratingAI(true)
      
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
      const channelType = channel === "linkedin" ? "linkedin" : channel === "sms" ? "message" : "email"
      
      const response = await fetch(`${apiUrl}/api/v1/ai/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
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
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data.response || data.message || "Generated message content"
    } catch (error) {
      console.error('AI Generation Error:', error)
      return "Error generating AI message. Please try again or use custom message."
    } finally {
      setIsGeneratingAI(false)
    }
  }

  const handleGenerateAI = async () => {
    if (!selectedNode || !selectedNode.data.aiPrompt || !selectedNode.channel) return
    
    const aiResponse = await generateAIMessage(selectedNode.data.aiPrompt, selectedNode.channel)
    
    setSelectedNode((prev) =>
      prev ? { ...prev, data: { ...prev.data, aiResponse, message: aiResponse } } : null
    )
    
    setSelectedSequencer((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === selectedNode.id
          ? { ...n, data: { ...n.data, aiResponse, message: aiResponse } }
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
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b bg-white">
        <div>
          <h1 className="text-2xl font-semibold">Visual Sequencer</h1>
          <p className="text-gray-500">{selectedSequencer.name}</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          <Button>
            <Play className="h-4 w-4 mr-2" />
            Activate
          </Button>
        </div>
      </div>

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
        <div className="w-80 bg-white border-l p-4 overflow-y-auto">
          <h3 className="font-semibold mb-4">Properties</h3>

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
                          disabled={!selectedNode.data.aiPrompt || isGeneratingAI}
                          className="w-full bg-blue-600 hover:bg-blue-700"
                          size="sm"
                        >
                          {isGeneratingAI ? (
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
                            <Textarea
                              id="ai-response"
                              value={selectedNode.data.aiResponse}
                              onChange={(e) => updateNodeData("aiResponse", e.target.value)}
                              className="min-h-[100px] border-blue-200 focus:border-blue-400"
                              placeholder="AI generated message will appear here..."
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  <div>
                    <Label htmlFor="message">
                      {selectedNode.data.messageType === "ai_generated" ? "Final Message" : "Message"}
                    </Label>
                    <Textarea
                      id="message"
                      value={selectedNode.data.message || ""}
                      onChange={(e) => updateNodeData("message", e.target.value)}
                      className="mt-1 min-h-[120px]"
                      placeholder={
                        selectedNode.data.messageType === "ai_generated"
                          ? "Your final message (generated or manually edited)"
                          : "Enter your message content..."
                      }
                    />
                    {selectedNode.data.messageType === "ai_generated" && (
                      <p className="text-xs text-gray-500 mt-1">
                        You can edit the AI-generated message or write your own
                      </p>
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
                  <Input id="delay" type="number" value={selectedConnection.delay || 0} min="0" />
                </div>
                <div>
                  <Label htmlFor="delay-unit">Unit</Label>
                  <Select value={selectedConnection.delayUnit || "minutes"}>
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
            <div className="text-center text-gray-500 py-8">
              <Settings className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Select a node or connection to edit its properties</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
