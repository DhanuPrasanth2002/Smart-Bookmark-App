# Smart Bookmark App

A modern full-stack web application that allows users to securely save, manage, and access bookmarks in real-time using Supabase and Next.js.

---

## Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **React**
- **TypeScript**
- **Tailwind CSS**

### Backend / Services
- **Supabase**
  - Authentication
  - PostgreSQL Database
  - Row Level Security (RLS)
  - Realtime subscriptions

### Tools
- Git & GitHub
- VS Code



##  Features

-  Secure user authentication (Sign up / Login)
-  Add, edit, delete bookmarks
-  Save website title and URL
-  Real-time bookmark updates
-  User-level data protection using RLS
-  Responsive UI

---

##  Supabase Row Level Security (RLS)

Supabase **Row Level Security** ensures that **each user can only access their own data**.

### Why RLS is important
Without RLS:
- Any logged-in user could access all bookmarks

With RLS:
- Users can **only read, insert, update, or delete their own bookmarks**

### Example RLS Policy
```sql
CREATE POLICY "Users can manage their own bookmarks"
ON bookmarks
FOR ALL
USING (auth.uid() = user_id);
