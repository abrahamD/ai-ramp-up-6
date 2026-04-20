import { supabase } from '@/lib/supabase'
import { Contact, Activity } from '@/lib/types'
import { redirect } from 'next/navigation'
import ContactDetailClient from './ContactDetailClient'

interface Props {
  params: { id: string }
}

export default async function ContactDetailPage({ params }: Props) {
  const id = Number(params.id)
  if (isNaN(id)) redirect('/contacts')

  const [contactRes, activitiesRes] = await Promise.all([
    supabase.from('contacts').select('*').eq('id', id).single(),
    supabase
      .from('activities')
      .select('*')
      .eq('contact_id', id)
      .order('created_at', { ascending: false }),
  ])

  if (contactRes.error || !contactRes.data) {
    redirect('/contacts?notFound=1')
  }

  return (
    <ContactDetailClient
      contact={contactRes.data as Contact}
      activities={(activitiesRes.data ?? []) as Activity[]}
    />
  )
}
