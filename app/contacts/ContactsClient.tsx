'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Contact, PIPELINE_STAGES, STAGE_LABELS, STAGE_COLORS, PipelineStage } from '@/lib/types'
import { formatDate, relativeTime, toCSV, downloadCSV } from '@/lib/utils'
import AddContactModal from '@/components/AddContactModal'

type SortKey = 'created_at' | 'next_action_at' | 'stage'

interface ContactsClientProps {
  initialContacts: Contact[]
}

export default function ContactsClient({ initialContacts }: ContactsClientProps) {
  const [contacts, setContacts] = useState(initialContacts)
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<PipelineStage | ''>('')
  const [sort, setSort] = useState<SortKey>('created_at')
  const [showModal, setShowModal] = useState(false)

  const filtered = useMemo(() => {
    let list = contacts
    if (stageFilter) list = list.filter((c) => c.stage === stageFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.company ?? '').toLowerCase().includes(q)
      )
    }
    return [...list].sort((a, b) => {
      if (sort === 'stage') return a.stage.localeCompare(b.stage)
      if (sort === 'next_action_at') {
        const aDate = a.next_action_at ?? '9999'
        const bDate = b.next_action_at ?? '9999'
        return aDate.localeCompare(bDate)
      }
      return b.created_at.localeCompare(a.created_at)
    })
  }, [contacts, search, stageFilter, sort])

  function handleExport() {
    const rows = filtered.map((c) => ({
      Name: c.name,
      Title: c.title ?? '',
      Company: c.company ?? '',
      Email: c.email ?? '',
      LinkedIn: c.linkedin_url ?? '',
      Stage: STAGE_LABELS[c.stage],
      'Next Action': c.next_action ?? '',
      'Next Action Date': formatDate(c.next_action_at ?? ''),
      'Created At': formatDate(c.created_at),
    }))
    downloadCSV(toCSV(rows), 'contacts.csv')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
          <p className="text-gray-500 text-sm mt-1">{contacts.length} total</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="btn-secondary">
            Export CSV
          </button>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Add Contact
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <input
          type="search"
          placeholder="Search name or company…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input max-w-xs"
        />
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value as PipelineStage | '')}
          className="input max-w-[180px]"
        >
          <option value="">All stages</option>
          {PIPELINE_STAGES.map((s) => (
            <option key={s} value={s}>{STAGE_LABELS[s]}</option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="input max-w-[180px]"
        >
          <option value="created_at">Sort: Date added</option>
          <option value="next_action_at">Sort: Next action</option>
          <option value="stage">Sort: Stage</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Company</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">Title</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Stage</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Last Activity</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">Next Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400 italic">
                    No contacts found.
                  </td>
                </tr>
              )}
              {filtered.map((contact) => (
                <tr key={contact.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link
                      href={`/contacts/${contact.id}`}
                      className="font-medium text-gray-900 hover:text-blue-600 transition-colors"
                    >
                      {contact.name}
                    </Link>
                    {contact.email && (
                      <p className="text-xs text-gray-400 truncate max-w-[160px]">{contact.email}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{contact.company ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">{contact.title ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STAGE_COLORS[contact.stage]}`}>
                      {STAGE_LABELS[contact.stage]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell text-xs">
                    {contact.last_activity_at ? relativeTime(contact.last_activity_at) : '—'}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {contact.next_action ? (
                      <div>
                        <p className="text-gray-700 truncate max-w-[180px]">{contact.next_action}</p>
                        <p className="text-xs text-gray-400">{formatDate(contact.next_action_at ?? '')}</p>
                      </div>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <AddContactModal
          onClose={() => setShowModal(false)}
          onAdded={(contact) => setContacts((prev) => [contact, ...prev])}
        />
      )}
    </div>
  )
}
