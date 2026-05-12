# Task Management App - Migration to Supabase & Cloudinary

This project has been migrated from Firebase to Supabase for database operations and Cloudinary for file uploads.

## Migration Summary

### What Changed:
- **Authentication**: Firebase Auth → Supabase Auth
- **Database**: Firestore → Supabase PostgreSQL
- **File Storage**: Firebase Storage → Cloudinary
- **Dependencies**: Removed Firebase, added Supabase and Cloudinary

### Files Modified:
- `app/lib/firebase/` → `app/lib/supabase/` (replaced Firebase with Supabase)
- `app/lib/cloudinary.ts` (new Cloudinary integration)
- `app/api/upload/route.ts` (new API route for file uploads)
- All page components updated to use new field names and types
- `package.json` updated with new dependencies
- `.env.local` updated with new environment variables

## Setup Instructions

### 1. Supabase Setup
1. Create a new project at [supabase.com](https://supabase.com)
2. Go to your project dashboard
3. **Important: Disable Email Confirmation**
   - Go to Authentication → Settings
   - Scroll down to "Email Confirmations"
   - Turn OFF "Enable email confirmations"
   - Click "Save"
4. Copy your project URL and anon key from Settings → API
5. Run the SQL schema in `supabase-schema.sql` in your Supabase SQL Editor

### 2. Cloudinary Setup
1. Create an account at [cloudinary.com](https://cloudinary.com)
2. Get your Cloud Name, API Key, and API Secret from your dashboard
3. Update the `.env.local` file with your credentials

### 3. Environment Variables
Update your `.env.local` file with the actual values:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_actual_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_actual_supabase_anon_key

# Cloudinary Configuration
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_actual_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_actual_cloudinary_api_key
CLOUDINARY_API_SECRET=your_actual_cloudinary_api_secret
```

### 4. Database Schema
Run the SQL commands in `supabase-schema.sql` in your Supabase dashboard to create the tables and set up Row Level Security.

### 5. Install Dependencies
```bash
npm install
```

### 6. Run the Application
```bash
npm run dev
```

## Key Differences from Firebase

### Authentication
- User ID: `user.uid` → `user.id`
- Auth state subscription returns a subscription object with `unsubscribe()` method

### Database
- Field names use snake_case: `createdByEmail` → `created_by_email`
- Timestamps are ISO strings, not Timestamp objects
- Date handling: `timestamp.toDate()` → `new Date(timestamp)`

### File Uploads
- Files are uploaded via API route `/api/upload`
- Cloudinary provides direct URLs for uploaded files

## Testing the Migration

1. Register a new account
2. Create a project
3. Add team members
4. Create tasks with file attachments
5. Test all CRUD operations

## Troubleshooting

- **"Email not confirmed" error**: Make sure email confirmation is disabled in Supabase (Authentication → Settings → Email Confirmations)
- **Build errors**: Make sure all environment variables are set
- **Auth issues**: Verify Supabase URL and keys are correct
- **Database errors**: Ensure the schema is properly created in Supabase
- **Upload issues**: Check Cloudinary credentials and API route

## Next Steps

- Test all features thoroughly
- Migrate existing Firebase data if needed
- Update any additional Firebase references in the codebase
- Consider setting up Supabase Edge Functions for server-side logic if needed