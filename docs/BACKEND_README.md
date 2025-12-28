# 🚀 Next.js Backend Setup - Complete!

Your Next.js application is now configured with a powerful backend setup using Prisma, TanStack Query, Axios, and Server Actions.

## ✅ What's Been Set Up

### 1. **Database Layer (Prisma)**
- ✅ Prisma ORM configured with PostgreSQL
- ✅ Database schema with User and Contest models
- ✅ Prisma Client singleton for optimal performance
- ✅ Ready-to-use database scripts in package.json

### 2. **API Routes** 
- ✅ `/api/contests` - CRUD operations for contests
- ✅ `/api/users` - User management endpoints
- ✅ Proper error handling and TypeScript types

### 3. **Server Actions**
- ✅ `src/app/actions/contests.ts` - Contest server actions
- ✅ `src/app/actions/users.ts` - User server actions
- ✅ Automatic revalidation with `revalidatePath`

### 4. **Data Fetching (TanStack Query)**
- ✅ React Query Provider configured in root layout
- ✅ DevTools enabled for debugging
- ✅ Optimized default settings (stale time, retry logic)

### 5. **HTTP Client (Axios)**
- ✅ Pre-configured Axios instance
- ✅ Request/response interceptors
- ✅ Global error handling
- ✅ Ready for authentication headers

### 6. **Custom Hooks**
- ✅ `useContests.ts` - Complete CRUD hooks for contests (Axios + Server Actions)
- ✅ `useUsers.ts` - User management hooks (Axios + Server Actions)
- ✅ TypeScript typed for safety

### 7. **Example Components**
- ✅ `ContestExampleAxios.tsx` - Shows Axios usage
- ✅ `ContestExampleServerAction.tsx` - Shows Server Actions usage
- ✅ Ready to copy and modify

### 8. **Documentation**
- ✅ `SETUP_GUIDE.md` - Comprehensive setup guide
- ✅ `QUICK_REFERENCE.md` - Quick usage patterns
- ✅ This file - Overview and next steps

## 🎯 Next Steps

### Step 1: Set Up Your Database

1. **Create a `.env` file** in the root directory:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/chompetition?schema=public"
```

2. **Generate Prisma Client**:
```bash
npm run db:generate
```

3. **Run migrations** to create database tables:
```bash
npm run db:migrate
```

4. **(Optional) Open Prisma Studio** to view/edit data:
```bash
npm run db:studio
```

### Step 2: Start Development

```bash
npm run dev
```

Visit `http://localhost:3000` - Your app is ready!

### Step 3: Choose Your Approach

You have **two ways** to interact with the backend:

#### Option A: API Routes + Axios (REST API)
```typescript
import { useContestsAxios } from '@/hooks/useContests'

function MyComponent() {
  const { data, isLoading } = useContestsAxios()
  // ...
}
```

#### Option B: Server Actions (Modern Next.js)
```typescript
import { useContestsServerAction } from '@/hooks/useContests'

function MyComponent() {
  const { data, isLoading } = useContestsServerAction()
  // ...
}
```

**Both are fully implemented and ready to use!**

## 📚 Documentation Files

| File | Description |
|------|-------------|
| `SETUP_GUIDE.md` | Complete setup guide with explanations |
| `QUICK_REFERENCE.md` | Quick patterns and code examples |
| `BACKEND_README.md` | This file - Overview and next steps |

## 📁 Key Files

```
src/
├── app/
│   ├── actions/
│   │   ├── contests.ts       ← Server Actions for contests
│   │   └── users.ts          ← Server Actions for users
│   ├── api/
│   │   ├── contests/
│   │   │   ├── route.ts      ← GET, POST /api/contests
│   │   │   └── [id]/route.ts ← GET, PUT, DELETE /api/contests/:id
│   │   └── users/route.ts    ← GET, POST /api/users
│   └── layout.tsx            ← React Query Provider added here
├── components/examples/
│   ├── ContestExampleAxios.tsx
│   └── ContestExampleServerAction.tsx
├── hooks/
│   ├── useContests.ts        ← Ready-to-use contest hooks
│   └── useUsers.ts           ← Ready-to-use user hooks
└── lib/
    ├── axios.ts              ← Axios configuration
    ├── prisma.ts             ← Prisma client
    └── react-query/
        ├── provider.tsx      ← React Query provider
        └── query-client.ts   ← Server query client

prisma/
└── schema.prisma             ← Database schema
```

