import Link from 'next/link'
import { Contact, STAGE_LABELS, STAGE_COLORS } from '@/lib/types'
import { formatDate } from '@/lib/utils'

interface ContactCardProps {
  contact: Contact
}

export default function ContactCard({ contact }: ContactCardProps) {
  return (
    <div className="card p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/contacts/${contact.id}`}
            className="text-sm font-semibold text-gray-900 hover:text-blue-600 transition-colors"
          >
            {contact.name}
          </Link>
          {(contact.title || contact.company) && (
            <p className="text-xs text-gray-500 mt-0.5 truncate">
              {[contact.title, contact.company].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
        <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${STAGE_COLORS[contact.stage]}`}>
          {STAGE_LABELS[contact.stage]}
        </span>
      </div>
      {contact.next_action && (
        <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
          <span>→</span>
          <span className="truncate">{contact.next_action}</span>
          {contact.next_action_at && (
            <span className="shrink-0 text-gray-400">({formatDate(contact.next_action_at)})</span>
          )}
        </p>
      )}
    </div>
  )
}
