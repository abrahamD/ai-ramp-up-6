'use client'

import { useState } from 'react'
import { Activity, ACTIVITY_ICONS, ACTIVITY_LABELS } from '@/lib/types'
import { relativeTime } from '@/lib/utils'

interface ActivityTimelineProps {
  contactId: number
  initialActivities: Activity[]
}

export default function ActivityTimeline({ contactId, initialActivities }: ActivityTimelineProps) {
  const [activities, setActivities] = useState(initialActivities)
  const [noteText, setNoteText] = useState('')
  const [saving, setSaving] = useState(false)

  async function addNote(e: React.FormEvent) {
    e.preventDefault()
    if (!noteText.trim()) return
    setSaving(true)
    const res = await fetch('/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact_id: contactId, type: 'note', content: noteText.trim() }),
    })
    if (res.ok) {
      const newActivity: Activity = await res.json()
      setActivities((prev) => [newActivity, ...prev])
      setNoteText('')
    }
    setSaving(false)
  }

  return (
    <div className="space-y-4">
      {/* Add note form */}
      <form onSubmit={addNote} className="flex gap-2">
        <input
          type="text"
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Add a note…"
          className="input flex-1"
        />
        <button type="submit" disabled={saving || !noteText.trim()} className="btn-primary">
          {saving ? 'Saving…' : 'Add note'}
        </button>
      </form>

      {/* Timeline */}
      <div className="space-y-3">
        {activities.length === 0 && (
          <p className="text-sm text-gray-400 italic">No activity yet.</p>
        )}
        {activities.map((activity) => (
          <div key={activity.id} className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-base">
              {ACTIVITY_ICONS[activity.type as keyof typeof ACTIVITY_ICONS] ?? '•'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-gray-700">
                  {ACTIVITY_LABELS[activity.type as keyof typeof ACTIVITY_LABELS] ?? activity.type}
                </span>
                <span className="text-xs text-gray-400">{relativeTime(activity.created_at)}</span>
              </div>
              {activity.content && (
                <p className="text-sm text-gray-600 mt-0.5 whitespace-pre-wrap">{activity.content}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
