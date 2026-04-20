'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Contact, Activity, PipelineStage, STAGE_LABELS, STAGE_COLORS } from '@/lib/types'
import { formatDate } from '@/lib/utils'
import StageSelect from '@/components/StageSelect'
import ActivityTimeline from '@/components/ActivityTimeline'

interface ContactDetailClientProps {
  contact: Contact
  activities: Activity[]
}

export default function ContactDetailClient({ contact: initial, activities }: ContactDetailClientProps) {
  const router = useRouter()
  const [contact, setContact] = useState(initial)
  const [nextAction, setNextAction] = useState(contact.next_action ?? '')
  const [nextActionAt, setNextActionAt] = useState(contact.next_action_at ?? '')
  const [savingAction, setSavingAction] = useState(false)
  const [savingStage, setSavingStage] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  async function updateStage(stage: PipelineStage) {
    if (stage === contact.stage) return
    setSavingStage(true)
    const [patchRes] = await Promise.all([
      fetch(`/api/contacts/${contact.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage }),
      }),
      fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact_id: contact.id,
          type: 'stage_change',
          content: `Stage changed from ${STAGE_LABELS[contact.stage]} to ${STAGE_LABELS[stage]}`,
        }),
      }),
    ])
    if (patchRes.ok) {
      const updated = await patchRes.json()
      setContact(updated)
    }
    setSavingStage(false)
  }

  async function saveNextAction() {
    setSavingAction(true)
    const res = await fetch(`/api/contacts/${contact.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        next_action: nextAction || null,
        next_action_at: nextActionAt || null,
      }),
    })
    if (res.ok) {
      const updated = await res.json()
      setContact(updated)
    }
    setSavingAction(false)
  }

  async function deleteContact() {
    setDeleting(true)
    await fetch(`/api/contacts/${contact.id}`, { method: 'DELETE' })
    router.push('/contacts')
  }

  // Find most recent dm_sent activity
  const lastDm = activities.find((a) => a.type === 'dm_sent')

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-gray-900">{contact.name}</h1>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STAGE_COLORS[contact.stage]}`}>
              {STAGE_LABELS[contact.stage]}
            </span>
          </div>
          <p className="text-gray-500 text-sm mt-1">
            {[contact.title, contact.company].filter(Boolean).join(' · ')}
          </p>
          <div className="flex items-center gap-4 mt-2 flex-wrap">
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="text-sm text-blue-600 hover:underline">
                {contact.email}
              </a>
            )}
            {contact.linkedin_url && (
              <a
                href={contact.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:underline"
              >
                LinkedIn →
              </a>
            )}
          </div>
        </div>
        <Link href={`/compose?contactId=${contact.id}`} className="btn-primary">
          Generate Outreach Message
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stage selector */}
          <div className="card p-5">
            <StageSelect value={contact.stage} onChange={updateStage} disabled={savingStage} />
            {savingStage && <p className="text-xs text-gray-400 mt-2">Updating stage…</p>}
          </div>

          {/* Activity timeline */}
          <div className="card p-5">
            <h2 className="text-base font-semibold text-gray-800 mb-4">Activity</h2>
            <ActivityTimeline contactId={contact.id} initialActivities={activities} />
          </div>

          {/* Last DM */}
          {lastDm && (
            <div className="card p-5">
              <h2 className="text-base font-semibold text-gray-800 mb-2">Last Sent Message</h2>
              <p className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 rounded-lg p-3 border border-gray-200">
                {lastDm.content}
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Sent {formatDate(lastDm.created_at)}
              </p>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Next action */}
          <div className="card p-5 space-y-3">
            <h2 className="text-base font-semibold text-gray-800">Next Action</h2>
            <div>
              <label className="label">Action</label>
              <input
                className="input"
                value={nextAction}
                onChange={(e) => setNextAction(e.target.value)}
                placeholder="e.g. Follow up on Thursday"
              />
            </div>
            <div>
              <label className="label">Due Date</label>
              <input
                className="input"
                type="date"
                value={nextActionAt}
                onChange={(e) => setNextActionAt(e.target.value)}
              />
            </div>
            <button onClick={saveNextAction} disabled={savingAction} className="btn-primary w-full justify-center">
              {savingAction ? 'Saving…' : 'Save'}
            </button>
          </div>

          {/* Notes */}
          {contact.notes && (
            <div className="card p-5">
              <h2 className="text-base font-semibold text-gray-800 mb-2">Notes</h2>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{contact.notes}</p>
            </div>
          )}

          {/* Danger zone */}
          <div className="card p-5 border-red-200">
            <h2 className="text-base font-semibold text-red-700 mb-3">Danger Zone</h2>
            {!confirmDelete ? (
              <button
                onClick={() => setConfirmDelete(true)}
                className="btn-danger w-full justify-center"
              >
                Delete Contact
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-red-600">
                  This will permanently delete {contact.name} and all their activities. Are you sure?
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="btn-secondary flex-1 justify-center"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={deleteContact}
                    disabled={deleting}
                    className="btn-danger flex-1 justify-center"
                  >
                    {deleting ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
