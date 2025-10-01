# Requirements Document

## Introduction

This feature implements a production-ready RAG (Retrieval-Augmented Generation) pipeline integrated with an AI Chat hub for the JobMate application. The system will ingest and retrieve various content types (Notes, Uploads, Daily Logs), generate new content proactively, and provide intelligent assistance through function-calling tools. The implementation must maintain industry-agnostic functionality while following the established app flow: Sign In → Projects → AI Chat ↔ Notes ↔ Calendar/Reminders → Profile.

## Requirements

### Requirement 1: Content Ingestion and Storage

**User Story:** As a user, I want to upload and store various types of content (text notes, voice notes, PDFs, daily logs) so that the AI can access and reference this information in conversations.

#### Acceptance Criteria

1. WHEN a user creates a text note THEN the system SHALL store it with metadata (projectId, userId, date, tags) and generate embeddings for RAG retrieval
2. WHEN a user uploads a voice note THEN the system SHALL transcribe it using OpenAI Whisper, store both audio file and transcript, and generate embeddings from the transcript
3. WHEN a user uploads a PDF THEN the system SHALL extract text, chunk it with sliding window (700-1000 tokens, 150 overlap), generate embeddings for each chunk, and store with metadata
4. WHEN a daily log is created THEN the system SHALL embed the summary for future retrieval with sourceType 'log'
5. IF content ingestion fails THEN the system SHALL return appropriate error messages and maintain data consistency

### Requirement 2: RAG Retrieval System

**User Story:** As a user, I want the AI to access relevant context from my stored content when answering questions so that responses are personalized and accurate.

#### Acceptance Criteria

1. WHEN the AI processes a chat message THEN the system SHALL retrieve relevant chunks filtered by projectId using semantic similarity
2. WHEN context filters are provided (noteIds, uploadIds, dateRange) THEN the system SHALL restrict retrieval to specified content only
3. WHEN no specific context is provided THEN the system SHALL filter by recent dateRange (last 7-30 days) plus semantic similarity
4. WHEN retrieval is performed THEN the system SHALL return chunks with sourceType, sourceId, chunkText, score, and date metadata
5. IF no relevant content is found THEN the system SHALL proceed with general AI capabilities without hallucinating information

### Requirement 3: AI Chat Orchestration with Function Calling

**User Story:** As a user, I want to interact with an AI that can perform actions like creating notes, reminders, and calendar events based on our conversation so that I can manage my work efficiently through natural language.

#### Acceptance Criteria

1. WHEN a user sends a chat message THEN the system SHALL process it through OpenAI with function-calling capabilities and retrieved context
2. WHEN the AI determines an action is needed THEN the system SHALL execute the appropriate function (generateNote, createReminder, createCalendarEvent, parsePdf, summarizeNotes, scheduleFromNotes)
3. WHEN a function is executed THEN the system SHALL persist results to database, create audit logs, and return structured response to user
4. WHEN generating content THEN the system SHALL maintain friendly, concise tone without inventing facts
5. IF a function call fails THEN the system SHALL handle errors gracefully and inform the user of the issue

### Requirement 4: Voice Note Processing

**User Story:** As a user, I want to record voice notes that are automatically transcribed and made available for AI chat context so that I can capture information hands-free.

#### Acceptance Criteria

1. WHEN a user records a voice note THEN the system SHALL accept webm/wav format and store to cloud storage
2. WHEN voice upload completes THEN the system SHALL transcribe using OpenAI Whisper and return transcript with noteId
3. WHEN transcription completes THEN the system SHALL create Note record with kind='voice', store transcript as content, and generate embeddings
4. WHEN user requests THEN the system SHALL provide "Use in Chat" functionality to inject transcript into chat composer
5. IF transcription fails THEN the system SHALL store audio file and allow manual retry

### Requirement 5: Push Notifications with Mandated Greeting Style

**User Story:** As a user, I want to receive contextual push notifications about reminders, events, and summaries so that I stay informed about important activities.

