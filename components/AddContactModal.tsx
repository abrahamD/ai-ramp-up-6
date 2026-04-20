'use client'

import { useState } from 'react'
import { Contact, PIPELINE_STAGES, STAGE_LABELS, PipelineStage } from '@/lib/types'

interface AddContactModalProps {
  onClose: () => void
  onAdded: (contact: Contact) => void
}

export default function AddContactModal({ onClose, onAdded }: AddContactModalProps) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    title: '',
    company: '',
    linkedin_url: '',
    email: '',
    stage: 'identified' as PipelineStage,
    notes: '',
    next_action: '',
    next_action_at: '',
  })

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const body = Object.fromEntries(
      Object.entries(form).filter(([, v]) => v !== '')
    )
    const res = await fetch('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) {
      const contact: Contact = await res.json()
      onAdded(contact)
      onClose()
    } else {
      const data = await res.json()
      setError(data.error ?? 'Failed to add contact.')
    }
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Add Contact</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          <div>
            <label className="label">Name *</label>
            <input required className="input" value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Title</label>
              <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} />
            </div>
            <div>
              <label className="label">Company</label>
              <input className="input" value={form.company} onChange={(e) => set('company', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">LinkedIn URL</label>
            <input className="input" type="url" value={form.linkedin_url} onChange={(e) => set('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/..." />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
          </div>
          <div>
            <label className="label">Stage</label>
            <select className="input" value={form.stage} onChange={(e) => set('stage', e.target.value)}>
              {PIPELINE_STAGES.map((s) => (
                <option key={s} value={s}>{STAGE_LABELS[s]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input resize-none" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Next Action</label>
              <input className="input" value={form.next_action} onChange={(e) => set('next_action', e.target.value)} placeholder="e.g. Follow up" />
            </div>
            <div>
              <label className="label">Due Date</label>
              <input className="input" type="date" value={form.next_action_at} onChange={(e) => set('next_action_at', e.target.value)} />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? 'Adding…' : 'Add Contact'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
