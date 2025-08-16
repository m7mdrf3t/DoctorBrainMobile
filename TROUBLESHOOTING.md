# Troubleshooting Guide

## 🔍 **Current Status**
✅ **Supabase URL Fixed** - No more "Invalid URL" errors  
✅ **App Loading** - App is running successfully  
⚠️ **Network Request Failed** - Authentication requests are failing  

## 🚨 **Network Request Failed - Solutions**

### **1. Check Supabase Project Status**
- Go to [Supabase Dashboard](https://supabase.com/dashboard)
- Ensure your project is **active** (not paused)
- Check if there are any **maintenance notifications**

### **2. Verify Project Configuration**
- Go to **Settings** → **API**
- Confirm your **Project URL** and **anon key** are correct
- Make sure you're using the **anon public** key (not service role key)

### **3. Check Network Connectivity**
- Ensure your device/simulator has internet access
- Try accessing `https://your-project-id.supabase.co` in a browser
- Check if your network blocks certain domains

### **4. Database Schema Setup**
The app expects specific tables. Run this SQL in your Supabase SQL editor:

```sql
-- Check if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('profiles', 'patients', 'encounters', 'transcripts', 'structured_notes', 'analyses', 'notifications', 'audit_logs');
```

If tables don't exist, run the setup script from `doctorbrain/database-setup.sql`

### **5. RLS (Row Level Security) Policies**
Ensure RLS policies are properly configured:

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE encounters ENABLE ROW LEVEL SECURITY;
-- ... (repeat for all tables)
```

### **6. Test with Simple Request**
Try a simple test to verify connectivity:

```javascript
// In your browser console or test environment
const response = await fetch('https://your-project-id.supabase.co/rest/v1/', {
  headers: {
    'apikey': 'your-anon-key',
    'Authorization': 'Bearer your-anon-key'
  }
});
console.log(response.status);
```

### **7. Environment Variables**
Double-check your `.env` file:
```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key
```

### **8. Restart Development Server**
```bash
npx expo start --clear --ios
```

## 🔧 **Debug Steps**

### **Enable Debug Logging**
Add this to your Supabase client configuration:

```typescript
// In src/services/api/supabase.ts
export const supabase = createClient<Database>(
  CONFIG.SUPABASE_URL,
  CONFIG.SUPABASE_ANON_KEY,
  {
    auth: {
      storage: ExpoSecureStoreAdapter,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
    db: {
      schema: 'public'
    },
    global: {
      headers: {
        'X-Client-Info': 'doctorbrain-mobile'
      }
    }
  }
)
```

### **Check Console Logs**
Look for these specific error messages:
- `Network request failed` - Connectivity issue
- `Invalid API key` - Wrong credentials
- `Table not found` - Missing database schema
- `RLS policy violation` - Security policy issue

## 📱 **Testing Steps**

1. **Test Basic Connectivity**
   - Try signing up with a new email
   - Check if the request reaches Supabase

2. **Test Authentication**
   - Use a simple email/password combination
   - Check if user creation works

3. **Test Database Access**
   - After successful signup, try accessing user data
   - Check if profile creation works

## 🆘 **Still Having Issues?**

If the problem persists:
1. **Check Supabase Status Page** - [status.supabase.com](https://status.supabase.com)
2. **Verify Project Region** - Ensure you're using the correct region
3. **Try Different Network** - Test on different WiFi/mobile data
4. **Check Firewall Settings** - Ensure no firewall is blocking requests

## 📞 **Support**

- **Supabase Support**: [supabase.com/support](https://supabase.com/support)
- **Expo Support**: [docs.expo.dev](https://docs.expo.dev)
- **Project Issues**: Check the GitHub repository for known issues