#### Acceptance Criteria

1. WHEN a reminder is created THEN the system SHALL schedule a push notification at dueAt minus leadTime
2. WHEN a calendar event is created THEN the system SHALL send confirmation and schedule pre-event nudge (15 minutes before)
3. WHEN end of day occurs THEN the system SHALL send summary with call-to-action to generate Daily Log
4. WHEN any push notification is sent THEN the message SHALL begin with "Hey mate! " or "G'day Mate, " (enforced by regex validation)
5. IF notification sending fails THEN the system SHALL log error and attempt retry with exponential backoff

### Requirement 6: Calendar Integration

**User Story:** As a user, I want the AI to create and manage calendar events through connected providers (Google/Microsoft) so that my schedule stays synchronized across platforms.

#### Acceptance Criteria

1. WHEN a user connects a calendar provider THEN the system SHALL store encrypted refresh tokens and calendar metadata
2. WHEN AI creates a calendar event THEN the system SHALL use appropriate provider API to create event and store providerEventId
3. WHEN calendar events are requested THEN the system SHALL return unified format regardless of provider
4. WHEN event modification is needed THEN the system SHALL update both local database and provider calendar
5. IF provider API fails THEN the system SHALL store event locally and retry sync with exponential backoff

### Requirement 7: Data Security and Authentication

**User Story:** As a user, I want my data to be secure and accessible only to me so that my personal and work information remains private.

#### Acceptance Criteria

1. WHEN any API endpoint is accessed THEN the system SHALL verify Firebase ID token and attach user context (uid, email)
2. WHEN user context is missing or invalid THEN the system SHALL return 401 Unauthorized
3. WHEN data is retrieved THEN the system SHALL filter by userId/projectId to ensure data isolation
4. WHEN sensitive data is stored THEN the system SHALL encrypt refresh tokens and personal information
5. IF authentication fails THEN the system SHALL log security event and block access

### Requirement 8: Performance and Scalability

**User Story:** As a user, I want the system to respond quickly even with large amounts of stored content so that my workflow isn't interrupted by slow AI responses.

#### Acceptance Criteria

1. WHEN embeddings are queried THEN the system SHALL use pgvector with IVF/OPQ index for sub-second retrieval
2. WHEN large PDFs are processed THEN the system SHALL handle chunking and embedding asynchronously
3. WHEN multiple users access simultaneously THEN the system SHALL maintain response times under 2 seconds for chat
4. WHEN database queries are performed THEN the system SHALL use composite indexes (projectId, sourceType, date)
5. IF system load is high THEN the system SHALL implement rate limiting and queue management

### Requirement 9: Error Handling and Monitoring

**User Story:** As a developer, I want comprehensive error handling and monitoring so that issues can be quickly identified and resolved.

#### Acceptance Criteria

1. WHEN any operation fails THEN the system SHALL log detailed error information with correlation IDs
2. WHEN external services are unavailable THEN the system SHALL implement circuit breaker patterns and graceful degradation
3. WHEN data corruption is detected THEN the system SHALL prevent further damage and alert administrators
4. WHEN performance degrades THEN the system SHALL emit metrics for monitoring and alerting
5. IF critical errors occur THEN the system SHALL maintain service availability for core functionality

### Requirement 10: Testing and Quality Assurance

**User Story:** As a developer, I want comprehensive test coverage so that the system remains reliable as it evolves.

#### Acceptance Criteria

1. WHEN code is deployed THEN the system SHALL have unit tests covering all service methods and edge cases
2. WHEN integration points are tested THEN the system SHALL mock external services and verify correct API usage
3. WHEN end-to-end flows are tested THEN the system SHALL verify complete user journeys from upload to AI response
4. WHEN notification formatting is tested THEN the system SHALL enforce greeting prefix requirements with regex validation
5. IF tests fail THEN the system SHALL prevent deployment and provide clear failure reasons