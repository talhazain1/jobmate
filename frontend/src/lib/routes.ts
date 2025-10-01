export const API = {
  projects: {
    base: '/projects',
    byId: (id: string) => `/projects/${id}`,
  },
  notes: {
    base: '/notes',
    byProject: (id: string) => `/notes?projectId=${id}`,
  },
  ai: {
    chat: '/ai/chat',
  },
  uploads: {
    presign: '/uploads/presign',
    finalize: '/uploads/finalize',
  },
  logs: {
    base: '/logs',
    exportPdf: (id: string) => `/logs/${id}/export-pdf`,
  },
  calendar: {
    connect: (provider: 'google' | 'microsoft') => `/calendar/connect/${provider}`,
    events: '/calendar/events',
  },
  billing: {
    checkout: '/billing/checkout',
    portal: '/billing/portal',
  },
  profile: {
    me: '/profile',
  },
} as const 