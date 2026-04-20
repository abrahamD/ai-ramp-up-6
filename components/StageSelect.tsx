'use client'

import { PipelineStage, PIPELINE_STAGES, STAGE_LABELS, STAGE_COLORS } from '@/lib/types'

interface StageSelectProps {
  value: PipelineStage
  onChange: (stage: PipelineStage) => void
  disabled?: boolean
}

export default function StageSelect({ value, onChange, disabled }: StageSelectProps) {
  return (
    <div className="space-y-2">
      <label className="label">Stage</label>
      <div className="flex flex-wrap gap-2">
        {PIPELINE_STAGES.map((stage) => (
          <button
            key={stage}
            type="button"
            disabled={disabled}
            onClick={() => onChange(stage)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
              value === stage
                ? `${STAGE_COLORS[stage]} border-current ring-2 ring-offset-1 ring-current opacity-100`
                : 'bg-gray-100 text-gray-500 border-transparent hover:bg-gray-200 opacity-70'
            } disabled:cursor-not-allowed`}
          >
            {STAGE_LABELS[stage]}
          </button>
        ))}
      </div>
    </div>
  )
}
