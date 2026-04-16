# Complete Tree Planting System

This is a fully functional tree planting system with backend API, frontend component, and MongoDB database integration.

## System Overview

### Backend Features
- **Tree Planting API**: Complete CRUD operations for tree management
- **Authentication**: User signup/login with JWT tokens
- **MongoDB Integration**: Full database persistence
- **Statistics**: Tree statistics and leaderboard functionality
- **Real-time Updates**: Live data synchronization

### Frontend Features
- **Modern UI**: Clean, responsive interface with tabs
- **Tree Management**: Plant, view, and update trees
- **Statistics Dashboard**: Visual tree statistics
- **Leaderboard**: Community rankings
- **Real-time Data**: Automatic data refresh

### Database Features
- **MongoDB**: NoSQL database for tree data
- **Tree Schema**: Complete tree information storage
- **User Management**: User authentication and profiles
- **Data Relationships**: Proper user-tree relationships

## Quick Start

### 1. Start Backend Server
```bash
cd backend
npm install
npm run dev
```

### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Access the Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:3002
- MongoDB: mongodb://localhost:27017

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login

### Tree Management
- `POST /api/trees` - Plant a new tree
- `GET /api/trees` - Get user's trees
- `GET /api/trees/total` - Get tree statistics
- `PATCH /api/trees/:id` - Update tree information
- `GET /api/trees/leaderboard` - Get community leaderboard

## Frontend Component

### TreePlantingComplete.tsx
A complete React component with:
- **Plant Tree Tab**: Form to plant new trees
- **My Trees Tab**: View and manage planted trees
- **Statistics Tab**: Tree statistics and analytics
- **Leaderboard Tab**: Community rankings

### Key Features
- Real-time data fetching with React Query
- Automatic token management
- Error handling and loading states
- Responsive design with Tailwind CSS
- Form validation and submission

## Database Schema

### Tree Collection
```javascript
{
  user_id: ObjectId,
  species: String,
  location: String,
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  planting_date: Date,
  height: Number,
  health_status: String,
  notes: String,
  status: String,
  estimated_co2_offset: Number,
  created_at: Date,
  updated_at: Date
}
```

### User Collection
```javascript
{
  email: String,
  password_hash: String,
  display_name: String,
  role: String,
  status: String,
  country: String,
  points: Number,
  level: Number,
  streak_days: Number
}
```

## Usage Instructions

### 1. User Registration
1. Open the frontend application
2. Sign up for a new account
3. Login with your credentials

### 2. Planting Trees
1. Navigate to the "Plant Tree" tab
2. Fill in the tree information:
   - Species (select from dropdown)
   - Location (text input)
   - Coordinates (optional GPS)
   - Height (in cm)
   - Health status (select from dropdown)
   - Notes (optional)
3. Click "Plant Tree" button

### 3. Managing Trees
1. Go to "My Trees" tab
2. View all your planted trees
3. See tree details and statistics
4. Update tree information as needed

### 4. Viewing Statistics
1. Click "Statistics" tab
2. View total trees planted
3. See average height and CO2 offset
4. Check species and health distribution

### 5. Community Leaderboard
1. Go to "Leaderboard" tab
2. See top tree planters
3. View community statistics
4. Track your ranking

## Technical Details

### Backend Technologies
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **TypeScript** for type safety
- **Zod** for validation

### Frontend Technologies
- **React** with TypeScript
- **React Query** for data fetching
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **shadcn/ui** for components

### Database Configuration
- **MongoDB** running on localhost:27017
- **Database name**: ecotrack_africa
- **Collections**: users, trees

## Features Included

### Core Functionality
- [x] User authentication
- [x] Tree planting
- [x] Tree management
- [x] Data persistence
- [x] Real-time updates

### Advanced Features
- [x] Statistics dashboard
- [x] Community leaderboard
- [x] GPS coordinates
- [x] Health tracking
- [x] CO2 offset calculation

### UI/UX Features
- [x] Responsive design
- [x] Loading states
- [x] Error handling
- [x] Form validation
- [x] Modern UI components

## Testing

### Manual Testing
1. Start both backend and frontend
2. Create a test user account
3. Plant a test tree
4. Verify data appears in MongoDB
5. Check statistics and leaderboard

### API Testing
Use the provided test scripts to verify API functionality:
- `backend/simple-tree-test.js` - Complete API test
- `backend/test-tree-form.js` - Form functionality test

## Troubleshooting

### Common Issues

#### Backend Not Starting
- Check if MongoDB is running
- Verify environment variables
- Check port 3002 availability

#### Frontend Not Connecting
- Ensure backend is running
- Check CORS configuration
- Verify API base URL

#### Data Not Saving
- Check MongoDB connection
- Verify user authentication
- Check API request format

#### Authentication Issues
- Clear browser localStorage
- Check token storage
- Verify JWT secret

## Deployment

### Production Setup
1. Set up MongoDB server
2. Configure environment variables
3. Build frontend application
4. Deploy backend to server
5. Configure reverse proxy

### Environment Variables
```env
MONGODB_URI=mongodb://localhost:27017/ecotrack_africa
JWT_SECRET=your-secret-key
PORT=3002
NODE_ENV=production
```

## Support

This system is designed to be:
- **Complete**: All features implemented
- **Working**: Fully tested and functional
- **Scalable**: Ready for production use
- **Maintainable**: Clean code structure

For any issues, check the console logs and verify all components are running properly.
