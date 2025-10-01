import { test, expect } from '@playwright/test';
import path from 'path';

test.describe('Schedule PDF Import', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app and ensure user is logged in
    await page.goto('/');
    
    // Mock authentication if needed
    // In a real test, you'd handle proper authentication
    await page.evaluate(() => {
      localStorage.setItem('auth-token', 'mock-token');
    });
  });

  test('complete schedule import flow', async ({ page }) => {
    // Create a mock PDF file for testing
    const mockPdfContent = Buffer.from('Mock PDF content with schedule');
    
    // Navigate to upload page or trigger upload
    await page.goto('/projects/test-project/uploads');
    
    // Look for upload area or button
    const uploadButton = page.locator('[data-testid="upload-button"]').or(
      page.locator('input[type="file"]')
    );
    
    // Create a temporary file for testing
    const testFilePath = path.join(__dirname, 'fixtures', 'test-schedule.pdf');
    
    // Upload the file with schedule flag
    await uploadButton.setInputFiles(testFilePath);
    
    // Toggle "This is a schedule" if available
    const scheduleToggle = page.locator('[data-testid="schedule-toggle"]').or(
      page.locator('input[type="checkbox"]').filter({ hasText: /schedule/i })
    );
    
    if (await scheduleToggle.isVisible()) {
      await scheduleToggle.check();
    }
    
    // Submit upload
    const submitButton = page.locator('[data-testid="upload-submit"]').or(
      page.locator('button').filter({ hasText: /upload/i })
    );
    await submitButton.click();
    
    // Wait for processing and preview to appear
    await expect(page.locator('[data-testid="schedule-preview"]').or(
      page.locator('text=Schedule Preview')
    )).toBeVisible({ timeout: 10000 });
    
    // Verify preview shows parsed events
    const eventCards = page.locator('[data-testid="schedule-event"]').or(
      page.locator('.schedule-event')
    );
    
    await expect(eventCards).toHaveCount.greaterThan(0);
    
    // Check for expected events from golden test sample
    await expect(page.locator('text=Check emails and messages')).toBeVisible();
    await expect(page.locator('text=Daily stand-up meeting')).toBeVisible();
    await expect(page.locator('text=Lunch break')).toBeVisible();
    
    // Edit one event title
    const firstEventTitle = page.locator('[data-testid="event-title-0"]').or(
      page.locator('input').first()
    );
    
    if (await firstEventTitle.isVisible()) {
      await firstEventTitle.fill('Updated: Check emails and messages');
    }
    
    // Verify time displays
    await expect(page.locator('text=9:00 AM')).toBeVisible();
    await expect(page.locator('text=9:30 AM')).toBeVisible();
    
    // Verify reminder times are shown
    await expect(page.locator('text=Reminder:')).toBeVisible();
    
    // Commit the schedule
    const createButton = page.locator('[data-testid="create-schedule"]').or(
      page.locator('button').filter({ hasText: /create.*events/i })
    );
    
    await createButton.click();
    
    // Wait for success message
    await expect(page.locator('[data-testid="success-message"]').or(
      page.locator('text=Events created successfully')
    )).toBeVisible({ timeout: 5000 });
    
    // Verify created items are shown
    const createdEvents = page.locator('[data-testid="created-event"]');
    await expect(createdEvents).toHaveCount.greaterThan(0);
    
    const createdReminders = page.locator('[data-testid="created-reminder"]');
    await expect(createdReminders).toHaveCount.greaterThan(0);
    
    // Navigate to calendar page to verify events appear
    await page.goto('/calendar');
    
    // Wait for calendar to load
    await expect(page.locator('[data-testid="calendar-view"]').or(
      page.locator('.calendar')
    )).toBeVisible();
    
    // Check that events appear in calendar
    await expect(page.locator('text=Check emails and messages').or(
      page.locator('text=Updated: Check emails and messages')
    )).toBeVisible();
    
    // Navigate to reminders page
    await page.goto('/reminders');
    
    // Verify reminders were created
    await expect(page.locator('[data-testid="reminder-list"]').or(
      page.locator('.reminders')
    )).toBeVisible();
    
    await expect(page.locator('text=Reminder:').first()).toBeVisible();
  });

  test('handles invalid PDF gracefully', async ({ page }) => {
    await page.goto('/projects/test-project/uploads');
    
    // Upload a non-PDF or invalid file
    const uploadInput = page.locator('input[type="file"]');
    
    // Create a mock invalid file
    const invalidFile = path.join(__dirname, 'fixtures', 'invalid.txt');
    
    await uploadInput.setInputFiles(invalidFile);
    
    // Try to submit
    const submitButton = page.locator('button').filter({ hasText: /upload/i });
    await submitButton.click();
    
    // Should show error message
    await expect(page.locator('text=Invalid file type').or(
      page.locator('text=Please upload a PDF')
    )).toBeVisible();
  });

  test('shows preview with editable fields', async ({ page }) => {
    // Mock a successful parse response
    await page.route('**/api/schedule/preview*', async route => {
      await route.fulfill({
        json: {
          uploadId: 'test-upload',
          projectId: 'test-project',
          scheduleDate: '2025-09-26',
          tz: 'UTC',
          blocks: [
            {
              title: 'Morning Meeting',
              description: 'Team standup',
              startsAt: '2025-09-26T09:00:00Z',
              endsAt: '2025-09-26T09:30:00Z',
              tags: ['Morning']
            },
            {
              title: 'Lunch Break',
              startsAt: '2025-09-26T12:00:00Z',
              endsAt: '2025-09-26T13:00:00Z',
              tags: ['Midday']
            }
          ]
        }
      });
    });
    
    // Navigate to a page that shows schedule preview
    await page.goto('/schedule/preview?uploadId=test-upload');
    
    // Verify preview elements
    await expect(page.locator('text=Schedule Preview')).toBeVisible();
    await expect(page.locator('text=Morning Meeting')).toBeVisible();
    await expect(page.locator('text=Lunch Break')).toBeVisible();
    
    // Verify time inputs are editable
    const timeInputs = page.locator('input[type="time"]');
    await expect(timeInputs).toHaveCount.greaterThan(0);
    
    // Verify title inputs are editable
    const titleInputs = page.locator('input[placeholder*="title"]').or(
      page.locator('input').filter({ hasValue: /Morning Meeting|Lunch Break/ })
    );
    await expect(titleInputs).toHaveCount.greaterThan(0);
    
    // Test editing a title
    const firstTitle = titleInputs.first();
    await firstTitle.fill('Updated Morning Meeting');
    await expect(firstTitle).toHaveValue('Updated Morning Meeting');
    
    // Verify tags are displayed
    await expect(page.locator('text=Morning')).toBeVisible();
    await expect(page.locator('text=Midday')).toBeVisible();
    
    // Verify reminder times are calculated and shown
    await expect(page.locator('text=Reminder:')).toBeVisible();
  });

  test('validates time ranges', async ({ page }) => {
    // Setup preview with invalid time range
    await page.route('**/api/schedule/preview*', async route => {
      await route.fulfill({
        json: {
          blocks: [{
            title: 'Invalid Event',
            startsAt: '2025-09-26T10:00:00Z',
            endsAt: '2025-09-26T09:00:00Z', // End before start
            tags: []
          }]
        }
      });
    });
    
    await page.goto('/schedule/preview?uploadId=test-upload');
    
    // Try to commit with invalid time range
    const createButton = page.locator('button').filter({ hasText: /create/i });
    await createButton.click();
    
    // Should show validation error
    await expect(page.locator('text=End time must be after start time')).toBeVisible();
  });
});

// Helper to create test fixtures
test.beforeAll(async () => {
  const fs = require('fs');
  const path = require('path');
  
  const fixturesDir = path.join(__dirname, 'fixtures');
  
  // Create fixtures directory if it doesn't exist
  if (!fs.existsSync(fixturesDir)) {
    fs.mkdirSync(fixturesDir, { recursive: true });
  }
  
  // Create a mock PDF file for testing
  const mockPdfPath = path.join(fixturesDir, 'test-schedule.pdf');
  if (!fs.existsSync(mockPdfPath)) {
    fs.writeFileSync(mockPdfPath, Buffer.from('Mock PDF content'));
  }
  
  // Create an invalid file for testing
  const invalidFilePath = path.join(fixturesDir, 'invalid.txt');
  if (!fs.existsSync(invalidFilePath)) {
    fs.writeFileSync(invalidFilePath, 'This is not a PDF');
  }
});