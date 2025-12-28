# Next.js Backend Setup Guide

Complete setup for using Next.js as a full-stack application with Prisma, TanStack Query, Axios, and Server Actions.

## 📦 Installed Packages

- **@tanstack/react-query** - Powerful data fetching and state management
- **@tanstack/react-query-devtools** - DevTools for debugging queries
- **axios** - Promise-based HTTP client
- **@prisma/client** - Prisma ORM client
- **prisma** - Prisma CLI for database management

## 🏗️ Project Structure

```
src/
├── app/
│   ├── actions/              # Server Actions
│   │   ├── contests.ts       # Contest server actions
│   │   └── users.ts          # User server actions
│   ├── api/                  # API Routes
│   │   ├── contests/         # Contest API endpoints
│   │   │   ├── route.ts      # GET, POST /api/contests
│   │   │   └── [id]/         # GET, PUT, DELETE /api/contests/:id
│   │   │       └── route.ts
│   │   └── users/            # User API endpoints
│   │       └── route.ts      # GET, POST /api/users
│   └── layout.tsx            # Root layout with providers
├── components/
│   └── examples/             # Example components
│       ├── ContestExampleAxios.tsx
│       └── ContestExampleServerAction.tsx
├── hooks/                    # Custom React hooks
│   ├── useContests.ts        # Contest hooks (Axios + Server Actions)
│   └── useUsers.ts           # User hooks (Axios + Server Actions)
└── lib/
    ├── axios.ts              # Axios instance configuration
    ├── prisma.ts             # Prisma client singleton
    └── react-query/          # React Query configuration
        ├── provider.tsx      # Client provider
        └── query-client.ts   # Server query client

prisma/
└── schema.prisma             # Database schema
```

## 🗄️ Database Setup

### 1. Configure Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/chompetition?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
```

### 2. Generate Prisma Client

```bash
npx prisma generate
```

### 3. Run Migrations

```bash
npx prisma migrate dev --name init
```

### 4. (Optional) Open Prisma Studio

```bash
npx prisma studio
```

## 🎯 Two Approaches to Backend Development

This setup provides **two ways** to interact with your database:

### 1. API Routes + Axios (Traditional REST API)

**When to use:**
- Building a separate API that might be consumed by mobile apps or third parties
- Need CORS support
- Want traditional RESTful endpoints
- Prefer separation of concerns

**Example:**
```typescript
// In a component
import { useContestsAxios } from '@/hooks/useContests'

function MyComponent() {
  const { data, isLoading } = useContestsAxios()
  // Data fetched from /api/contests
}
```

### 2. Server Actions (Modern Next.js Approach)

**When to use:**
- Building Next.js-only applications
- Want better type safety
- Prefer colocation with your components
- Need automatic revalidation
- Want simpler setup

**Example:**
```typescript
// In a component
import { useContestsServerAction } from '@/hooks/useContests'

function MyComponent() {
  const { data, isLoading } = useContestsServerAction()
  // Data fetched directly via server action
}
```

## 🔄 Using TanStack Query

TanStack Query is set up to work with **both** approaches.

### Fetching Data (Queries)

```typescript
// Using Axios
const { data, isLoading, error } = useContestsAxios()

// Using Server Actions
const { data, isLoading, error } = useContestsServerAction()
```

### Mutating Data (Create, Update, Delete)

```typescript
// Using Axios
const createMutation = useCreateContestAxios()
createMutation.mutate({
  title: 'New Contest',
  location: 'New York',
  // ... other fields
})

// Using Server Actions
const createMutation = useCreateContestServerAction()
createMutation.mutate({
  title: 'New Contest',
  location: 'New York',
  // ... other fields
})
```

## 📝 Creating Your Own Hooks

### Example: Custom Hook with Axios

```typescript
'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '@/lib/axios'

export function useMyDataAxios() {
  return useQuery({
    queryKey: ['mydata', 'axios'],
    queryFn: async () => {
      const { data } = await apiClient.get('/my-endpoint')
      return data
    },
  })
}

export function useCreateMyDataAxios() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (newData) => {
      const { data } = await apiClient.post('/my-endpoint', newData)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mydata', 'axios'] })
    },
  })
}
```

### Example: Custom Hook with Server Actions

```typescript
'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMyData, createMyData } from '@/app/actions/myactions'

