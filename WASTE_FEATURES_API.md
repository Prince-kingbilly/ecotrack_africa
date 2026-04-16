# Waste Reporting & Participation API Documentation

## Overview
This API provides endpoints for waste reporting and participation features in the Eco Track Africa user dashboard.

## Base URL
`http://localhost:3002/api`

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Features

### 1. Report waste with photo and GPS
**POST** `/reports`
- Create a new waste report with photos and GPS coordinates
- **Authentication**: Required
- **Body**:
```json
{
  "type": "waste",
  "title": "Waste Report Title",
  "description": "Description of waste",
  "location": "Location description",
  "country": "Rwanda",
  "severity": "Medium",
  "coordinates": {
    "latitude": -1.9536,
    "longitude": 30.0605
  },
  "images": [{
    "url": "https://example.com/image.jpg",
    "caption": "Image caption"
  }],
  "category": "plastic",
  "tags": ["plastic", "recyclable"]
}
```

### 2. View waste reports on map
**GET** `/public/reports/map`
- Get reports with coordinates for map display
- **Authentication**: Not required (public)
- **Query Parameters**:
  - `type`: Filter by report type (waste, air, water, etc.)
  - `severity`: Filter by severity (Low, Medium, High, Critical)
  - `status`: Filter by status (Open, Investigating, Verified, Resolved)
  - `limit`: Maximum number of reports (default: 100)
- **Response**:
```json
{
  "success": true,
  "reports": [
    {
      "id": "report_id",
      "title": "Report Title",
      "type": "waste",
      "severity": "Medium",
      "status": "Open",
      "coordinates": {
        "lat": -1.9536,
        "lng": 30.0605
      },
      "location": "Location description",
      "description": "Description...",
      "images": [...],
      "created_at": "2026-04-08T..."
    }
  ],
  "stats": {
    "total": 10,
    "by_type": { "waste": 8, "air": 2 },
    "by_severity": { "Medium": 5, "High": 3 },
    "by_status": { "Open": 7, "Verified": 3 }
  }
}
```

### 3. Track report status
**GET** `/reports/:id/status`
- Get detailed status and engagement tracking for a specific report
- **Authentication**: Required
- **Response**:
```json
{
  "success": true,
  "report": {
    "id": "report_id",
    "title": "Report Title",
    "status": "Open",
    "severity": "Medium",
    "created_at": "2026-04-08T...",
    "updated_at": "2026-04-08T..."
  },
  "status_tracking": {
    "current_status": "Open",
    "validation_stats": {
      "total": 3,
      "verified": 2,
      "false_positive": 0,
      "duplicate": 1,
      "resolved": 0
    },
    "engagement_stats": {
      "likes": 5,
      "comments": 3,
      "user_liked": true,
      "user_validated": true,
      "user_validation_type": "verified"
    }
  },
  "validations": [...],
  "last_updated": "2026-04-08T..."
}
```

### 4. Find nearest waste bins
**GET** `/reports/nearby-bins`
- Find waste bins near a specific location
- **Authentication**: Not required (public)
- **Query Parameters**:
  - `latitude` (required): Latitude coordinate
  - `longitude` (required): Longitude coordinate
  - `radius`: Search radius in kilometers (default: 5)
  - `type`: Filter by bin type (general, recycling, organic, hazardous, electronic)
- **Response**:
```json
{
  "success": true,
  "bins": [
    {
      "id": "bin_id",
      "name": "Bin Name",
      "location": "Location description",
      "type": "recycling",
      "capacity": 100,
      "current_fill": 45,
      "status": "active",
      "coordinates": {
        "latitude": -1.9536,
        "longitude": 30.0605
      },
      "distance": 0.5,
      "distance_unit": "km"
    }
  ],
  "search_center": { "latitude": -1.9536, "longitude": 30.0605 },
  "search_radius": 5
}
```

### 5. Like, comment, and validate reports

#### Like/Unlike Reports
**POST** `/reports/:id/like` - Like a report
**DELETE** `/reports/:id/like` - Unlike a report
- **Authentication**: Required

**GET** `/reports/:id/likes` - Get all likes for a report
- **Authentication**: Not required

