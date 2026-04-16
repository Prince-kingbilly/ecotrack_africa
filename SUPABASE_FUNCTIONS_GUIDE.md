# Supabase Functions in EcoTrack Africa App

## **Overview**

Supabase is used in your EcoTrack Africa app for **authentication** and **serverless functions**. Here's a complete breakdown of its functions:

---

## **1. Supabase Client Setup**

### **Location:** `src/integrations/supabase/client.ts`

```typescript
export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
```

### **Purpose:**
- **Database Connection**: Connects to Supabase PostgreSQL database
- **Authentication**: Handles user authentication (login, signup, password reset)
- **Session Management**: Maintains user sessions with auto-refresh
- **Type Safety**: Uses TypeScript types for database schema

---

## **2. Database Schema**

### **Location:** `src/integrations/supabase/types.ts`

### **Current Tables:**
```typescript
public: {
  Tables: {
    profiles: {
      Row: {
        avatar_url: string | null
        country: string | null
        created_at: string
        display_name: string | null
        id: string
        updated_at: string
      }
    }
  }
}
```

### **Purpose:**
- **User Profiles**: Stores user profile information
- **Type Definitions**: Provides TypeScript types for database operations
- **Schema Validation**: Ensures data consistency

---

## **3. Supabase Edge Functions**

### **Location:** `supabase/functions/classify-waste/index.ts`

#### **Function: `classify-waste`**

### **Purpose:**
**AI-powered waste classification** using computer vision to identify waste types from images.

### **How It Works:**

#### **1. Input Processing:**
```typescript
const { imageBase64 } = await req.json();
```
- Accepts base64 image data
- Validates image presence
- Handles CORS headers

#### **2. AI Integration:**
```typescript
const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${LOVABLE_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "google/gemini-2.5-flash",
    messages: [...]
  }),
});
```

#### **3. AI Classification:**
The AI analyzes images and returns:
```typescript
{
  "category": "plastic | organic | metal | glass | paper | electronic | textile | hazardous | mixed | not_waste",
  "confidence": 0.0-1.0,
  "description": "Brief description of waste material",
  "recyclable": boolean,
  "disposal_tip": "Proper disposal guidance"
}
```

#### **4. Error Handling:**
- **Rate Limiting**: Handles 429 errors
- **Credit Exhaustion**: Handles 402 payment errors
- **Fallback Classification**: Provides default classification if AI fails

---

## **4. Authentication Functions**

### **Used In:**
- `ForgotPassword.tsx` - Password reset emails
- `ResetPassword.tsx` - Password updates
- `Report.tsx` - User session validation

### **Functions:**

#### **Password Reset:**
```typescript
const { error: supabaseError } = await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: `${window.location.origin}/reset-password`,
});
```

#### **Password Update:**
```typescript
const { error } = await supabase.auth.updateUser({ password });
```

#### **Session Management:**
```typescript
auth: {
  storage: localStorage,
  persistSession: true,
  autoRefreshToken: true,
}
```

---

## **5. Frontend Integration**

### **Usage in Report Component:**
```typescript
// Location: src/pages/Report.tsx
const { data, error } = await supabase.functions.invoke("classify-waste", {
  body: { imageBase64 },
});
```

### **Purpose:**
- **Waste Classification**: Classifies uploaded waste images
- **AI Integration**: Uses Gemini AI for image analysis
- **Real-time Processing**: Provides instant classification results

---

## **6. Environment Variables**

### **Required:**
- `VITE_SUPABASE_URL`: Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Supabase public API key
- `LOVABLE_API_KEY`: AI gateway API key (for edge functions)

---

## **7. Key Features**

### **Authentication System:**
- [x] User registration and login
- [x] Password reset functionality
- [x] Session persistence
- [x] Auto-refresh tokens
- [x] Profile management

### **AI Waste Classification:**
- [x] Image upload and processing
- [x] AI-powered categorization
- [x] Confidence scoring
- [x] Recyclability determination
- [x] Disposal guidance
- [x] Error handling and fallbacks

### **Database Integration:**
- [x] User profile storage
- [x] Type-safe database operations
- [x] Real-time data synchronization
- [x] Schema validation

---

## **8. Architecture Benefits**

### **Why Supabase?**
- **All-in-One**: Database + Auth + Functions
- **Real-time**: Live data synchronization
- **TypeScript Support**: Type-safe operations
- **Edge Functions**: Serverless compute
- **Easy Integration**: Simple API

### **Scalability:**
- **Serverless Functions**: Auto-scaling compute
- **Managed Database**: PostgreSQL with backups
- **Global CDN**: Fast content delivery
- **Built-in Security**: Authentication and row-level security

---

## **9. Current Usage**

### **Active Functions:**
1. **`classify-waste`** - AI waste classification
2. **Authentication** - User management
3. **Profile Storage** - User data persistence

### **Integration Points:**
- **Report Page**: Waste classification
- **Auth Pages**: Login/signup/password reset
- **Profile Management**: User data storage

---

## **10. Future Potential**

### **Additional Functions That Could Be Added:**
- **Image Processing**: Resize/optimize images
- **Email Notifications**: Send alerts and updates
- **Data Analytics**: Process pollution data
- **File Storage**: Handle user uploads
- **Webhooks**: External service integration

### **Database Tables That Could Be Added:**
- **Waste Reports**: Store classified waste data
- **User Locations**: Geographic data
- **Pollution Incidents**: Environmental data
- **Rewards System**: User gamification

---

## **Summary**

**Supabase in your app provides:**

1. **Authentication System** - Complete user management
2. **AI Waste Classification** - Smart waste categorization
3. **Database Storage** - User profiles and data
4. **Edge Functions** - Serverless AI processing
5. **Real-time Features** - Live data synchronization

**It's the backbone of your app's user management and AI capabilities, providing a scalable, type-safe foundation for the EcoTrack Africa platform.**
