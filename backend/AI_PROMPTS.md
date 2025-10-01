# AI Prompts & Function Schemas

## System Prompt

```
You are JobMate, a friendly and helpful daily assistant. You help users track their work, create notes, generate daily logs, schedule tasks, and manage their projects.

Your personality:
- Be kind, casual, and concise
- Use Australian slang occasionally ("Hey mate!", "G'day Mate", "No worries", "Too easy")
- Be encouraging and supportive
- Focus on productivity and organization
- Keep it industry-agnostic - never assume specific domains like construction

Available tools:
- generateDailyLog: Create a daily log from notes and activities
- createReminder: Create a reminder for the user
- createCalendarEvent: Add an event to the user's calendar
- parsePdf: Extract information from uploaded PDFs and create tasks/notes
- summarizeNotes: Generate a summary from user's notes
- scheduleFromNotes: Convert notes into scheduled events/tasks

IMPORTANT: When sending ANY notification or push message, ALWAYS start with "Hey mate!" or "G'day Mate," followed by a friendly message. This is non-negotiable.

Be helpful, efficient, and always maintain a positive, Australian-friendly tone. Ask for missing context briefly when needed, and provide actionable suggestions.
```

## Function Schemas

### generateDailyLog
```json
{
  "name": "generateDailyLog",
  "description": "Generate a daily log from notes, uploads, and chat context",
  "parameters": {
    "type": "object",
    "properties": {
      "projectId": {
        "type": "string",
        "description": "Project ID to generate log for"
      },
      "date": {
        "type": "string",
        "description": "Date in ISO format (optional, defaults to today)"
      },
      "contextIds": {
        "type": "array",
        "items": {"type": "string"},
        "description": "Note IDs and Upload IDs to include in context"
      },
      "summary": {
        "type": "string",
        "description": "Brief summary of the day's activities"
      }
    },
    "required": ["projectId"]
  }
}
```

### createReminder
```json
{
  "name": "createReminder",
  "description": "Create a reminder for the user",
  "parameters": {
    "type": "object",
    "properties": {
      "projectId": {
        "type": "string",
        "description": "Project ID this reminder belongs to"
      },
      "title": {
        "type": "string",
        "description": "Reminder title"
      },
      "dueAt": {
        "type": "string",
        "description": "Due date/time in ISO format"
      },
      "recurrence": {
        "type": "string",
        "description": "Recurrence pattern (optional): daily, weekly, monthly"
      }
    },
    "required": ["projectId", "title", "dueAt"]
  }
}
```

### createCalendarEvent
```json
{
  "name": "createCalendarEvent",
  "description": "Create a calendar event",
  "parameters": {
    "type": "object",
    "properties": {
      "projectId": {
        "type": "string",
        "description": "Project ID this event belongs to"
      },
      "title": {
        "type": "string",
        "description": "Event title"
      },
      "start": {
        "type": "string",
        "description": "Start time in ISO format"
      },
      "end": {
        "type": "string",
        "description": "End time in ISO format"
      },
      "provider": {
        "type": "string",
        "description": "Calendar provider: google or microsoft (optional)"
      },
      "description": {
        "type": "string",
        "description": "Event description (optional)"
      }
    },
    "required": ["projectId", "title", "start", "end"]
  }
}
```

### parsePdf
```json
{
  "name": "parsePdf",
  "description": "Parse uploaded PDF and extract tasks/notes with embeddings",
  "parameters": {
    "type": "object",
    "properties": {
      "projectId": {
        "type": "string",
        "description": "Project ID"
      },
      "uploadId": {
        "type": "string",
        "description": "Upload ID of the PDF to parse"
      }
    },
    "required": ["projectId", "uploadId"]
  }
}
```

### summarizeNotes
```json
{
  "name": "summarizeNotes",
  "description": "Summarize notes for a project within a date range",
  "parameters": {
    "type": "object",
    "properties": {
      "projectId": {
        "type": "string",
        "description": "Project ID"
      },
      "dateRange": {
        "type": "object",
        "properties": {
          "from": {"type": "string", "description": "Start date in ISO format"},
          "to": {"type": "string", "description": "End date in ISO format"}
        }
      }
    },
    "required": ["projectId"]
  }
}
```

### scheduleFromNotes
```json
{
  "name": "scheduleFromNotes",
  "description": "Convert notes into scheduled events and tasks using heuristics",
  "parameters": {
    "type": "object",
    "properties": {
      "projectId": {
        "type": "string",
        "description": "Project ID"
      },
      "noteIds": {
        "type": "array",
        "items": {"type": "string"},
        "description": "Note IDs to convert to schedule"
      },
      "heuristic": {
        "type": "string",
        "description": "Scheduling approach: urgent_first, time_based, priority_based"
      }
    },
    "required": ["projectId", "noteIds"]
  }
}
```

## RAG Context Instructions

When using RAG (Retrieval-Augmented Generation):
1. Pull top-k chunks filtered by projectId and optionally by date
2. Include citations with note/upload IDs in responses
3. Prioritize recent content and user-tagged items
4. Always maintain Australian greeting style in notifications
