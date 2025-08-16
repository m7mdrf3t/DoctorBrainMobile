# Supabase Setup Guide

## 🔧 **Required Configuration**

The app is currently crashing because it needs your actual Supabase project credentials. Follow these steps to fix it:

### **1. Get Your Supabase Credentials**

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project (or create a new one)
3. Go to **Settings** → **API**
4. Copy the following values:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **anon public** key (starts with `eyJ...`)

### **2. Configure the App**

You have two options:

#### **Option A: Environment Variables (Recommended)**

Create a `.env` file in the `DoctorBrainMobile` directory:

```bash
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key-here

# API Configuration (optional for now)
EXPO_PUBLIC_API_BASE_URL=https://your-api-domain.com

# Sentry Configuration (already configured)
EXPO_PUBLIC_SENTRY_DSN=https://37f21a4e6e42993debaa3d9c7c6cace8@o4509851192918016.ingest.us.sentry.io/4509851201961984
```

#### **Option B: Direct Configuration**

Edit `src/constants/config.ts` and replace the placeholder values:

```typescript
SUPABASE_URL: 'https://your-project-id.supabase.co',
SUPABASE_ANON_KEY: 'your-actual-anon-key-here',
```

### **3. Restart the App**

After adding your credentials:

```bash
npx expo start --clear --ios
```

### **4. Verify Setup**

The app should now:
- ✅ Load without the "Invalid URL" error
- ✅ Connect to your Supabase database
- ✅ Allow authentication and data operations

## 🚨 **Important Notes**

- **Never commit your actual credentials** to version control
- **Use environment variables** for production deployments
- **The .env file should be in .gitignore** (already configured)

## 🔍 **Troubleshooting**

If you still get errors:
1. Make sure your Supabase project is active
2. Verify the URL format: `https://project-id.supabase.co`
3. Check that the anon key starts with `eyJ`
4. Ensure your Supabase project has the required tables (profiles, patients, etc.)

## 📊 **Database Setup**

Make sure your Supabase project has the required database schema. You can run the SQL from `doctorbrain/database-setup.sql` in your Supabase SQL editor.
