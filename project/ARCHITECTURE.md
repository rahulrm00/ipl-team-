# Project Architecture

## Directory Structure

```
/app
  /page.tsx                    # Home page - Create/Join room
  /layout.tsx                  # Root layout with toast notifications
  /globals.css                 # Global styles
  /room/[roomCode]/page.tsx    # Room page - Team management
  /results/[roomCode]/page.tsx # Results page - Team comparison

/lib
  /supabase.ts                 # Supabase client configuration
  /types.ts                    # TypeScript type definitions
  /calculations.ts             # Impact score and team validation logic
  /playerData.ts               # IPL player statistics database

/components
  /ui/                         # shadcn/ui components

/public                        # Static assets
```

## Core Features

### 1. Room Management
- **Create Room**: Generate unique 6-character room codes
- **Join Room**: Multiple users can join with room code
- **Real-time Sync**: Changes sync across all participants using Supabase Realtime

### 2. Team Building
- **Player Search**: Fuzzy search through 50+ IPL players
- **Role Selection**: Assign roles (Batter, All-rounder, Bowler)
- **Composition Validation**: Enforce team rules in real-time
- **Live Updates**: See team changes as they happen

### 3. Analysis Engine
- **Impact Score Calculation**: Weighted formula considering batting and bowling stats
- **Team Strength**: Sum of all player impact scores
- **Ranking System**: Automatic ranking based on total strength
- **Visual Analytics**: Charts and graphs showing team composition

## Database Schema

### Tables

#### rooms
```sql
- id: uuid (Primary Key)
- room_code: text (Unique 6-char code)
- creator_name: text
- status: 'waiting' | 'in_progress' | 'completed'
- created_at: timestamptz
- updated_at: timestamptz
```

#### teams
```sql
- id: uuid (Primary Key)
- room_id: uuid (Foreign Key -> rooms)
- team_name: text
- player_name: text (Manager name)
- total_strength: numeric
- rank: integer
- created_at: timestamptz
```

#### players
```sql
- id: uuid (Primary Key)
- team_id: uuid (Foreign Key -> teams)
- player_name: text
- role: 'batter' | 'bowler' | 'all_rounder'
- is_overseas: boolean
- batting_avg: numeric
- strike_rate: numeric
- bowling_avg: numeric
- economy: numeric
- impact_score: numeric (Calculated)
- created_at: timestamptz
```

## Key Algorithms

### Impact Score Formula

```typescript
Impact Score =
  (Batting Average × 0.3) +
  (Strike Rate × 0.2) +
  ((50 - Bowling Average) × 0.3) +
  ((10 - Economy Rate) × 0.2)
```

**Rationale:**
- Batting stats (50%): Measures run-scoring ability
- Bowling stats (50%): Measures wicket-taking and economy
- Balanced approach rewards all-rounders

### Team Validation

```typescript
function validateTeamComposition(players: Player[]) {
  // Must have exactly 11 players
  // 5-7 batters
  // 2-3 all-rounders
  // 4-5 bowlers
  // Max 4 overseas players
}
```

## State Management

- **React useState**: Local component state
- **Supabase Realtime**: Cross-client synchronization
- **URL Parameters**: Room code routing

## Real-time Features

Using Supabase Realtime channels:

```typescript
supabase
  .channel('room-changes')
  .on('postgres_changes', { table: 'teams' }, handleUpdate)
  .on('postgres_changes', { table: 'players' }, handleUpdate)
  .subscribe()
```

## Security

### Row Level Security (RLS)

All tables have RLS enabled with public access policies suitable for a game application:

```sql
-- Example policy
CREATE POLICY "Anyone can view teams"
  ON teams FOR SELECT
  TO public
  USING (true);
```

Note: For production, consider adding authentication and more restrictive policies.

## Performance Optimizations

1. **Indexed Queries**: Foreign keys and room codes are indexed
2. **Batch Loading**: Players loaded per team in parallel
3. **Client-side Caching**: React state prevents unnecessary fetches
4. **Optimistic Updates**: UI updates before server confirmation

## Future Enhancements

1. **Official API Integration**: Connect to IPL's official statistics API
2. **Historical Data**: Track auction history and past comparisons
3. **Advanced Analytics**: More detailed player and team metrics
4. **Export Features**: Download team sheets and analysis reports
5. **Mobile App**: Native iOS and Android applications
6. **Live Auction**: Real-time bidding system
7. **Video Integration**: Embed player highlights
8. **Social Features**: Share results on social media

## Technology Choices

### Why Next.js?
- Server-side rendering for SEO
- File-based routing
- Built-in optimization
- Great developer experience

### Why Supabase?
- Real-time capabilities out of the box
- PostgreSQL for complex queries
- Built-in authentication ready
- Generous free tier

### Why shadcn/ui?
- Customizable components
- Accessible by default
- TypeScript support
- No runtime overhead (copy-paste approach)

## Development Workflow

1. Database changes via migrations
2. Type definitions in `/lib/types.ts`
3. Business logic in `/lib/calculations.ts`
4. UI components from shadcn/ui
5. Pages use components + logic
6. Real-time sync handled by Supabase

## Testing Strategy (Recommended)

1. **Unit Tests**: Test calculation functions
2. **Integration Tests**: Test database operations
3. **E2E Tests**: Test complete user flows
4. **Load Tests**: Test real-time with multiple users

## Deployment

### Recommended Platforms

- **Vercel**: Best for Next.js, automatic deployments
- **Netlify**: Good alternative with similar features
- **Railway**: If you need more backend control

### Environment Variables

Required for deployment:
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

## Monitoring

Recommended tools:
- **Supabase Dashboard**: Database and API monitoring
- **Vercel Analytics**: User metrics and performance
- **Sentry**: Error tracking
- **LogRocket**: Session replay for debugging