#!/bin/bash

# Notification Testing Script
# This script tests all notification endpoints using curl commands

BASE_URL="http://localhost:3000"
API_URL="$BASE_URL"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔔 Testing Notification System${NC}"
echo "=================================="

# You'll need to replace this with a valid JWT token from your app
# Get this by logging into the frontend and checking the browser's localStorage or network requests
AUTH_TOKEN="YOUR_JWT_TOKEN_HERE"

if [ "$AUTH_TOKEN" = "YOUR_JWT_TOKEN_HERE" ]; then
    echo -e "${RED}⚠️  Please update AUTH_TOKEN in this script with a valid JWT token${NC}"
    echo "   1. Login to the frontend app"
    echo "   2. Open browser dev tools > Application > Local Storage"
    echo "   3. Copy the 'token' value and replace AUTH_TOKEN above"
    echo ""
fi

echo -e "${YELLOW}Testing endpoints that don't require authentication first...${NC}"
echo ""

# Test 1: Get notification examples (no auth required)
echo -e "${BLUE}1. Testing notification examples (GET /notifications/demo/examples)${NC}"
curl -X GET "$API_URL/notifications/demo/examples" \
  -H "Content-Type: application/json" \
  -w "\nStatus: %{http_code}\n" \
  -s | jq '.' 2>/dev/null || echo "Response received (install jq for pretty formatting)"
echo ""

# Test 2: Test greeting enforcement (no auth required)
echo -e "${BLUE}2. Testing greeting enforcement - Valid greeting${NC}"
curl -X POST "$API_URL/notifications/demo/test-greeting" \
  -H "Content-Type: application/json" \
  -d '{"title": "Hey mate! Your meeting starts in 5 minutes"}' \
  -w "\nStatus: %{http_code}\n" \
  -s | jq '.' 2>/dev/null || echo "Response received"
echo ""

echo -e "${BLUE}3. Testing greeting enforcement - Invalid greeting${NC}"
curl -X POST "$API_URL/notifications/demo/test-greeting" \
  -H "Content-Type: application/json" \
  -d '{"title": "Your meeting starts in 5 minutes"}' \
  -w "\nStatus: %{http_code}\n" \
  -s | jq '.' 2>/dev/null || echo "Response received"
echo ""

echo -e "${YELLOW}Testing authenticated endpoints (requires valid JWT token)...${NC}"
echo ""

if [ "$AUTH_TOKEN" != "YOUR_JWT_TOKEN_HERE" ]; then
    # Test 4: Send test notification
    echo -e "${BLUE}4. Testing custom notification (POST /notifications/test)${NC}"
    curl -X POST "$API_URL/notifications/test" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $AUTH_TOKEN" \
      -d '{
        "title": "Hey mate! This is a test notification",
        "body": "Testing the notification system with curl",
        "channel": "PUSH"
      }' \
      -w "\nStatus: %{http_code}\n" \
      -s | jq '.' 2>/dev/null || echo "Response received"
    echo ""

    # Test 5: Send email notification
    echo -e "${BLUE}5. Testing email notification${NC}"
    curl -X POST "$API_URL/notifications/test" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $AUTH_TOKEN" \
      -d '{
        "title": "G'\''day Mate, your schedule update is ready!",
        "body": "Check your latest schedule changes in the app",
        "channel": "EMAIL"
      }' \
      -w "\nStatus: %{http_code}\n" \
      -s | jq '.' 2>/dev/null || echo "Response received"
    echo ""

    # Test 6: Demo all schedule notifications
    echo -e "${BLUE}6. Testing demo schedule notifications (POST /notifications/demo/schedule)${NC}"
    curl -X POST "$API_URL/notifications/demo/schedule" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $AUTH_TOKEN" \
      -w "\nStatus: %{http_code}\n" \
      -s | jq '.' 2>/dev/null || echo "Response received"
    echo ""

    # Test 7: Get recent notifications
    echo -e "${BLUE}7. Testing recent notifications (GET /notifications/recent)${NC}"
    curl -X GET "$API_URL/notifications/recent" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $AUTH_TOKEN" \
      -w "\nStatus: %{http_code}\n" \
      -s | jq '.' 2>/dev/null || echo "Response received"
    echo ""

    # Test 8: Test notification with invalid greeting (should be auto-corrected)
    echo -e "${BLUE}8. Testing auto-correction of invalid greeting${NC}"
    curl -X POST "$API_URL/notifications/test" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $AUTH_TOKEN" \
      -d '{
        "title": "Your task reminder is due now",
        "body": "This title should be auto-corrected with Australian greeting",
        "channel": "PUSH"
      }' \
      -w "\nStatus: %{http_code}\n" \
      -s | jq '.' 2>/dev/null || echo "Response received"
    echo ""

else
    echo -e "${RED}Skipping authenticated tests - please update AUTH_TOKEN${NC}"
fi

echo -e "${GREEN}✅ Notification testing complete!${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Check your app's notification history"
echo "2. Verify notifications appear in the frontend"
echo "3. Test on mobile device if push notifications are configured"
echo "4. Check email if email notifications are configured"