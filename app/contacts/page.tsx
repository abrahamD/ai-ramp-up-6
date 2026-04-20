import { supabase } from '@/lib/supabase'
import { Contact } from '@/lib/types'
import ContactsClient from './ContactsClient'

export default async function ContactsPage() {
  const { data, error } = await supabase
    .from('contacts')
    .select(`
      *,
      activities(created_at)
    `)
    .order('updated_at', { ascending: false })

  const contacts: Contact[] = (data ?? []).map((row: any) => {
    const acts = row.activities as { created_at: string }[] | null
    const last = acts && acts.length > 0
      ? acts.sort((a, b) => b.created_at.localeCompare(a.created_at))[0].created_at
      : null
    const { activities: _drop, ...rest } = row
    return { ...rest, last_activity_at: last } as Contact
  })

  return <ContactsClient initialContacts={contacts} />
}
