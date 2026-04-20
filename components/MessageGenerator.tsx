'use client'

import { useState, useEffect, useRef } from 'react'
import { Contact } from '@/lib/types'

type Tone = 'conversational' | 'professional' | 'direct'
type MessageType = 'first_dm' | 'followup' | 'post_call'

interface MessageGeneratorProps {
  contacts: Contact[]
  initialContactId?: number
}

export default function MessageGenerator({ contacts, initialContactId }: MessageGeneratorProps) {
  const [contactId, setContactId] = useState<number | ''>(initialContactId ?? '')
  const [offer, setOffer] = useState('')
  const [tone, setTone] = useState<Tone>('conversational')
  const [messageType, setMessageType] = useState<MessageType>('first_dm')
  const [variants, setVariants] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loggedIndex, setLoggedIndex] = useState<number | null>(null)

  // Persist offer description in localStorage
  useEffect(() => {
    const saved = localStorage.getItem('outreach_offer')
    if (saved) setOffer(saved)
  }, [])

  useEffect(() => {
    if (offer) localStorage.setItem('outreach_offer', offer)
  }, [offer])

  const selectedContact = contacts.find((c) => c.id === Number(contactId))

  async function generate(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedContact || !offer.trim()) return
    setLoading(true)
    setError('')
    setVariants([])
    setLoggedIndex(null)

    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contactName: selectedContact.name,
        contactTitle: selectedContact.title ?? '',
        contactCompany: selectedContact.company ?? '',
        yourOffer: offer.trim(),
        tone,
        messageType,
      }),
    })

    const data = await res.json()
    if (!res.ok) {
      setError(data.error ?? 'Failed to generate messages.')
    } else {
      setVariants(data.variants)
    }
    setLoading(false)
  }

  async function logAsSent(index: number, text: string) {
    if (!selectedContact) return
    const res = await fetch('/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact_id: selectedContact.id, type: 'dm_sent', content: text }),
    })
    if (res.ok) {
      await fetch(`/api/contacts/${selectedContact.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'dm_sent' }),
      })
      setLoggedIndex(index)
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="space-y-8">
      <form onSubmit={generate} className="card p-6 space-y-5">
        {/* Contact selector */}
        <div>
          <label className="label">Contact</label>
          <select
            value={contactId}
            onChange={(e) => setContactId(e.target.value === '' ? '' : Number(e.target.value))}
            className="input"
            required
          >
            <option value="">Select a contact…</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.company ? `— ${c.company}` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Your offer */}
        <div>
          <label className="label">Your Offer</label>
          <textarea
            value={offer}
            onChange={(e) => setOffer(e.target.value)}
            rows={3}
            placeholder="e.g. I build AI-powered internal tools for B2B SaaS teams — from chatbots to data pipelines."
            className="input resize-none"
            required
          />
          <p className="text-xs text-gray-400 mt-1">Saved automatically to your browser.</p>
        </div>

        {/* Tone */}
        <div>
          <label className="label">Tone</label>
          <div className="flex gap-2">
            {(['conversational', 'professional', 'direct'] as Tone[]).map((t) => (
              <label key={t} className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="tone"
                  value={t}
                  checked={tone === t}
                  onChange={() => setTone(t)}
                  className="accent-blue-600"
                />
                <span className="text-sm text-gray-700 capitalize">{t}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Message type */}
        <div>
          <label className="label">Message Type</label>
          <div className="flex gap-2">
            {([
              { value: 'first_dm', label: 'First DM' },
              { value: 'followup', label: 'Follow-up' },
              { value: 'post_call', label: 'Post-call Thank You' },
            ] as { value: MessageType; label: string }[]).map((mt) => (
              <label key={mt.value} className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="messageType"
                  value={mt.value}
                  checked={messageType === mt.value}
                  onChange={() => setMessageType(mt.value)}
                  className="accent-blue-600"
                />
                <span className="text-sm text-gray-700">{mt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <button type="submit" disabled={loading || !contactId || !offer.trim()} className="btn-primary">
          {loading ? 'Generating…' : 'Generate 3 Variants'}
        </button>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>

      {/* Variants */}
      {variants.length > 0 && (
        <div className="grid md:grid-cols-3 gap-4">
          {variants.map((text, i) => (
            <div key={i} className="card p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Variant {i + 1}
                </span>
                {loggedIndex === i && (
                  <span className="text-xs text-green-600 font-medium">✓ Logged</span>
                )}
              </div>
              <p className="text-sm text-gray-800 flex-1 whitespace-pre-wrap leading-relaxed">{text}</p>
              <div className="flex gap-2">
                <button onClick={() => copyToClipboard(text)} className="btn-secondary flex-1 justify-center">
                  Copy
                </button>
                <button
                  onClick={() => logAsSent(i, text)}
                  disabled={loggedIndex !== null}
                  className="btn-primary flex-1 justify-center"
                >
                  Log as sent
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
