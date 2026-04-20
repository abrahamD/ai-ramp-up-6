import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'

const RequestSchema = z.object({
  contactName: z.string().min(1),
  contactTitle: z.string(),
  contactCompany: z.string(),
  yourOffer: z.string().min(1),
  tone: z.enum(['conversational', 'professional', 'direct']),
  messageType: z.enum(['first_dm', 'followup', 'post_call']),
})

const VariantsSchema = z.array(z.string()).length(3)

const SYSTEM_PROMPT = `You are an expert at writing personalised B2B outreach messages for freelance developers.
You write messages that are specific, genuine, and focused on the recipient's situation —
never generic, never pushy. Messages should be under 100 words. No subject lines.
No "I hope this finds you well." Always end with a clear, low-pressure question.`

function buildUserPrompt(data: z.infer<typeof RequestSchema>): string {
  const messageTypeLabel: Record<string, string> = {
    first_dm: 'first outreach DM',
    followup: 'follow-up message',
    post_call: 'post-call thank you',
  }

  return `Write a ${messageTypeLabel[data.messageType]} to ${data.contactName}, ${data.contactTitle} at ${data.contactCompany}.

Tone: ${data.tone}
My offer: ${data.yourOffer}

Return exactly 3 message variants as a JSON array of strings. No other text. Example format:
["Message 1 text", "Message 2 text", "Message 3 text"]`
}

async function callClaude(client: Anthropic, prompt: string): Promise<string[]> {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = message.content
    .filter((block) => block.type === 'text')
    .map((block) => (block as { type: 'text'; text: string }).text)
    .join('')

  const parsed = JSON.parse(text)
  return VariantsSchema.parse(parsed)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = RequestSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request: ' + parsed.error.message },
      { status: 400 }
    )
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  const prompt = buildUserPrompt(parsed.data)

  try {
    const variants = await callClaude(client, prompt)
    return NextResponse.json({ variants })
  } catch {
    // Retry once on any failure (invalid JSON or API error)
    try {
      const variants = await callClaude(client, prompt)
      return NextResponse.json({ variants })
    } catch (retryError) {
      return NextResponse.json(
        { error: 'Failed to generate messages. Please try again.' },
        { status: 422 }
      )
    }
  }
}
