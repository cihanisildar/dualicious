# Chompetition Database Schema Documentation

## Overview

This is your complete database schema for the **Chompetition** food challenge platform. The schema is designed to match your TypeScript types and support all features in your application.

## Database Models

### 🧑 User Model

Represents users who create challenges, write reviews, and attempt challenges.

```prisma
model User {
  id                String      @id @default(cuid())
  email             String      @unique
  name              String
  password          String      // Hash this in production!
  avatar            String?
  bio               String?
  role              UserRole    @default(USER)
  
  // Relationships
  challengesCreated Challenge[] @relation("ChallengeCreator")
  reviews           Review[]
  attempts          Attempt[]
  
  createdAt         DateTime    @default(now())
  updatedAt         DateTime    @updatedAt
}

enum UserRole {
  USER
  ADMIN
  MODERATOR
}
```

**Fields:**
- `id` - Unique identifier
- `email` - User's email (unique)
- `name` - User's display name
- `password` - Hashed password
- `avatar` - Profile picture URL
- `bio` - User bio
- `role` - User role (USER, ADMIN, MODERATOR)

**Relationships:**
- `challengesCreated` - Challenges created by this user
- `reviews` - Reviews written by this user
- `attempts` - Challenge attempts by this user

---

### 🍔 Challenge Model

Main model representing food challenges (like the 72oz steak, spicy chip challenge, etc.)

```prisma
model Challenge {
  id              String           @id @default(cuid())
  title           String
  restaurant      String
  description     String           @db.Text
  
  // Location
  city            String
  country         String
  latitude        Float
  longitude       Float
  
  // Challenge Details
  difficulty      Difficulty       // Beginner, Intermediate, etc.
  category        Category         // Quantity, Spicy, Speed, etc.
  timeLimit       String?          // "60 minutes", "No limit", etc.
  prize           String           // "Free meal", "$100", etc.
  
  // Stats
  successRate     Int              @default(0)
  totalAttempts   Int              @default(0)
  averageRating   Float            @default(0)
  
  // Media
  image           String
  tags            String[]
  
  // Status
  verified        Boolean          @default(false)
  featured        Boolean          @default(false)
  featuredUntil   DateTime?
  active          Boolean          @default(true)
  
  // Relationships
  creatorId       String
  creator         User             @relation("ChallengeCreator")
  rules           ChallengeRule[]
  requirements    ChallengeRequirement?
  nutrition       NutritionInfo?
  contact         ContactInfo?
  reviews         Review[]
  attempts        Attempt[]
  
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
}

enum Difficulty {
  Beginner      // 🌱 Perfect for first-timers
  Intermediate  // 🚀 Some experience recommended
  Advanced      // 🔥 For experienced eaters
  Expert        // 💀 Serious challengers only
  Legendary     // 👑 Nearly impossible
}

enum Category {
  Quantity      // 📏 Large portion challenges
  Spicy         // 🌶️ Heat tolerance tests
  Speed         // ⚡ Fast eating competitions
  Unique        // 🦄 Unusual combinations
  Team          // 👥 Group challenges
  Sweet         // 🍰 Dessert challenges
}
```

**Key Fields:**
- `difficulty` & `category` - Enum types matching your TypeScript definitions
- `successRate` - Automatically calculated from attempts
- `totalAttempts` - Automatically updated when users attempt
- `averageRating` - Automatically calculated from reviews
- `verified` - Admin-approved challenges
- `featured` - Show on homepage

---

### 📜 ChallengeRule Model

Stores the official rules for each challenge (one-to-many).

```prisma
model ChallengeRule {
  id          String    @id @default(cuid())
  rule        String    @db.Text
  order       Int       @default(0)
  
  challengeId String
  challenge   Challenge @relation(...)
}
```

**Example:**
```
1. Must finish entire meal within 60 minutes
2. Cannot leave the table
3. No sharing allowed
4. Food must stay down for 30 minutes after completion
```

---

### ✅ ChallengeRequirement Model

Challenge requirements (one-to-one relationship).

```prisma
model ChallengeRequirement {
  id                   String    @id @default(cuid())
  minAge               Int?      // e.g., 18, 21
  waiver               Boolean   @default(false)
  reservationRequired  Boolean   @default(false)
  teamSizeMin          Int?      // For team challenges
  teamSizeMax          Int?
  
  challengeId          String    @unique
  challenge            Challenge @relation(...)
}
```

---

### 🥗 NutritionInfo Model

Nutritional information for each challenge (one-to-one).

```prisma
model NutritionInfo {
  id                 String    @id @default(cuid())
  estimatedCalories  Int       // e.g., 4500
  weight             String    // e.g., "4.5 lbs"
  allergens          String[]  // ["dairy", "gluten", "nuts"]
  
  challengeId        String    @unique
  challenge          Challenge @relation(...)
}
```

---

### 📞 ContactInfo Model

Restaurant contact information (one-to-one).

```prisma
model ContactInfo {
  id           String    @id @default(cuid())
  phone        String?
  website      String?
  instagram    String?   // @username
  tiktok       String?   // @username
  youtube      String?   // channel URL
  
  challengeId  String    @unique
  challenge    Challenge @relation(...)
}
```

---

### ⭐ Review Model

User reviews and feedback for challenges.

```prisma
model Review {
  id             String    @id @default(cuid())
  rating         Int       // 1-5 stars
  comment        String    @db.Text
  completed      Boolean   @default(false)
  completionTime String?   // e.g., "45 minutes"
  difficulty     Int       // Personal difficulty 1-10
  tips           String?   @db.Text
  photos         String[]  // Photo URLs
  helpfulVotes   Int       @default(0)
  
  userId         String
  user           User      @relation(...)
  challengeId    String
  challenge      Challenge @relation(...)
  
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
}
```