export function useMyDataServerAction() {
  return useQuery({
    queryKey: ['mydata', 'server-action'],
    queryFn: async () => {
      const result = await getMyData()
      if (!result.success) throw new Error(result.error)
      return result.data
    },
  })
}

export function useCreateMyDataServerAction() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (newData) => {
      const result = await createMyData(newData)
      if (!result.success) throw new Error(result.error)
      return result.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mydata', 'server-action'] })
    },
  })
}
```

## 🚀 Quick Start Examples

### 1. Create a New API Route

```typescript
// src/app/api/myroute/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const data = await prisma.myModel.findMany()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch data' },
      { status: 500 }
    )
  }
}
```

### 2. Create a Server Action

```typescript
// src/app/actions/myactions.ts
'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function getMyData() {
  try {
    const data = await prisma.myModel.findMany()
    return { success: true, data }
  } catch (error) {
    return { success: false, error: 'Failed to fetch data' }
  }
}

export async function createMyData(formData) {
  try {
    const data = await prisma.myModel.create({ data: formData })
    revalidatePath('/my-path')
    return { success: true, data }
  } catch (error) {
    return { success: false, error: 'Failed to create data' }
  }
}
```

### 3. Use in a Component

```typescript
'use client'

import { useMyDataAxios, useCreateMyDataAxios } from '@/hooks/useMyData'

export default function MyComponent() {
  const { data, isLoading } = useMyDataAxios()
  const createMutation = useCreateMyDataAxios()

  const handleCreate = () => {
    createMutation.mutate({
      // your data
    })
  }

  if (isLoading) return <div>Loading...</div>

  return (
    <div>
      <button onClick={handleCreate}>Create</button>
      {data?.map(item => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  )
}
```

## 🔧 Configuration

### Axios Configuration (src/lib/axios.ts)

The Axios instance includes:
- Base URL configuration
- Request/response interceptors
- Error handling
- Authentication header support (commented out)

### TanStack Query Configuration (src/lib/react-query/provider.tsx)

Default settings:
- `staleTime: 60000` (1 minute) - Data is fresh for 1 minute
- `refetchOnWindowFocus: false` - Don't refetch on window focus
- `retry: 1` - Retry failed requests once

### Prisma Configuration

The Prisma client is set up as a singleton to prevent connection exhaustion in development.

## 📊 Database Models

### User Model
```prisma
model User {
  id        String    @id @default(cuid())
  email     String    @unique
  name      String?
  password  String
  contests  Contest[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}
```

### Contest Model
```prisma
model Contest {
  id          String   @id @default(cuid())
  title       String
  description String?
  location    String
  latitude    Float
  longitude   Float
  date        DateTime
  prizeAmount Float?
  category    String?
  imageUrl    String?
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## 🎨 Best Practices

1. **Always use 'use client'** directive in hooks and components that use TanStack Query
2. **Always use 'use server'** directive at the top of server action files
3. **Use query keys consistently** - Include method type (axios/server-action) for clarity
4. **Handle errors properly** - Server actions should return `{ success, data/error }`
5. **Invalidate queries after mutations** - Keep data fresh
6. **Use TypeScript** - Get type safety across your entire stack

## 🔐 Security Notes

- **Password Hashing**: The example code stores passwords in plain text. In production, use `bcrypt` or similar:
  ```typescript
  import bcrypt from 'bcrypt'
  const hashedPassword = await bcrypt.hash(password, 10)
  ```

- **Authentication**: Consider using NextAuth.js for authentication
- **Authorization**: Add proper authorization checks in API routes and server actions
- **Validation**: Use libraries like Zod for input validation

## 🐛 Debugging

1. **React Query Devtools**: Automatically included in development mode. Look for the tanstack icon in the bottom corner.
2. **Prisma Studio**: Visual editor for your database (`npx prisma studio`)
3. **Console Logging**: Check both browser console and terminal for errors

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Axios Documentation](https://axios-http.com/docs/intro)

## 🎯 Which Approach Should I Use?

**Use Server Actions when:**
- ✅ Building a Next.js-only app
- ✅ Want simpler code
- ✅ Need automatic revalidation
- ✅ Want better type safety

**Use API Routes when:**
- ✅ Need a REST API for mobile apps
- ✅ Building microservices
- ✅ Need CORS support
- ✅ Want API versioning

**Or use both!** They can coexist in the same project.