#### Comments
**POST** `/reports/:id/comments` - Add comment to report
- **Authentication**: Required
- **Body**:
```json
{
  "content": "Comment text",
  "parent_id": "parent_comment_id" // Optional, for replies
}
```

**GET** `/reports/:id/comments` - Get comments for a report
- **Authentication**: Not required

**PATCH** `/reports/comments/:id` - Update comment
**DELETE** `/reports/comments/:id` - Delete comment
- **Authentication**: Required

#### Validations
**POST** `/reports/:id/validate` - Validate a report
- **Authentication**: Required
- **Body**:
```json
{
  "validation_type": "verified",
  "confidence": 85,
  "notes": "Optional notes"
}
```
- **validation_type options**: `verified`, `false_positive`, `duplicate`, `resolved`
- **confidence**: 0-100 confidence level

**GET** `/reports/:id/validations` - Get all validations for a report
- **Authentication**: Not required

### 6. Waste Bin Management

#### Get All Waste Bins
**GET** `/reports/bins`
- Get all waste bins with filtering options
- **Authentication**: Not required
- **Query Parameters**:
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 20)
  - `type`: Filter by bin type
  - `status`: Filter by status
  - `country`: Filter by country
  - `min_fill_level`: Minimum fill level (0-100)
  - `max_fill_level`: Maximum fill level (0-100)

## Waste Bin Types
- `general`: General waste
- `recycling`: Recyclable materials
- `organic`: Organic/compostable waste
- `hazardous`: Hazardous materials
- `electronic`: Electronic waste

## Report Status Flow
1. `Open` - New report created
2. `Investigating` - Report under review
3. `Verified` - Report verified by community (70%+ verified validations)
4. `Resolved` - Issue resolved

## Validation Types
- `verified`: Report is legitimate
- `false_positive`: Report is not legitimate
- `duplicate`: Report is a duplicate
- `resolved`: Issue has been resolved

## Error Responses
All endpoints return appropriate HTTP status codes:
- `200`: Success
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (authentication required)
- `404`: Not Found (resource doesn't exist)
- `500`: Internal Server Error

Error response format:
```json
{
  "success": false,
  "error": "Error message description"
}
```

### 7. Recent Activity Feed

#### Get Recent Environmental Activity
**GET** `/reports/recent`
- Get latest environmental reports across all types with relative timestamps
- **Authentication**: Not required (public)
- **Query Parameters**:
  - `limit`: Number of activities to return (default: 10)
  - `type`: Filter by report type (waste, air, water, noise, deforestation, other, all)
  - `status`: Filter by status (Open, Investigating, Verified, Resolved, all)
- **Response**:
```json
{
  "success": true,
  "activities": [
    {
      "id": "report_id",
      "type": "waste",
      "title": "Plastic waste accumulation",
      "description": "Large pile of plastic bottles...",
      "status": "Open",
      "severity": "High",
      "location": "Kigali, Rwanda",
      "time_ago": "2 hours ago",
      "created_at": "2026-04-08T...",
      "updated_at": "2026-04-08T...",
      "user": {
        "display_name": "User Name",
        "email": "user@example.com"
      },
      "engagement": {
        "images_count": 1,
        "tags": ["plastic", "market"],
        "category": "plastic"
      }
    }
  ],
  "stats": {
    "total": 8,
    "by_type": { "waste": 3, "air": 2, "water": 1, "deforestation": 1, "noise": 1 },
    "by_status": { "Open": 4, "Investigating": 2, "Verified": 1, "Resolved": 1 },
    "by_severity": { "High": 2, "Medium": 4, "Low": 2 }
  },
  "filters": {
    "type": "all",
    "status": "all",
    "limit": 10
  },
  "meta": {
    "total_count": 8,
    "latest_timestamp": "2026-04-08T...",
    "oldest_timestamp": "2026-04-03T..."
  }
}
```

## Testing
Run the test script to verify all endpoints:
```bash
node test-waste-features.js
```

Test recent activity endpoint:
```bash
node test-recent-activity.js
```

Create sample waste bin data:
```bash
node create-sample-waste-bins.js
```

Create sample recent activity data:
```bash
node create-sample-recent-activity.js
```