**Features:**
- Users can review even if they didn't complete it
- `completed` - Did they finish the challenge?
- `difficulty` - Personal difficulty rating
- `tips` - Advice for others
- `helpfulVotes` - Community voting

---

### 🎯 Attempt Model

Tracks every challenge attempt (success or failure).

```prisma
model Attempt {
  id             String    @id @default(cuid())
  success        Boolean   // Did they complete it?
  completionTime String?   // How long it took
  notes          String?   @db.Text
  videoUrl       String?   // YouTube/TikTok link
  photoUrls      String[]  // Proof photos
  
  userId         String
  user           User      @relation(...)
  challengeId    String
  challenge      Challenge @relation(...)
  
  attemptedAt    DateTime  @default(now())
  createdAt      DateTime  @default(now())
}
```

**Purpose:**
- Track success rate
- Track total attempts
- Provide proof of attempts
- Build user statistics

---

## Database Relationships

### User → Challenge
```
User (1) ─────< (Many) Challenge
   (creator)      (challenges created)
```

### User → Review
```
User (1) ─────< (Many) Review
             (reviews written)
```

### User → Attempt
```
User (1) ─────< (Many) Attempt
             (challenge attempts)
```

### Challenge → Rules
```
Challenge (1) ─────< (Many) ChallengeRule
                   (official rules)
```

### Challenge → Requirements (One-to-One)
```
Challenge (1) ───── (1) ChallengeRequirement
```

### Challenge → Nutrition (One-to-One)
```
Challenge (1) ───── (1) NutritionInfo
```

### Challenge → Contact (One-to-One)
```
Challenge (1) ───── (1) ContactInfo
```

### Challenge → Reviews
```
Challenge (1) ─────< (Many) Review
                   (user reviews)
```

### Challenge → Attempts
```
Challenge (1) ─────< (Many) Attempt
                   (attempt records)
```

---

## Indexes

For optimal query performance, these indexes are created:

### User Model
- `email` - Fast user lookup

### Challenge Model
- `creatorId` - Find challenges by creator
- `difficulty` - Filter by difficulty
- `category` - Filter by category
- `city` - Location-based search
- `country` - Country filtering
- `verified` - Show only verified
- `featured` - Featured challenges
- `createdAt` - Latest challenges

### Review Model
- `userId` - User's reviews
- `challengeId` - Challenge reviews
- `rating` - Sort by rating
- `createdAt` - Latest reviews

### Attempt Model
- `userId` - User's attempts
- `challengeId` - Challenge attempts
- `success` - Success rate calculation
- `attemptedAt` - Recent attempts

---

## Automatic Calculations

### Success Rate
When a new `Attempt` is created, the `Challenge.successRate` is recalculated:
```typescript
successRate = (successfulAttempts / totalAttempts) * 100
```

### Average Rating
When a new `Review` is created, the `Challenge.averageRating` is recalculated:
```typescript
averageRating = sum(all ratings) / count(reviews)
```

### Total Attempts
When a new `Attempt` is created, `Challenge.totalAttempts` is incremented.

---

## Migration Steps

### 1. Generate Prisma Client
```bash
npm run db:generate
```

### 2. Create Migration
```bash
npm run db:migrate
```
Give it a meaningful name like: `init_chompetition_schema`

### 3. Verify in Prisma Studio
```bash
npm run db:studio
```

---

## Sample Query Examples

### Get All Challenges with Full Data
```typescript
const challenges = await prisma.challenge.findMany({
  where: { active: true },
  include: {
    creator: true,
    rules: { orderBy: { order: 'asc' } },
    requirements: true,
    nutrition: true,
    contact: true,
    _count: {
      select: {
        reviews: true,
        attempts: true,
      },
    },
  },
})
```

### Get Challenge by ID with Reviews
```typescript
const challenge = await prisma.challenge.findUnique({
  where: { id: challengeId },
  include: {
    creator: true,
    rules: true,
    requirements: true,
    nutrition: true,
    contact: true,
    reviews: {
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    },
  },
})
```

### Filter Challenges
```typescript
const challenges = await prisma.challenge.findMany({
  where: {
    category: 'Spicy',
    difficulty: 'Expert',
    country: 'USA',
    verified: true,
  },
})
```

### Get User's Attempts
```typescript
const userAttempts = await prisma.attempt.findMany({
  where: { userId: userId },
  include: {
    challenge: {
      select: {
        id: true,
        title: true,
        image: true,
        difficulty: true,
      },
    },
  },
  orderBy: { attemptedAt: 'desc' },
})
```

---

## Next Steps

1. **Run Migration**: `npm run db:migrate`
2. **Update Server Actions**: Already done! ✅
3. **Update TypeScript Types**: Match Prisma types
4. **Test Queries**: Use Prisma Studio
5. **Seed Database**: Create sample data

---

## Important Notes

⚠️ **Security Reminders:**
- Hash passwords with bcrypt before storing
- Validate all user inputs
- Add authentication middleware
- Implement authorization checks

📊 **Performance Tips:**
- Use indexes for frequent queries
- Paginate large result sets
- Use `select` to fetch only needed fields
- Consider caching for popular challenges

🔄 **Maintenance:**
- Regularly backup your database
- Monitor query performance
- Keep Prisma updated
- Test migrations in development first