## 🎨 Usage Examples

### Fetch Data
```typescript
'use client'
import { useContestsAxios } from '@/hooks/useContests'

export default function ContestList() {
  const { data, isLoading, error } = useContestsAxios()
  
  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>
  
  return (
    <div>
      {data?.map(contest => (
        <div key={contest.id}>{contest.title}</div>
      ))}
    </div>
  )
}
```

### Create Data
```typescript
'use client'
import { useCreateContestAxios } from '@/hooks/useContests'

export default function CreateButton() {
  const mutation = useCreateContestAxios()
  
  const handleCreate = () => {
    mutation.mutate({
      title: 'New Contest',
      location: 'New York',
      latitude: 40.7128,
      longitude: -74.006,
      date: new Date(),
      userId: 'user-id',
    })
  }
  
  return (
    <button onClick={handleCreate} disabled={mutation.isPending}>
      {mutation.isPending ? 'Creating...' : 'Create Contest'}
    </button>
  )
}
```

## 🔧 Available Scripts

```bash
# Development
npm run dev                    # Start development server

# Database (Prisma)
npm run db:generate            # Generate Prisma Client
npm run db:migrate             # Create and apply migrations
npm run db:push                # Push schema without migrations (dev only)
npm run db:studio              # Open Prisma Studio (database GUI)
npm run db:migrate:reset       # Reset database (WARNING: deletes data)

# Build
npm run build                  # Build for production
npm run start                  # Start production server
```

## 🔐 Important Security Notes

Before going to production:

1. **Password Hashing**: Install bcrypt and hash passwords
   ```bash
   npm install bcrypt
   npm install -D @types/bcrypt
   ```

2. **Environment Variables**: Never commit `.env` file
   - It's already in `.gitignore`
   - Create `.env.example` for reference (without actual values)

3. **Authentication**: Consider using NextAuth.js
   ```bash
   npm install next-auth
   ```

4. **Validation**: Use Zod for input validation
   ```bash
   npm install zod
   ```

## 🎯 When to Use What?

### Use API Routes + Axios When:
- ✅ Building a REST API for mobile apps
- ✅ Need CORS support
- ✅ Want traditional RESTful endpoints
- ✅ Building microservices

### Use Server Actions When:
- ✅ Building Next.js-only applications
- ✅ Want simpler code with better type safety
- ✅ Need automatic revalidation
- ✅ Prefer colocation with components

### Use Both When:
- ✅ You want flexibility
- ✅ Different parts of the app have different needs
- ✅ Transitioning from one approach to another

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "PrismaClient is not configured" | Run `npm run db:generate` |
| "Table does not exist" | Run `npm run db:migrate` |
| "Cannot use hooks in server component" | Add `'use client'` at top of file |
| "Query returns stale data" | Call `queryClient.invalidateQueries()` |

## 📖 Learn More

- **TanStack Query**: [https://tanstack.com/query](https://tanstack.com/query)
- **Prisma**: [https://www.prisma.io/docs](https://www.prisma.io/docs)
- **Next.js Server Actions**: [https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
- **Axios**: [https://axios-http.com](https://axios-http.com)

## 💡 Tips

1. **Check example components** in `src/components/examples/` for working code
2. **Use React Query DevTools** (bottom-right corner in dev mode)
3. **Open Prisma Studio** (`npm run db:studio`) to visualize your data
4. **Read `QUICK_REFERENCE.md`** for copy-paste patterns
5. **Check `SETUP_GUIDE.md`** for detailed explanations

## 🎉 You're Ready!

Your backend is fully configured and ready to use. Start by:

1. Setting up your `.env` file
2. Running `npm run db:migrate`
3. Starting dev server with `npm run dev`
4. Exploring the example components

Happy coding! 🚀

