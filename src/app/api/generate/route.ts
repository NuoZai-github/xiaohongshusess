import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase-admin'
import { prompts } from '@/lib/prompts'

const OLLAMA_API = 'http://localhost:11434/api/generate'
const MODEL_NAME = 'qwen2.5:3b'

export async function POST(request: Request) {
  const supabase = createAdminClient()
  
  try {
    const { type, userId, accountId } = await request.json()
    
    if (!userId || !accountId) {
       return NextResponse.json({ error: 'Missing User/Account context' }, { status: 400 })
    }

    // 1. Generate with Local AI
    const response = await fetch(OLLAMA_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL_NAME,
        prompt: prompts[type as 'morning' | 'afternoon' | 'evening'],
        stream: false
      }),
      signal: AbortSignal.timeout(60000)
    })

    if (!response.ok) throw new Error('Ollama generation failed')
    const aiData = await response.json()
    const content = aiData.response

    // 2. Simple Parser
    const titleMatch = content.match(/【标题】\s*(.*)/)
    const contentMatch = content.match(/【正文】\s*([\s\S]*?)(?=【标签】|$)/)
    const tagsMatch = content.match(/【标签.*】\s*(.*)/)

    const title = titleMatch ? titleMatch[1].trim() : 'AI 智能生成'
    const body = contentMatch ? contentMatch[1].trim() : content
    const tags = tagsMatch ? tagsMatch[1].trim() : '#网页开发'

    // 3. Save to Supabase Cloud
    const { data: post, error } = await supabase
      .from('posts')
      .insert({
        user_id: userId,
        xhs_account_id: accountId,
        title,
        content: `${body}\n\n${tags}`,
        tags,
        status: 'DRAFT'
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ success: true, data: post })
    
  } catch (error: any) {
    console.error('SaaS Gen Error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
