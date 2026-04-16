# MongoDB Migration Guide

This guide helps you migrate the EcoTrack Africa backend from MySQL/SQLite to MongoDB.

## Prerequisites

1. **MongoDB Installation**
   ```bash
   # Install MongoDB locally
   # Windows: Download and install from https://www.mongodb.com/try/download/community
   # macOS: brew install mongodb-community
   # Ubuntu: sudo apt-get install mongodb
   ```

2. **MongoDB Cloud (Alternative)**
   - Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a free cluster
   - Get your connection string

## Migration Steps

### 1. Install Dependencies
```bash
cd backend
npm install mongodb mongoose @types/mongodb
```

### 2. Update Environment Variables
Copy `.env.example` to `.env` and update:
```env
MONGODB_URI=mongodb://localhost:27017/ecotrack_africa
# or for MongoDB Atlas:
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecotrack_africa?retryWrites=true&w=majority
```

### 3. Initialize MongoDB Database
```bash
npm run db:init
```
This will:
- Connect to MongoDB
- Create necessary indexes
- Insert default countries and languages
- Create default admin user (email: admin@ecotrack.com, password: password123)

### 4. Migrate Existing Data (Optional)
```bash
npm run db:migrate
```
This will:
- Insert default countries, languages, and badges
- Set up basic configuration data

### 5. Start the Server
```bash
npm run dev
```

## Key Changes

### Database Models

#### Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password_hash: String,
  display_name: String,
  role: String (user|admin|authority),
  status: String (active|suspended|banned),
  organization_id: ObjectId (ref: Organization),
  country: String,
  preferences: {
    language: String,
    timezone: String,
    notifications: {
      email: Boolean,
      sms: Boolean,
      push: Boolean
    }
  },
  points: Number,
  level: Number,
  streak_days: Number,
  createdAt: Date,
  updatedAt: Date
}
```

#### Reports Collection
```javascript
{
  _id: ObjectId,
  user_id: ObjectId (ref: User),
  type: String (waste|air|water|noise|deforestation|other),
  title: String,
  description: String,
  location: String,
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  severity: String (Low|Medium|High|Critical),
  images: [{
    url: String,
    caption: String,
    uploaded_at: Date
  }],
  status: String (Open|Investigating|Verified|Resolved),
  assigned_to: ObjectId (ref: User),
  tags: [String],
  ai_analysis: {
    confidence_score: Number,
    detected_objects: [String],
    severity_assessment: String,
    recommendations: [String]
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### Trees Collection
```javascript
{
  _id: ObjectId,
  user_id: ObjectId (ref: User),
  organization_id: ObjectId (ref: Organization),
  species: String,
  location: String,
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  status: String (pending|verified|rejected),
  images: [{
    url: String,
    caption: String,
    uploaded_at: Date
  }],
  estimated_co2_offset: Number,
  verified_by: ObjectId (ref: User),
  verified_at: Date,
  planting_date: Date,
  health_status: String (healthy|stressed|diseased|dead),
  care_instructions: {
    watering_frequency: String,
    fertilizing_schedule: String,
    pest_control_notes: String
  },
  tags: [String],
  createdAt: Date,
  updatedAt: Date
}
```

### New Features Added

1. **Geospatial Indexing**
   - 2dsphere indexes for location-based queries
   - Efficient nearby searches for reports and trees

2. **Embedded Documents**
   - Images stored as arrays within documents
   - Complex nested structures for preferences and analysis

3. **Flexible Schema**
   - Dynamic fields for AI analysis results
   - Extensible configuration objects

4. **Better Relationships**
   - Proper ObjectId references
   - Population for related data

## Query Examples

### Find Nearby Reports
```javascript
const nearbyReports = await Report.find({
  coordinates: {
    $near: {
      $geometry: {
        type: "Point",
        coordinates: [longitude, latitude]
      },
      $maxDistance: 5000 // 5km in meters
    }
  }
});
```

### Aggregate Statistics
```javascript
const stats = await Report.aggregate([
  {
    $group: {
      _id: "$type",
      count: { $sum: 1 },
      avgSeverity: { $avg: "$severity" }
    }
  },
  {
    $sort: { count: -1 }
  }
]);
```

### Pagination with Populate
```javascript
const reports = await paginate(Report, {
  page: 1,
  limit: 10,
  sort: { createdAt: -1 },
  populate: ['user_id', 'assigned_to']
});
```

## Performance Optimizations

1. **Indexes Created**
   - All foreign key fields
   - Geospatial indexes for location queries
   - Compound indexes for common queries

2. **Connection Pooling**
   - Mongoose handles connection pooling automatically
   - Configured for optimal performance

3. **Query Optimization**
   - Use aggregation pipelines for complex queries
   - Lean queries for read-only operations

## Benefits of MongoDB

1. **Scalability**
   - Horizontal scaling with sharding
   - Better performance for large datasets

2. **Flexibility**
   - Schema-less design for rapid iteration
   - Easy to add new fields

3. **Geospatial Support**
   - Built-in geospatial queries
   - Efficient location-based features

4. **Developer Experience**
   - Rich Mongoose ODM
   - Better TypeScript support
   - Active community and documentation

## Troubleshooting

### Connection Issues
```bash
# Check MongoDB status
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod

# Check logs
sudo tail -f /var/log/mongodb/mongod.log
```

### Common Errors

1. **Authentication Failed**
   - Check username/password in connection string
   - Verify MongoDB user permissions

2. **Connection Refused**
   - Ensure MongoDB is running
   - Check port (default: 27017)

3. **Database Not Found**
   - Create database in MongoDB
   - Check connection string database name

## Production Deployment

### MongoDB Atlas (Recommended)
1. Create cluster at MongoDB Atlas
2. Configure network access (whitelist IP)
3. Create database user
4. Update connection string in `.env`
5. Set appropriate index configurations

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3002
CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3002:3002"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/ecotrack_africa
    depends_on:
      - mongo
  
  mongo:
    image: mongo:6.0
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

## Data Validation

Mongoose schemas provide automatic validation:
- Required fields
- Type checking
- String length limits
- Enum value validation
- Custom validators

## Next Steps

1. **Test all API endpoints** with MongoDB
2. **Update frontend** if needed for any response format changes
3. **Monitor performance** and optimize queries
4. **Set up monitoring** for production
5. **Configure backups** for MongoDB

## Support

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
