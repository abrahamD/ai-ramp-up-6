'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Contact } from '@/lib/types'
import { formatDate } from '@/lib/utils'

interface UpcomingActionsProps {
  contacts: Contact[]
}

export default function UpcomingActions({ contacts: initial }: UpcomingActionsProps) {
  const [contacts, setContacts] = useState(initial)
  const [loading, setLoading] = useState<number | null>(null)

  async function markDone(id: number) {
    setLoading(id)
    await fetch(`/api/contacts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ next_action: null, next_action_at: null }),
    })
    setContacts((prev) => prev.filter((c) => c.id !== id))
    setLoading(null)
  }

  if (contacts.length === 0) {
    return (
      <div className="card p-6 text-center text-gray-400 text-sm">
        No upcoming actions in the next 3 days. 🎉
      </div>
    )
  }

  return (
    <div className="card divide-y divide-gray-100">
      {contacts.map((contact) => (
        <div key={contact.id} className="flex items-center gap-4 px-5 py-4">
          <div className="flex-1 min-w-0">
            <Link
              href={`/contacts/${contact.id}`}
              className="text-sm font-semibold text-gray-900 hover:text-blue-600 transition-colors"
            >
              {contact.name}
            </Link>
            {contact.company && (
              <span className="text-xs text-gray-400 ml-2">{contact.company}</span>
            )}
            <p className="text-sm text-gray-600 mt-0.5 truncate">{contact.next_action}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-gray-400 whitespace-nowrap">
              {formatDate(contact.next_action_at ?? '')}
            </span>
            <button
              onClick={() => markDone(contact.id)}
              disabled={loading === contact.id}
              className="btn-secondary text-xs px-3 py-1.5"
            >
              {loading === contact.id ? '...' : 'Mark done'}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
