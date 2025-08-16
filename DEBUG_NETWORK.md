# Network Debugging Guide

## 🔍 **Current Issue**
- ✅ Supabase project is active
- ✅ Credentials are correct
- ✅ App is loading successfully
- ❌ **Network request failed** during authentication

## 🧪 **Debug Steps**

### **1. Use the New Test Buttons**
The app now has three test buttons on the loading screen:

1. **🔗 Test Supabase Connection** - Tests basic connectivity
2. **👤 Test Signup** - Tests authentication with a test account
3. **🧪 Test Sentry Monitoring** - Tests error tracking

### **2. Check Console Logs**
Look for these specific log messages:

```
🔍 Testing Supabase connection...
URL: https://your-project-id.supabase.co
Key length: 123
📡 Connection test response: 200 OK
✅ Supabase connection successful
```

OR

```
❌ Network error: [specific error message]
```

### **3. Common Network Issues**

#### **iOS Simulator Network Issues**
- **Reset Network Settings**: iOS Simulator → Device → Erase All Content and Settings
- **Check Host Machine**: Ensure your Mac has internet access
- **Firewall**: Check if macOS firewall is blocking connections

#### **Supabase Region Issues**
- **Check Project Region**: Go to Supabase Dashboard → Settings → General
- **Verify URL Format**: Should be `https://project-id.supabase.co` (not `supabase.co`)

#### **Authentication Issues**
- **Email Confirmation**: Check if email confirmation is required
- **Password Policy**: Ensure password meets requirements (8+ characters)
- **Rate Limiting**: Wait a few minutes between attempts

### **4. Advanced Debugging**

#### **Test with curl**
In Terminal, test your Supabase connection:

```bash
curl -X GET "https://your-project-id.supabase.co/rest/v1/" \
  -H "apikey: your-anon-key" \
  -H "Authorization: Bearer your-anon-key"
```

#### **Check Network Tab**
1. Open iOS Simulator
2. Go to Safari
3. Open Developer Tools (Cmd+Option+I)
4. Go to Network tab
5. Try the signup in the app
6. Look for failed requests

#### **Test Different Network**
- Try on physical device instead of simulator
- Try different WiFi network
- Try mobile data

### **5. Supabase-Specific Issues**

#### **Database Schema**
Run this SQL in Supabase SQL Editor to check if tables exist:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

#### **RLS Policies**
Check if Row Level Security is blocking requests:

```sql
-- Temporarily disable RLS for testing
ALTER TABLE auth.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
```

#### **API Settings**
In Supabase Dashboard → Settings → API:
- Check if **Enable Row Level Security** is enabled
- Verify **JWT Expiry** is reasonable (3600 seconds)
- Check **Enable email confirmations** setting

### **6. Environment-Specific Issues**

#### **Development vs Production**
- **Development**: Uses `EXPO_PUBLIC_` prefix
- **Production**: May need different configuration

#### **Expo Go vs Development Build**
- **Expo Go**: May have network restrictions
- **Development Build**: More permissive network access

### **7. Quick Fixes to Try**

1. **Restart Everything**:
   ```bash
   npx expo start --clear --ios
   ```

2. **Reset iOS Simulator**:
   - iOS Simulator → Device → Erase All Content and Settings

3. **Check Supabase Status**:
   - Visit [status.supabase.com](https://status.supabase.com)

4. **Try Different Credentials**:
   - Create a new Supabase project for testing
   - Use different API keys

### **8. What to Look For**

#### **Successful Connection**
```
🔍 Testing Supabase connection...
URL: https://your-project-id.supabase.co
Key length: 123
📡 Connection test response: 200 OK
✅ Supabase connection successful
```

#### **Failed Connection**
```
❌ Network error: Network request failed
```

#### **Authentication Error**
```
❌ Signup error: Invalid login credentials
```

### **9. Next Steps**

1. **Run the test buttons** and share the console output
2. **Check the specific error messages** in the alerts
3. **Try the curl command** to test connectivity
4. **Check Supabase dashboard** for any error logs

## 📞 **Need More Help?**

If the issue persists after trying these steps:
1. Share the **exact console output** from the test buttons
2. Share the **specific error messages** from the alerts
3. Try the **curl command** and share the response
4. Check if the issue occurs on **physical device** vs simulator
