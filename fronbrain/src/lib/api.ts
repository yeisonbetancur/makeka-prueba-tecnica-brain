const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export interface QAPair {
  question: string
  answer: string
}

export interface ToneConfig {
  id: string
  ducap_id: string
  formality: 'formal' | 'neutral' | 'casual'
  personality: string
  language: string
  extra_instructions: string
  created_at: string
}

export interface Ducap {
  id: string
  company_name: string
  product_name: string
  status: 'active' | 'in_review'
  knowledge_base_name: string
  is_active: boolean
  qa_pairs: QAPair[]
  created_at: string
  tone_config?: ToneConfig[]
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  ducaps: {
    list: () => request<Ducap[]>('/ducaps/'),
    get: (id: string) => request<Ducap>(`/ducaps/${id}`),
    getActive: () => request<Ducap | null>('/ducaps/active'),
    getTemplate: () => request<{ qa_pairs: QAPair[] }>('/ducaps/template'),
    create: (body: { company_name: string; product_name: string; knowledge_base_name: string; qa_pairs: QAPair[] }) =>
      request<Ducap>('/ducaps/', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: Partial<Ducap>) =>
      request<Ducap>(`/ducaps/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    activate: (id: string) =>
      request<{ message: string; ducap: Ducap }>(`/ducaps/${id}/activate`, { method: 'POST' }),
    delete: (id: string) =>
      request<{ message: string }>(`/ducaps/${id}`, { method: 'DELETE' }),
  },
  tone: {
    get: (ducapId: string) => request<ToneConfig>(`/tone/${ducapId}`),
    update: (ducapId: string, body: Partial<ToneConfig>) =>
      request<ToneConfig>(`/tone/${ducapId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  },
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export async function streamChat(
  messages: ChatMessage[],
  onChunk: (text: string) => void,
  onDone: () => void,
  onError: (err: string) => void
) {
  try {
    const res = await fetch(`${BASE}/chat/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Unknown error' }))
      onError(err.detail || `HTTP ${res.status}`)
      return
    }

    const reader = res.body?.getReader()
    const decoder = new TextDecoder()
    if (!reader) return

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split('\n').filter(l => l.startsWith('data: '))

      for (const line of lines) {
        const data = line.slice(6).trim()
        if (data === '[DONE]') { onDone(); return }
        try {
          const parsed = JSON.parse(data)
          if (parsed.text) onChunk(parsed.text)
        } catch {}
      }
    }
    onDone()
  } catch (err: any) {
    onError(err.message || 'Connection error')
  }
}
