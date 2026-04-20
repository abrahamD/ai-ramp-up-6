import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

const seedContacts = [
  {
    name: 'Alex Chen',
    title: 'CTO',
    company: 'Fieldnotes AI',
    linkedin_url: 'https://linkedin.com/in/alexchen-fieldnotes',
    email: 'alex@fieldnotesai.com',
    stage: 'call_booked',
    notes: 'Met at AI Summit. Interested in automating their data pipeline. Call booked for next Thursday.',
    next_action: 'Prepare discovery call questions',
    next_action_at: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    name: 'Sara Okonkwo',
    title: 'Founder',
    company: 'Loopback Labs',
    linkedin_url: 'https://linkedin.com/in/saraokonkwo',
    email: 'sara@loopbacklabs.io',
    stage: 'replied',
    notes: 'She replied asking about my experience with LLM integrations. Warm lead.',
    next_action: 'Follow up with case study',
    next_action_at: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    name: 'Marcus Rivera',
    title: 'VP of Product',
    company: 'Stackwise',
    linkedin_url: 'https://linkedin.com/in/marcusrivera-stackwise',
    email: 'marcus@stackwise.com',
    stage: 'proposal_sent',
    notes: 'Sent a proposal for building an internal knowledge base assistant. Awaiting feedback.',
    next_action: 'Follow up if no response',
    next_action_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    name: 'Priya Nair',
    title: 'Head of Engineering',
    company: 'Meridian Health',
    linkedin_url: 'https://linkedin.com/in/priyanair',
    email: 'priya@meridianhealth.io',
    stage: 'dm_sent',
    notes: 'Cold DM sent about their manual reporting problem. Mentioned they export CSVs manually every week.',
    next_action: 'Follow up if no reply',
    next_action_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    name: 'Jordan Blake',
    title: 'CEO',
    company: 'ClearOps',
    linkedin_url: 'https://linkedin.com/in/jordanblake-clearops',
    email: 'jordan@clearops.co',
    stage: 'won',
    notes: 'First client! Building an AI-powered ops dashboard. Contract signed April 15.',
    next_action: 'Kick off project kickoff call',
    next_action_at: new Date(Date.now() + 0).toISOString().split('T')[0],
  },
]

const seedActivities = [
  {
    contactIndex: 0, // Alex Chen
    activities: [
      { type: 'dm_sent', content: 'Hi Alex, I noticed Fieldnotes AI is expanding its data team. I build AI pipelines for SaaS companies — would love to share how I helped a similar team cut their processing time by 60%. Worth a quick chat?' },
      { type: 'reply_received', content: 'Hey! Yes, we\'re actually struggling with our data ingestion right now. Let\'s find 30 minutes.' },
      { type: 'stage_change', content: 'Stage changed from Replied to Call Booked' },
    ],
  },
  {
    contactIndex: 1, // Sara Okonkwo
    activities: [
      { type: 'dm_sent', content: 'Sara, Loopback Labs\' recent post on reducing ops overhead caught my eye. I specialize in building LLM-powered automations for founder-led teams. Could I share a quick example relevant to your stack?' },
      { type: 'reply_received', content: 'Interesting! What\'s your experience with OpenAI vs Anthropic integrations?' },
      { type: 'stage_change', content: 'Stage changed from DM Sent to Replied' },
    ],
  },
  {
    contactIndex: 2, // Marcus Rivera
    activities: [
      { type: 'dm_sent', content: 'Marcus, I saw Stackwise is scaling fast. I build internal AI tools for product teams — things like knowledge bases, auto-generated release notes, and triage assistants. Relevant?' },
      { type: 'reply_received', content: 'Actually yes — we\'ve been talking about an internal assistant. Let\'s jump on a call.' },
      { type: 'call', content: 'Discovery call — 45 min. They need an internal Confluence search assistant with AI summaries. Budget ~$8k. Decision in 2 weeks.' },
      { type: 'stage_change', content: 'Stage changed from Call Booked to Proposal Sent' },
    ],
  },
  {
    contactIndex: 3, // Priya Nair
    activities: [
      { type: 'dm_sent', content: 'Priya, engineering teams at health companies often spend hours on compliance reports. I build AI tools that automate exactly that — would it make sense to show you a 5-minute demo?' },
    ],
  },
  {
    contactIndex: 4, // Jordan Blake
    activities: [
      { type: 'dm_sent', content: 'Jordan, ClearOps seems to be handling complex multi-warehouse ops manually. I build lean AI dashboards that surface the right signals automatically. 15 minutes to explore fit?' },
      { type: 'reply_received', content: 'You caught me at the right time. We\'re drowning in manual ops reporting.' },
      { type: 'call', content: 'Discovery call — 60 min. Very aligned. They want a realtime ops dashboard with anomaly detection. Budget $15k. Agreed to move forward.' },
      { type: 'stage_change', content: 'Stage changed from Call Booked to Won' },
      { type: 'note', content: 'Contract signed. Project starts May 1. Will use this as a reference case study.' },
    ],
  },
]

async function seed() {
  console.log('🌱 Seeding database...')

  // Insert contacts
  const { data: insertedContacts, error: contactError } = await supabase
    .from('contacts')
    .insert(seedContacts)
    .select()

  if (contactError) {
    console.error('Failed to insert contacts:', contactError.message)
    process.exit(1)
  }

  console.log(`✅ Inserted ${insertedContacts.length} contacts`)

  // Insert activities
  for (const seed of seedActivities) {
    const contact = insertedContacts[seed.contactIndex]
    if (!contact) continue

    // Insert activities with slight time offsets so ordering makes sense
    for (let i = 0; i < seed.activities.length; i++) {
      const offsetMs = (seed.activities.length - i) * 3 * 24 * 60 * 60 * 1000
      const createdAt = new Date(Date.now() - offsetMs).toISOString()

      const { error } = await supabase.from('activities').insert({
        contact_id: contact.id,
        type: seed.activities[i].type,
        content: seed.activities[i].content,
        created_at: createdAt,
      })

      if (error) {
        console.warn(`Warning: Failed to insert activity for ${contact.name}: ${error.message}`)
      }
    }
  }

  console.log('✅ Inserted activities')
  console.log('🎉 Seed complete!')
}

seed()
