export interface Position {
    x: number
    y: number
  }
  
// LinkedIn specific action types
export type LinkedInAction = 
  | "open_profile"
  | "connection_request"
  | "connection_accepted"
  | "inmail"
  | "linkedin_message"
  | "connection_ignored"
  | "inmail_credits_left"

// LinkedIn message types
export type LinkedInMessageType = "InMail" | "Message"

export interface SequencerNode {
  id: string
  type: "trigger" | "action" | "linkedin" | "send_inmail"
  channel?: "email" | "linkedin" | "sms"
  position: Position
  data: {
    title: string
    description?: string
    subject?: string
    message?: string
    messageId?: string
    messageType?: "custom" | "InMail" | "ai_generated"
    messageFormat?: "html" | "text"
    aiPrompt?: string
    aiResponse?: string
    // LinkedIn specific fields
    linkedinAction?: LinkedInAction
    hasCondition?: boolean
    conditionText?: string
    linkedinMessageType?: LinkedInMessageType
  }
}
  
export interface Connection {
  id: string
  source: string
  target: string
  delay?: number
  delayUnit?: "minutes" | "hours" | "days"
  // For conditional connections
  condition?: "yes" | "no"
}
  
  export interface VisualSequencer {
    id: string
    name: string
    description: string
    nodes: SequencerNode[]
    connections: Connection[]
    isActive: boolean
  }

// LinkedIn action options
export const LINKEDIN_ACTIONS = [
  {
    value: "open_profile" as LinkedInAction,
    label: "Lead is open profile",
    description: "Trigger when lead views your profile"
  },
  {
    value: "connection_request" as LinkedInAction,
    label: "Send Connection Request",
    description: "Send a connection request to the lead"
  },
  {
    value: "connection_accepted" as LinkedInAction,
    label: "Connection Accepted",
    description: "Trigger when connection request is accepted"
  },
  {
    value: "inmail_credits_left" as LinkedInAction,
    label: "inMail Credits Left",
    description: "Check if inMail credits are available"
  }
]

export const mockSequencer: VisualSequencer = {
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