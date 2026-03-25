import { prisma } from './db'
import { prompts } from './prompts'

const OLLAMA_API = 'http://localhost:11434/api/generate'
const MODEL_NAME = 'qwen2.5:3b'

export async function generateContent(type: 'morning' | 'afternoon' | 'evening') {
  const prompt = prompts[type]
  
  try {
    const response = await fetch(OLLAMA_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL_NAME,
        prompt: prompt,
        stream: false
      }),
      // Local AI generation might take some time
      signal: AbortSignal.timeout(60000) 
    })

    if (!response.ok) {
      throw new Error(`Ollama API Error: ${response.statusText}`)
    }

    const data = await response.json()
    const content = data.response

    // Parse output
    // Assuming format contains 【标题】xxx 【正文】xxx 【标签】xxx
    const titleMatch = content.match(/【标题】\\s*(.*)/)
    const contentMatch = content.match(/【正文】\\s*([\\s\\S]*?)(?=【标签】|$)/)
    const tagsMatch = content.match(/【标签.*】\\s*(.*)/)

    const parsedTitle = titleMatch ? titleMatch[1].trim() : '自动生成标题'
    let parsedContent = contentMatch ? contentMatch[1].trim() : content
    const parsedTags = tagsMatch ? tagsMatch[1].trim() : '#网页开发 #接单'

    // Combine content and tags for the final post body
    const finalContent = `${parsedContent}\n\n${parsedTags}`

    // Figure out scheduled time
    const _now = new Date()
    let scheduledAt = new Date()
    if (type === 'morning') scheduledAt.setHours(10, 0, 0, 0)
    if (type === 'afternoon') scheduledAt.setHours(16, 0, 0, 0)
    if (type === 'evening') scheduledAt.setHours(20, 0, 0, 0)

    if (scheduledAt < _now) {
      // If time has passed today, schedule for tomorrow
      scheduledAt.setDate(scheduledAt.getDate() + 1)
    }

    // Save to database
    const post = await prisma.post.create({
      data: {
        title: parsedTitle,
        content: finalContent,
        tags: parsedTags,
        status: 'DRAFT',
        scheduledAt: scheduledAt,
      }
    })

    return post;
  } catch (error) {
    console.error('Failed to generate content:', error)
    throw error
  }
}
