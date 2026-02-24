// ─────────────────────────────────────────────────────────────────────────────
// Shared mock data used by MSW handlers
// ─────────────────────────────────────────────────────────────────────────────

export const mockUser = {
  id: 1,
  first_name: 'Alex',
  last_name: 'Demo',
  email: 'alex@example.com',
  avatar_url: '',
  availability_status: 'online',
  permissions: [
    'conversations:read_all',
    'conversations:update',
    'contacts:read_all',
    'messages:create',
  ],
  roles: [{ id: 1, name: 'Agent' }],
  teams: [{ id: 1, name: 'Support' }],
}

export const mockAgents = [
  { id: 1, first_name: 'Alex', last_name: 'Demo', email: 'alex@example.com', avatar_url: '' },
  { id: 2, first_name: 'Jane', last_name: 'Smith', email: 'jane@example.com', avatar_url: '' },
]

export const mockTeams = [
  { id: 1, name: 'Support', description: 'Customer support team' },
  { id: 2, name: 'Sales', description: 'Sales team' },
]

export const mockInboxes = [
  { id: 1, name: 'Email Support', channel_type: 'email', enabled: true },
  { id: 2, name: 'Live Chat', channel_type: 'web_widget', enabled: true },
]

export const mockTags = [
  { id: 1, name: 'bug' },
  { id: 2, name: 'feature-request' },
  { id: 3, name: 'billing' },
]

export const mockStatuses = [
  { id: 1, name: 'Open' },
  { id: 2, name: 'Resolved' },
  { id: 3, name: 'Snoozed' },
]

export const mockPriorities = [
  { id: 1, name: 'Low' },
  { id: 2, name: 'Medium' },
  { id: 3, name: 'High' },
  { id: 4, name: 'Urgent' },
]

export const mockContact = {
  id: 1,
  first_name: 'John',
  last_name: 'Customer',
  email: 'john@customer.com',
  phone: '+1-555-0100',
  avatar_url: null,
  created_at: '2025-01-15T10:00:00Z',
}

export const mockConversations = [
  {
    uuid: 'conv-001',
    id: 1,
    reference_number: '#001',
    subject: 'Issue with my order',
    status: 'Open',
    priority: 'Medium',
    inbox_name: 'Email Support',
    inbox_channel: 'email',
    contact: { first_name: 'John', last_name: 'Customer', avatar_url: null },
    last_message: 'Hi, I have an issue with my recent order. Could you help?',
    last_message_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    last_message_sender: 'contact',
    created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    unread_message_count: 2,
    first_response_deadline_at: null,
    resolution_deadline_at: null,
    next_response_deadline_at: null,
    next_response_met_at: null,
    first_reply_at: null,
    resolved_at: null,
    waiting_since: null,
    sla_policy_id: null,
    applied_sla_id: null,
  },
  {
    uuid: 'conv-002',
    id: 2,
    reference_number: '#002',
    subject: 'Feature request: dark mode',
    status: 'Open',
    priority: 'Low',
    inbox_name: 'Live Chat',
    inbox_channel: 'web_widget',
    contact: { first_name: 'Sara', last_name: 'User', avatar_url: null },
    last_message: 'Would love to see a dark mode option!',
    last_message_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    last_message_sender: 'contact',
    created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    unread_message_count: 0,
    first_response_deadline_at: null,
    resolution_deadline_at: null,
    next_response_deadline_at: null,
    next_response_met_at: null,
    first_reply_at: null,
    resolved_at: null,
    waiting_since: null,
    sla_policy_id: null,
    applied_sla_id: null,
  },
  {
    uuid: 'conv-003',
    id: 3,
    reference_number: '#003',
    subject: 'Login not working',
    status: 'Open',
    priority: 'Urgent',
    inbox_name: 'Email Support',
    inbox_channel: 'email',
    contact: { first_name: 'Bob', last_name: 'Tester', avatar_url: null },
    last_message: "I can't log in to my account since yesterday.",
    last_message_at: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    last_message_sender: 'contact',
    created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    unread_message_count: 1,
    first_response_deadline_at: null,
    resolution_deadline_at: null,
    next_response_deadline_at: null,
    next_response_met_at: null,
    first_reply_at: null,
    resolved_at: null,
    waiting_since: null,
    sla_policy_id: null,
    applied_sla_id: null,
  },
]

export const mockMessages = {
  'conv-001': [
    {
      uuid: 'msg-001-1',
      id: 1,
      type: 'incoming',
      content: 'Hi, I have an issue with my recent order. Could you help?',
      content_type: 'text',
      created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      sender: { id: 1, name: 'John Customer', type: 'contact', avatar_url: '' },
      attachments: [],
      private: false,
    },
    {
      uuid: 'msg-001-2',
      id: 2,
      type: 'outgoing',
      content: 'Hi John! Of course, could you share your order ID?',
      content_type: 'text',
      created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      sender: { id: 1, name: 'Alex Demo', type: 'agent', avatar_url: '' },
      attachments: [],
      private: false,
    },
    {
      uuid: 'msg-001-3',
      id: 3,
      type: 'incoming',
      content: 'My order ID is #98765. I was charged twice.',
      content_type: 'text',
      created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      sender: { id: 1, name: 'John Customer', type: 'contact', avatar_url: '' },
      attachments: [],
      private: false,
    },
  ],
  'conv-002': [
    {
      uuid: 'msg-002-1',
      id: 4,
      type: 'incoming',
      content: 'Would love to see a dark mode option!',
      content_type: 'text',
      created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      sender: { id: 2, name: 'Sara User', type: 'contact', avatar_url: '' },
      attachments: [],
      private: false,
    },
  ],
  'conv-003': [
    {
      uuid: 'msg-003-1',
      id: 5,
      type: 'incoming',
      content: "I can't log in to my account since yesterday.",
      content_type: 'text',
      created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      sender: { id: 3, name: 'Bob Tester', type: 'contact', avatar_url: '' },
      attachments: [],
      private: false,
    },
    {
      uuid: 'msg-003-2',
      id: 6,
      type: 'incoming',
      content: 'Still waiting for a response. This is urgent!',
      content_type: 'text',
      created_at: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
      sender: { id: 3, name: 'Bob Tester', type: 'contact', avatar_url: '' },
      attachments: [],
      private: false,
    },
  ],
}

export const mockConfig = {
  'app.lang': 'en',
  'app.site_name': 'Libredesk Inbox',
  'app.favicon_url': '',
  'app.logo_url': '',
}

export const mockSettings = {
  'app.site_name': 'Libredesk Inbox',
  'app.lang': 'en',
}
