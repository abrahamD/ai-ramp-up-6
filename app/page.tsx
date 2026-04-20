import { supabase } from '@/lib/supabase'
import { Contact, PIPELINE_STAGES, PipelineStage } from '@/lib/types'
import StatCard from '@/components/StatCard'
import PipelineBoard from '@/components/PipelineBoard'
import UpcomingActions from '@/components/UpcomingActions'
import { startOfWeek } from '@/lib/utils'

async function getDashboardData() {
  const [contactsRes, activitiesThisWeekRes, upcomingRes] = await Promise.all([
    supabase.from('contacts').select('*').order('updated_at', { ascending: false }),
    supabase
      .from('activities')
      .select('id', { count: 'exact' })
      .eq('type', 'dm_sent')
      .gte('created_at', startOfWeek().toISOString()),
    supabase
      .from('contacts')
      .select('*')
      .not('next_action_at', 'is', null)
      .lte('next_action_at', new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
      .order('next_action_at', { ascending: true }),
  ])

  return {
    contacts: (contactsRes.data ?? []) as Contact[],
    dmsThisWeek: activitiesThisWeekRes.count ?? 0,
    upcoming: (upcomingRes.data ?? []) as Contact[],
  }
}

export default async function DashboardPage() {
  const { contacts, dmsThisWeek, upcoming } = await getDashboardData()

  const callsBooked = contacts.filter((c) => c.stage === 'call_booked').length
  const won = contacts.filter((c) => c.stage === 'won').length
  const lost = contacts.filter((c) => c.stage === 'lost').length
  const conversionRate =
    won + lost > 0 ? Math.round((won / (won + lost)) * 100) : 0

  const boardContacts = contacts.filter((c) => c.stage !== 'paused')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Your outreach pipeline overview</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total in Pipeline" value={contacts.length} />
        <StatCard label="DMs This Week" value={dmsThisWeek} />
        <StatCard label="Calls Booked" value={callsBooked} />
        <StatCard label="Conversion Rate" value={`${conversionRate}%`} />
      </div>

      {/* Pipeline board */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Pipeline</h2>
        <PipelineBoard contacts={boardContacts} />
      </div>

      {/* Upcoming actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Actions</h2>
        <UpcomingActions contacts={upcoming} />
      </div>
    </div>
  )
}
