import { supabase } from '@/lib/supabase'
import { Contact } from '@/lib/types'
import MessageGenerator from '@/components/MessageGenerator'

interface Props {
  searchParams: { contactId?: string }
}

export default async function ComposePage({ searchParams }: Props) {
  const { data } = await supabase
    .from('contacts')
    .select('id, name, title, company')
    .order('name', { ascending: true })

  const contacts = (data ?? []) as Contact[]
  const initialId = searchParams.contactId ? Number(searchParams.contactId) : undefined

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Compose Outreach</h1>
        <p className="text-gray-500 text-sm mt-1">
          Generate personalised messages powered by Claude AI
        </p>
      </div>
      <MessageGenerator contacts={contacts} initialContactId={initialId} />
    </div>
  )
}
