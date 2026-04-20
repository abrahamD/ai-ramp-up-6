'use client'

import Link from 'next/link'
import { Contact, PIPELINE_STAGES, STAGE_LABELS, PipelineStage } from '@/lib/types'

const BOARD_STAGES: PipelineStage[] = [
  'identified',
  'dm_sent',
  'replied',
  'call_booked',
  'proposal_sent',
  'won',
  'lost',
]

const HIGHLIGHT_STAGES: PipelineStage[] = ['call_booked', 'proposal_sent']

const STAGE_HEADER_COLORS: Record<PipelineStage, string> = {
  identified: 'bg-gray-50 border-gray-200',
  dm_sent: 'bg-blue-50 border-blue-200',
  replied: 'bg-yellow-50 border-yellow-200',
  call_booked: 'bg-purple-50 border-purple-200',
  proposal_sent: 'bg-orange-50 border-orange-200',
  won: 'bg-green-50 border-green-200',
  lost: 'bg-red-50 border-red-200',
  paused: 'bg-gray-50 border-gray-200',
}

const STAGE_TITLE_COLORS: Record<PipelineStage, string> = {
  identified: 'text-gray-700',
  dm_sent: 'text-blue-700',
  replied: 'text-yellow-700',
  call_booked: 'text-purple-700',
  proposal_sent: 'text-orange-700',
  won: 'text-green-700',
  lost: 'text-red-700',
  paused: 'text-gray-500',
}

interface PipelineBoardProps {
  contacts: Contact[]
}

export default function PipelineBoard({ contacts }: PipelineBoardProps) {
  const byStage = BOARD_STAGES.reduce<Record<PipelineStage, Contact[]>>(
    (acc, stage) => {
      acc[stage] = contacts.filter((c) => c.stage === stage)
      return acc
    },
    {} as Record<PipelineStage, Contact[]>
  )

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-3 min-w-max pb-2">
        {BOARD_STAGES.map((stage) => {
          const stageContacts = byStage[stage]
          const isHighlight = HIGHLIGHT_STAGES.includes(stage)

          return (
            <div
              key={stage}
              className={`w-44 rounded-xl border ${STAGE_HEADER_COLORS[stage]} flex flex-col`}
            >
              <div className="p-3 border-b border-inherit">
                <p className={`text-xs font-semibold uppercase tracking-wide ${STAGE_TITLE_COLORS[stage]}`}>
                  {STAGE_LABELS[stage]}
                </p>
                <p className="text-xl font-bold text-gray-800 mt-0.5">{stageContacts.length}</p>
              </div>
              <ul className="p-2 flex flex-col gap-1 flex-1">
                {stageContacts.map((contact) => (
                  <li key={contact.id}>
                    <Link
                      href={`/contacts/${contact.id}`}
                      className={`block px-2 py-1.5 rounded-lg text-sm transition-colors ${
                        isHighlight
                          ? 'bg-white border border-purple-200 text-purple-800 font-medium hover:bg-purple-50'
                          : 'text-gray-700 hover:bg-white hover:shadow-sm'
                      }`}
                    >
                      <span className="font-medium leading-tight">{contact.name}</span>
                      {contact.company && (
                        <span className="block text-xs text-gray-400 truncate">{contact.company}</span>
                      )}
                    </Link>
                  </li>
                ))}
                {stageContacts.length === 0 && (
                  <li className="text-xs text-gray-400 px-2 py-1 italic">Empty</li>
                )}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}
