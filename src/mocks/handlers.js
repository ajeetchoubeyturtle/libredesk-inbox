import { http, HttpResponse } from 'msw'
import {
  mockUser,
  mockAgents,
  mockTeams,
  mockInboxes,
  mockTags,
  mockStatuses,
  mockPriorities,
  mockConversations,
  mockMessages,
  mockConfig,
  mockSettings,
} from './data.js'

// Helper to wrap a response in the standard { data: ... } envelope the frontend expects
const ok = (data) => HttpResponse.json({ data })

// ─── Auth ────────────────────────────────────────────────────────────────────

export const handlers = [
  // Config & settings (called on app boot before pinia is ready – must be fast)
  http.get('/api/v1/config', () => ok(mockConfig)),
  http.get('/api/v1/settings/:key', () => ok(mockSettings)),
  http.put('/api/v1/settings/:key', () => ok({})),

  // Language file
  http.get('/api/v1/lang/:lang', async ({ params }) => {
    try {
      const lang = await import(`../../i18n/${params.lang}.json`)
      return HttpResponse.json(lang.default)
    } catch {
      const en = await import('../../i18n/en.json')
      return HttpResponse.json(en.default)
    }
  }),

  // Auth
  http.post('/api/v1/auth/login', () =>
    ok({ token: 'mock-token', user: mockUser })
  ),

  // Current user
  http.get('/api/v1/agents/me', () => ok(mockUser)),
  http.put('/api/v1/agents/me', () => ok(mockUser)),
  http.put('/api/v1/agents/me/availability', () => ok({})),
  http.get('/api/v1/agents/me/teams', () => ok(mockTeams)),
  http.delete('/api/v1/agents/me/avatar', () => ok({})),

  // Agents
  http.get('/api/v1/agents', () => ok(mockAgents)),
  http.get('/api/v1/agents/compact', () => ok(mockAgents)),
  http.get('/api/v1/agents/:id', ({ params }) => {
    const agent = mockAgents.find((a) => a.id === Number(params.id))
    return agent ? ok(agent) : HttpResponse.json({ message: 'Not found' }, { status: 404 })
  }),

  // Teams
  http.get('/api/v1/teams', () => ok(mockTeams)),
  http.get('/api/v1/teams/compact', () => ok(mockTeams)),
  http.get('/api/v1/teams/:id', ({ params }) => {
    const team = mockTeams.find((t) => t.id === Number(params.id))
    return team ? ok(team) : HttpResponse.json({ message: 'Not found' }, { status: 404 })
  }),

  // Inboxes
  http.get('/api/v1/inboxes', () => ok(mockInboxes)),
  http.get('/api/v1/inboxes/:id', ({ params }) => {
    const inbox = mockInboxes.find((i) => i.id === Number(params.id))
    return inbox ? ok(inbox) : HttpResponse.json({ message: 'Not found' }, { status: 404 })
  }),

  // Tags
  http.get('/api/v1/tags', () => ok(mockTags)),
  http.post('/api/v1/conversations/:uuid/tags', () => ok({})),

  // Statuses & priorities
  http.get('/api/v1/statuses', () => ok(mockStatuses)),
  http.get('/api/v1/priorities', () => ok(mockPriorities)),

  // ─── Conversations ──────────────────────────────────────────────────────────

  http.get('/api/v1/conversations/assigned', () =>
    ok({ data: mockConversations, meta: { total: mockConversations.length, page: 1 } })
  ),
  http.get('/api/v1/conversations/unassigned', () =>
    ok({ data: mockConversations.filter((c) => !c.assignee), meta: { total: 1, page: 1 } })
  ),
  http.get('/api/v1/conversations/all', () =>
    ok({ data: mockConversations, meta: { total: mockConversations.length, page: 1 } })
  ),
  http.get('/api/v1/conversations/mentioned', () =>
    ok({ data: [], meta: { total: 0, page: 1 } })
  ),
  http.get('/api/v1/teams/:teamID/conversations/unassigned', () =>
    ok({ data: mockConversations, meta: { total: mockConversations.length, page: 1 } })
  ),
  http.get('/api/v1/views/:id/conversations', () =>
    ok({ data: mockConversations, meta: { total: mockConversations.length, page: 1 } })
  ),
  http.get('/api/v1/conversations/search', ({ request }) => {
    const url = new URL(request.url)
    const q = (url.searchParams.get('q') || '').toLowerCase()
    const results = mockConversations.filter(
      (c) => c.subject.toLowerCase().includes(q) || c.last_message.toLowerCase().includes(q)
    )
    return ok({ data: results, meta: { total: results.length, page: 1 } })
  }),

  // Single conversation
  http.get('/api/v1/conversations/:uuid', ({ params }) => {
    const conv = mockConversations.find((c) => c.uuid === params.uuid)
    return conv ? ok(conv) : HttpResponse.json({ message: 'Not found' }, { status: 404 })
  }),

  // Conversation actions
  http.put('/api/v1/conversations/:uuid/status', () => ok({})),
  http.put('/api/v1/conversations/:uuid/priority', () => ok({})),
  http.put('/api/v1/conversations/:uuid/assignee/:type', () => ok({})),
  http.put('/api/v1/conversations/:uuid/assignee/:type/remove', () => ok({})),
  http.put('/api/v1/conversations/:uuid/last-seen', () => ok({})),
  http.put('/api/v1/conversations/:uuid/mark-unread', () => ok({})),
  http.put('/api/v1/conversations/:uuid/custom-attributes', () => ok({})),
  http.put('/api/v1/conversations/:uuid/contacts/custom-attributes', () => ok({})),
  http.get('/api/v1/conversations/:uuid/participants', () => ok([])),
  http.post('/api/v1/conversations', () => ok(mockConversations[0])),

  // ─── Messages ───────────────────────────────────────────────────────────────

  http.get('/api/v1/conversations/:uuid/messages', ({ params }) => {
    const msgs = mockMessages[params.uuid] || []
    return ok({ data: msgs, meta: { total: msgs.length, page: 1 } })
  }),
  http.post('/api/v1/conversations/:uuid/messages', async ({ params, request }) => {
    const body = await request.json()
    const newMsg = {
      uuid: `msg-new-${Date.now()}`,
      id: Date.now(),
      type: 'outgoing',
      content: body.content || '',
      content_type: 'text',
      created_at: new Date().toISOString(),
      sender: { id: mockUser.id, name: `${mockUser.first_name} ${mockUser.last_name}`, type: 'agent', avatar_url: '' },
      attachments: [],
      private: body.private || false,
    }
    if (mockMessages[params.uuid]) {
      mockMessages[params.uuid].push(newMsg)
    }
    return ok(newMsg)
  }),
  http.get('/api/v1/conversations/:cuuid/messages/:uuid', ({ params }) => {
    const msgs = mockMessages[params.cuuid] || []
    const msg = msgs.find((m) => m.uuid === params.uuid)
    return msg ? ok(msg) : HttpResponse.json({ message: 'Not found' }, { status: 404 })
  }),
  http.put('/api/v1/conversations/:cuuid/messages/:uuid/retry', () => ok({})),
  http.get('/api/v1/messages/search', () => ok({ data: [], meta: { total: 0 } })),

  // ─── Drafts ─────────────────────────────────────────────────────────────────

  http.get('/api/v1/drafts', () => ok([])),
  http.post('/api/v1/conversations/:uuid/draft', () => ok({})),
  http.delete('/api/v1/conversations/:uuid/draft', () => ok({})),

  // ─── Macros ─────────────────────────────────────────────────────────────────

  http.get('/api/v1/macros', () => ok([])),
  http.post('/api/v1/conversations/:uuid/macros/:id/apply', () => ok({})),

  // ─── Views ──────────────────────────────────────────────────────────────────

  http.get('/api/v1/views/me', () => ok([])),
  http.post('/api/v1/views/me', () => ok({ id: Date.now(), name: 'New View' })),
  http.put('/api/v1/views/me/:id', () => ok({})),
  http.delete('/api/v1/views/me/:id', () => ok({})),
  http.get('/api/v1/views/shared', () => ok([])),
  http.get('/api/v1/shared-views', () => ok([])),

  // ─── Custom attributes ───────────────────────────────────────────────────────

  http.get('/api/v1/custom-attributes', () => ok([])),

  // ─── SLA ────────────────────────────────────────────────────────────────────

  http.get('/api/v1/sla', () => ok([])),

  // ─── Media ──────────────────────────────────────────────────────────────────

  http.post('/api/v1/media', () =>
    ok({ url: '/uploads/mock-file.png', filename: 'mock-file.png' })
  ),

  // ─── Notifications ───────────────────────────────────────────────────────────

  http.get('/api/v1/notifications', () =>
    ok({ data: [], meta: { total: 0, unread: 0 } })
  ),
  http.get('/api/v1/notifications/stats', () => ok({ unread: 0, total: 0 })),
  http.put('/api/v1/notifications/:id/read', () => ok({})),
  http.put('/api/v1/notifications/read-all', () => ok({})),
  http.delete('/api/v1/notifications/:id', () => ok({})),
  http.delete('/api/v1/notifications', () => ok({})),

  // ─── Contacts ───────────────────────────────────────────────────────────────

  http.get('/api/v1/contacts', () => ok({ data: [], meta: { total: 0 } })),
  http.get('/api/v1/contacts/search', () => ok({ data: [], meta: { total: 0 } })),
  http.get('/api/v1/contacts/:id', () => ok({})),
  http.get('/api/v1/contacts/:id/notes', () => ok([])),
  http.post('/api/v1/contacts/:id/notes', () => ok({})),
  http.delete('/api/v1/contacts/:id/notes/:noteId', () => ok({})),

  // ─── AI ─────────────────────────────────────────────────────────────────────

  http.get('/api/v1/ai/prompts', () => ok([])),
  http.post('/api/v1/ai/completion', () => ok({ text: '' })),

  // ─── Email notification settings ────────────────────────────────────────────

  http.get('/api/v1/settings/notifications/email', () => ok({})),
  http.put('/api/v1/settings/notifications/email', () => ok({})),

  // ─── Password ───────────────────────────────────────────────────────────────

  http.post('/api/v1/agents/reset-password', () => ok({})),
  http.post('/api/v1/agents/set-password', () => ok({})),
]
