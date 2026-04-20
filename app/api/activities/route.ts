import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  const body = await request.json()

  if (!body.contact_id || !body.type) {
    return NextResponse.json({ error: 'contact_id and type are required.' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('activities')
    .insert({
      contact_id: body.contact_id,
      type: body.type,
      content: body.content ?? null,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
