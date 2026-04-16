# Profile Update API Documentation

## Overview
This API provides endpoints for users to manage their personal profiles, including updating personal information, preferences, and profile images.

## Base URL
`http://localhost:3002/api`

## Authentication
All profile endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Profile Endpoints

### 1. Get Current Profile
**GET** `/users/me`
- Get the current user's complete profile
- **Authentication**: Required
- **Response**:
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "display_name": "John Doe",
    "role": "user",
    "status": "active",
    "country": "Rwanda",
    "profile_image": "https://example.com/avatar.jpg",
    "phone": "+250788123456",
    "bio": "Passionate environmentalist...",
    "preferences": {
      "language": "en",
      "timezone": "Africa/Kigali",
      "notifications": {
        "email": true,
        "sms": false,
        "push": true
      }
    },
    "points": 150,
    "level": 3,
    "streak_days": 7,
    "organization_id": "org_id",
    "created_at": "2026-04-08T...",
    "updated_at": "2026-04-08T..."
  }
}
```

### 2. Update Full Profile
**PUT** `/users/me`
- Update all profile fields
- **Authentication**: Required
- **Body**:
```json
{
  "display_name": "Updated Name",
  "country": "Rwanda",
  "profile_image": "https://example.com/new-avatar.jpg",
  "phone": "+250788123456",
  "bio": "Updated bio text",
  "preferences": {
    "language": "fr",
    "timezone": "Africa/Kigali",
    "notifications": {
      "email": false,
      "sms": true,
      "push": true
    }
  }
}
```
- **Response**:
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "user": { /* Updated user profile */ }
}
```

### 3. Partial Profile Update
**PATCH** `/users/me/profile`
- Update specific profile fields only
- **Authentication**: Required
- **Body**:
```json
{
  "display_name": "New Display Name",
  "bio": "Updated bio only",
  "country": "Kenya"
}
```
- **Response**:
```json
{
  "success": true,
  "message": "Profile updated successfully"
}
```

### 4. Update Preferences
**PUT** `/users/me/preferences`
- Update user preferences only
- **Authentication**: Required
- **Body**:
```json
{
  "language": "sw",
  "timezone": "Africa/Nairobi",
  "notifications": {
    "email": true,
    "sms": false,
    "push": false
  }
}
```
- **Response**:
```json
{
  "success": true,
  "message": "Preferences updated successfully",
  "preferences": { /* Updated preferences */ }
}
```

### 5. Update Profile Image
**POST** `/users/me/avatar`
- Update profile image URL
- **Authentication**: Required
- **Body**:
```json
{
  "profile_image": "https://example.com/new-avatar.jpg"
}
```
- **Response**:
```json
{
  "success": true,
  "message": "Profile image updated successfully",
  "profile_image": "https://example.com/new-avatar.jpg"
}
```

### 6. Get Public Profile
**GET** `/users/public/:id`
- Get public profile information (no sensitive data)
- **Authentication**: Not required
- **Response**:
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "display_name": "John Doe",
    "role": "user",
    "country": "Rwanda",
    "profile_image": "https://example.com/avatar.jpg",
    "bio": "Public bio text",
    "points": 150,
    "level": 3,
    "streak_days": 7,
    "created_at": "2026-04-08T..."
  }
}
```

### 7. Delete Account
**DELETE** `/users/me`
- Soft delete user account (changes status to 'banned')
- **Authentication**: Required
- **Body**:
```json
{
  "password": "user_password"
}
```
- **Response**:
```json
{
  "success": true,
  "message": "Account deleted successfully"
}
```

## Field Descriptions

### Personal Information
- **display_name**: User's display name (1-100 characters)
- **country**: User's country (max 100 characters)
- **phone**: Phone number with international format
- **bio**: User biography (max 500 characters)
- **profile_image**: URL to profile image

### Preferences
- **language**: Language code (en, fr, sw, etc.)
- **timezone**: Timezone identifier (Africa/Kigali, UTC, etc.)
- **notifications**: Notification preferences
  - **email**: Email notifications enabled/disabled
  - **sms**: SMS notifications enabled/disabled
  - **push**: Push notifications enabled/disabled

### System Fields (Read-only)
- **points**: User's eco-points
- **level**: User's level
- **streak_days**: Consecutive days of activity
- **role**: User role (user, admin, authority)
- **status**: Account status (active, suspended, banned)

## Validation Rules

### Display Name
- Required: Yes
- Min length: 1 character
- Max length: 100 characters
- Trimmed automatically

### Country
- Required: No
- Max length: 100 characters
- Trimmed automatically

### Phone Number
- Required: No
- Format: International format with + prefix
- Examples: +250788123456, +254712345678

### Bio
- Required: No
- Max length: 500 characters
- Trimmed automatically

### Profile Image
- Required: No
- Format: Valid URL
- Examples: https://example.com/image.jpg

### Language
- Required: No
- Format: Language code (2-3 characters)
- Examples: en, fr, sw, ar

### Timezone
- Required: No
- Format: IANA timezone identifier
- Examples: Africa/Kigali, Africa/Nairobi, UTC

## Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "path": ["display_name"],
      "message": "String must contain at least 1 character(s)"
    }
  ]
}
```

### Not Found (404)
```json
{
  "success": false,
  "error": "User not found"
}
```

### Unauthorized (401)
```json
{
  "success": false,
  "error": "No token provided"
}
```

### Server Error (500)
```json
{
  "success": false,
  "error": "Failed to update profile"
}
```

## Usage Examples

### Update Display Name and Bio
```javascript
const response = await fetch('/api/users/me', {
  method: 'PATCH',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer <token>'
  },
  body: JSON.stringify({
    display_name: 'Eco Warrior',
    bio: 'Passionate about protecting our environment'
  })
});
```

### Update Notification Preferences
```javascript
const response = await fetch('/api/users/me/preferences', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer <token>'
  },
  body: JSON.stringify({
    notifications: {
      email: true,
      sms: false,
      push: true
    }
  })
});
```

### Update Profile Image
```javascript
const response = await fetch('/api/users/me/avatar', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer <token>'
  },
  body: JSON.stringify({
    profile_image: 'https://picsum.photos/seed/user123/200/200.jpg'
  })
});
```

## Testing
Run the test script to verify all endpoints:
```bash
node test-profile-update.js
```

## Security Notes
- All endpoints require valid JWT authentication
- Password verification required for account deletion
- Sensitive data (email, phone) is hidden from public profiles
- Profile image URLs are validated
- Input data is sanitized and validated using Zod schemas
