# Quick Reference Guide

## 🚀 Getting Started

### 1. Database Setup

```bash
# Generate Prisma Client
npx prisma generate

# Create and run migrations
npx prisma migrate dev --name init

# Open Prisma Studio (Database GUI)
npx prisma studio

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset
```

### 2. Start Development Server

```bash
npm run dev
```

## 📝 Common Patterns

### Pattern 1: Fetch Data (Read)

```typescript
'use client'

import { useContestsAxios } from '@/hooks/useContests'

export default function MyComponent() {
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

### Pattern 2: Create Data

```typescript
'use client'

import { useCreateContestAxios } from '@/hooks/useContests'

export default function CreateForm() {
  const createMutation = useCreateContestAxios()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    createMutation.mutate({
      title: 'My Contest',
      location: 'New York',
      latitude: 40.7128,
      longitude: -74.006,
      date: new Date(),
      userId: 'user-id',
    }, {
      onSuccess: (data) => {
        console.log('Created:', data)
        // Show success message, redirect, etc.
      },
      onError: (error) => {
        console.error('Error:', error)
        // Show error message
      }
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <button 
        type="submit"
        disabled={createMutation.isPending}
      >
        {createMutation.isPending ? 'Creating...' : 'Create'}
      </button>
    </form>
  )
}
```

### Pattern 3: Update Data

```typescript
'use client'

import { useUpdateContestAxios } from '@/hooks/useContests'

export default function EditForm({ contestId }: { contestId: string }) {
  const updateMutation = useUpdateContestAxios()

  const handleUpdate = () => {
    updateMutation.mutate({
      id: contestId,
      title: 'Updated Title',
      description: 'Updated description',
    })
  }

  return (
    <button 
      onClick={handleUpdate}
      disabled={updateMutation.isPending}
    >
      {updateMutation.isPending ? 'Updating...' : 'Update'}
    </button>
  )
}
```

### Pattern 4: Delete Data

```typescript
'use client'

import { useDeleteContestAxios } from '@/hooks/useContests'

export default function DeleteButton({ contestId }: { contestId: string }) {
  const deleteMutation = useDeleteContestAxios()

  const handleDelete = () => {
    if (confirm('Are you sure?')) {
      deleteMutation.mutate(contestId)
    }
  }

  return (
    <button 
      onClick={handleDelete}
      disabled={deleteMutation.isPending}
    >
      {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
    </button>
  )
}
```

### Pattern 5: With Toast Notifications

```typescript
'use client'

import { useCreateContestAxios } from '@/hooks/useContests'
import toast from 'react-hot-toast'

export default function CreateWithToast() {
  const createMutation = useCreateContestAxios()

  const handleCreate = () => {
    createMutation.mutate({
      // ... your data
    }, {
      onSuccess: () => {
        toast.success('Contest created successfully!')
      },
      onError: (error) => {
        toast.error(`Failed to create: ${error.message}`)
      }
    })
  }

  return <button onClick={handleCreate}>Create</button>
}
```

## 🔄 Choosing Between Axios and Server Actions

### Use Axios (API Routes)

```typescript
// ✅ When you need a REST API
import { useContestsAxios } from '@/hooks/useContests'

const { data } = useContestsAxios()
```

### Use Server Actions

```typescript
// ✅ When building Next.js-only apps
import { useContestsServerAction } from '@/hooks/useContests'

const { data } = useContestsServerAction()
```

## 🎯 Advanced Patterns

### Pattern: Optimistic Updates

```typescript
const queryClient = useQueryClient()
const updateMutation = useUpdateContestAxios()

const handleOptimisticUpdate = (contestId: string, newTitle: string) => {
  updateMutation.mutate(
    { id: contestId, title: newTitle },
    {
      onMutate: async (newData) => {
        // Cancel outgoing refetches
        await queryClient.cancelQueries({ queryKey: ['contests', 'axios'] })

        // Snapshot previous value
        const previousContests = queryClient.getQueryData(['contests', 'axios'])

        // Optimistically update
        queryClient.setQueryData(['contests', 'axios'], (old: any) =>
          old?.map((contest: any) =>
            contest.id === contestId
              ? { ...contest, title: newTitle }
              : contest
          )
        )

        return { previousContests }
      },
      onError: (err, newData, context) => {
        // Rollback on error
        queryClient.setQueryData(
          ['contests', 'axios'],
          context?.previousContests
        )
      },
      onSettled: () => {
        // Refetch after error or success
        queryClient.invalidateQueries({ queryKey: ['contests', 'axios'] })
      },
    }
  )
}
```

### Pattern: Pagination

```typescript
import { useQuery } from '@tanstack/react-query'
import apiClient from '@/lib/axios'

export function useContestsPaginated(page: number, limit: number = 10) {
  return useQuery({
    queryKey: ['contests', 'paginated', page, limit],
    queryFn: async () => {
      const { data } = await apiClient.get('/contests', {
        params: { page, limit }
      })
      return data
    },
    keepPreviousData: true, // Keep previous page while loading new one
  })
}
```

### Pattern: Infinite Scroll

```typescript
import { useInfiniteQuery } from '@tanstack/react-query'
import apiClient from '@/lib/axios'

export function useContestsInfinite() {
  return useInfiniteQuery({
    queryKey: ['contests', 'infinite'],
    queryFn: async ({ pageParam = 0 }) => {
      const { data } = await apiClient.get('/contests', {
        params: { page: pageParam, limit: 10 }
      })
      return data
    },
    getNextPageParam: (lastPage, pages) => {
      return lastPage.length === 10 ? pages.length : undefined
    },
  })
}

// In component
function InfiniteList() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useContestsInfinite()

  return (
    <div>
      {data?.pages.map((page, i) => (
        <div key={i}>
          {page.map((contest: any) => (
            <div key={contest.id}>{contest.title}</div>
          ))}
        </div>
      ))}
      <button
        onClick={() => fetchNextPage()}
        disabled={!hasNextPage || isFetchingNextPage}
      >
        {isFetchingNextPage ? 'Loading...' : 'Load More'}
      </button>
    </div>
  )
}
```

### Pattern: Dependent Queries

```typescript
import { useContestByIdAxios } from '@/hooks/useContests'
import { useQuery } from '@tanstack/react-query'

function ContestDetails({ contestId }: { contestId: string }) {
  // First query
  const { data: contest } = useContestByIdAxios(contestId)

  // Second query depends on first
  const { data: userDetails } = useQuery({
    queryKey: ['user', contest?.userId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/users/${contest?.userId}`)
      return data
    },
    enabled: !!contest?.userId, // Only run when userId is available
  })

  return <div>{/* ... */}</div>
}
```

### Pattern: Parallel Queries

```typescript
import { useContestsAxios } from '@/hooks/useContests'
import { useUsersAxios } from '@/hooks/useUsers'

function Dashboard() {
  // Both queries run in parallel
  const contests = useContestsAxios()
  const users = useUsersAxios()

  const isLoading = contests.isLoading || users.isLoading

  if (isLoading) return <div>Loading...</div>

  return (
    <div>
      <div>Contests: {contests.data?.length}</div>
      <div>Users: {users.data?.length}</div>
    </div>
  )
}
```

## 🔨 Creating New Features

### Step 1: Update Prisma Schema

```prisma
// prisma/schema.prisma
model MyNewModel {
  id        String   @id @default(cuid())
  name      String
  createdAt DateTime @default(now())
}
```

```bash
npx prisma migrate dev --name add_my_new_model
```

### Step 2: Create API Route (Optional)

```typescript
// src/app/api/mymodel/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const data = await prisma.myNewModel.findMany()
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const data = await prisma.myNewModel.create({ data: body })
  return NextResponse.json(data, { status: 201 })
}
```

### Step 3: Create Server Actions (Optional)

```typescript
// src/app/actions/mymodel.ts
'use server'

import prisma from '@/lib/prisma'

export async function getMyModels() {
  try {
    const data = await prisma.myNewModel.findMany()
    return { success: true, data }
  } catch (error) {
    return { success: false, error: 'Failed to fetch' }
  }
}
```

### Step 4: Create Hooks

```typescript
// src/hooks/useMyModel.ts
'use client'

import { useQuery } from '@tanstack/react-query'
import apiClient from '@/lib/axios'

export function useMyModels() {
  return useQuery({
    queryKey: ['mymodels'],
    queryFn: async () => {
      const { data } = await apiClient.get('/mymodel')
      return data
    },
  })
}
```

### Step 5: Use in Component

```typescript
'use client'

import { useMyModels } from '@/hooks/useMyModel'

export default function MyComponent() {
  const { data } = useMyModels()
  return <div>{/* Use data */}</div>
}
```

## 🐛 Common Issues

### Issue: "PrismaClient is not configured"
**Solution:** Run `npx prisma generate`

### Issue: "Table does not exist"
**Solution:** Run `npx prisma migrate dev`

### Issue: "Query returns stale data"
**Solution:** Call `queryClient.invalidateQueries()` after mutations

### Issue: "Cannot use hooks in server component"
**Solution:** Add `'use client'` at the top of the file

## 📊 Useful Commands

```bash
# Prisma
npx prisma generate           # Generate Prisma Client
npx prisma migrate dev        # Create and apply migration
npx prisma migrate reset      # Reset database
npx prisma studio             # Open database GUI
npx prisma db push            # Push schema without migration (dev only)

# Development
npm run dev                   # Start dev server
npm run build                 # Build for production
npm run start                 # Start production server
npm run lint                  # Run linter
```

## 🎓 Learn More

- Check `SETUP_GUIDE.md` for detailed explanations
- Look at `src/components/examples/` for working examples
- Explore `src/hooks/useContests.ts` for hook patterns

