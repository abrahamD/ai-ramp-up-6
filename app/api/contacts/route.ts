import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { PipelineStage } from '@/lib/types'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const stage = searchParams.get('stage') as PipelineStage | null

  let query = supabase
    .from('contacts')
    .select(`
      *,
      activities(created_at)
    `)
    .order('updated_at', { ascending: false })

  if (stage) {
    query = query.eq('stage', stage)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const contacts = (data ?? []).map((row: any) => {
    const acts = row.activities as { created_at: string }[] | null
    const last = acts && acts.length > 0
      ? acts.sort((a: any, b: any) => b.created_at.localeCompare(a.created_at))[0].created_at
      : null
    const { activities: _drop, ...rest } = row
    return { ...rest, last_activity_at: last }
  })

  return NextResponse.json(contacts)
}

export async function POST(request: NextRequest) {
  const body = await request.json()

  if (!body.name?.trim()) {
    return NextResponse.json({ error: 'Name is required.' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('contacts')
    .insert({
      name: body.name.trim(),
      title: body.title ?? null,
      company: body.company ?? null,
      linkedin_url: body.linkedin_url ?? null,
      email: body.email ?? null,
      stage: body.stage ?? 'identified',
      notes: body.notes ?? null,
      next_action: body.next_action ?? null,
      next_action_at: body.next_action_at ?? null,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
