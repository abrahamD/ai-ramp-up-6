export type PipelineStage =
  | 'identified'
  | 'dm_sent'
  | 'replied'
  | 'call_booked'
  | 'proposal_sent'
  | 'won'
  | 'lost'
  | 'paused'

export const PIPELINE_STAGES: PipelineStage[] = [
  'identified',
  'dm_sent',
  'replied',
  'call_booked',
  'proposal_sent',
  'won',
  'lost',
  'paused',
]

export const STAGE_LABELS: Record<PipelineStage, string> = {
  identified: 'Identified',
  dm_sent: 'DM Sent',
  replied: 'Replied',
  call_booked: 'Call Booked',
  proposal_sent: 'Proposal Sent',
  won: 'Won',
  lost: 'Lost',
  paused: 'Paused',
}

export const STAGE_COLORS: Record<PipelineStage, string> = {
  identified: 'bg-gray-100 text-gray-700',
  dm_sent: 'bg-blue-100 text-blue-700',
  replied: 'bg-yellow-100 text-yellow-700',
  call_booked: 'bg-purple-100 text-purple-700',
  proposal_sent: 'bg-orange-100 text-orange-700',
  won: 'bg-green-100 text-green-700',
  lost: 'bg-red-100 text-red-700',
  paused: 'bg-gray-100 text-gray-500',
}

export interface Contact {
  id: number
  name: string
  title: string | null
  company: string | null
  linkedin_url: string | null
  email: string | null
  stage: PipelineStage
  notes: string | null
  next_action: string | null
  next_action_at: string | null
  created_at: string
  updated_at: string
  last_activity_at?: string | null
}

export interface Activity {
  id: number
  contact_id: number
  type: 'dm_sent' | 'reply_received' | 'call' | 'note' | 'stage_change'
  content: string | null
  created_at: string
}

export type ActivityType = Activity['type']

export const ACTIVITY_ICONS: Record<ActivityType, string> = {
  dm_sent: '📤',
  reply_received: '📥',
  call: '📞',
  note: '📝',
  stage_change: '🔄',
}

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  dm_sent: 'DM Sent',
  reply_received: 'Reply Received',
  call: 'Call',
  note: 'Note',
  stage_change: 'Stage Change',
}

// Supabase Database type stub — extend as needed
export interface Database {
  public: {
    Tables: {
      contacts: {
        Row: Contact
        Insert: Omit<Contact, 'id' | 'created_at' | 'updated_at' | 'last_activity_at'>
        Update: Partial<Omit<Contact, 'id' | 'created_at' | 'updated_at' | 'last_activity_at'>>
      }
      activities: {
        Row: Activity
        Insert: Omit<Activity, 'id' | 'created_at'>
        Update: Partial<Omit<Activity, 'id' | 'created_at'>>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      pipeline_stage: PipelineStage
    }
  }
}
