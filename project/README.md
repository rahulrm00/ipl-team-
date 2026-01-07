# IPL Mock Auction - Team Comparison Tool

A comprehensive web application for conducting IPL mock auctions with friends and comparing team strengths using real player statistics.

## Features

- **Room-based System**: Create or join rooms using unique 6-character codes
- **Team Building**: Build teams of 11 players with role-based composition rules
- **Player Statistics**: Real IPL player stats including batting average, strike rate, bowling average, and economy
- **Smart Analysis**: Automated team comparison using Impact Score formula
- **Real-time Updates**: Live synchronization of team changes across all participants
- **Beautiful UI**: Modern, responsive design with gradient themes and smooth animations

## Tech Stack

- **Frontend**: Next.js 13 (App Router), React, TypeScript
- **UI Components**: shadcn/ui, Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Real-time**: Supabase Realtime
- **Icons**: Lucide React

## Team Composition Rules

Each team must have exactly 11 players with the following composition:
- **Batters**: 5-7 players
- **All-rounders**: 2-3 players
- **Bowlers**: 4-5 players
- **Overseas Players**: Maximum 4 players

## Impact Score Formula

The application uses a sophisticated formula to calculate each player's impact:

```
Impact Score = (Bat Avg × 0.3) + (SR × 0.2) + ((50 - Bowl Avg) × 0.3) + ((10 - Econ) × 0.2)
```

**Team Strength** = Sum of all players' Impact Scores

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. Database Setup

The database schema is already created via migration. The application uses three main tables:

- `rooms`: Stores auction room information
- `teams`: Stores team details for each room
- `players`: Stores individual player selections for each team

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production

```bash
npm run build
npm start
```

## How to Use

### Step 1: Create or Join a Room

**Create Room:**
1. Click on "Create Room" tab
2. Enter your name and team name
3. Click "Create Room"
4. Share the 6-character room code with friends

**Join Room:**
1. Click on "Join Room" tab
2. Enter the room code shared by your friend
3. Enter your name and team name
4. Click "Join Room"

### Step 2: Build Your Team

1. Click "Add Player" on your team card
2. Search for IPL players by name
3. Select the player's role (Batter, All-rounder, or Bowler)
4. Check "Overseas Player" if applicable
5. Click "Add Player"
6. Repeat until you have 11 players that meet the composition rules

### Step 3: Compare Teams

1. Once all teams have completed their squads
2. The room creator clicks "Start Comparison"
3. View the comprehensive analysis dashboard showing:
   - Team rankings
   - Individual player contributions
   - Team composition breakdowns
   - Strength scores and percentages

## Player Database

The application includes a comprehensive database of IPL players with real statistics:

- **Indian Stars**: Virat Kohli, Rohit Sharma, Jasprit Bumrah, and more
- **Overseas Legends**: David Warner, Jos Buttler, Rashid Khan, and more
- **All-rounders**: Hardik Pandya, Ravindra Jadeja, Andre Russell, and more
- **Bowlers**: Mohammed Siraj, Kagiso Rabada, Yuzvendra Chahal, and more

## API Routes (Future Enhancement)

The application is designed to integrate with official IPL APIs for real-time player statistics. The current implementation uses a curated database of player stats.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

## Support

For issues and feature requests, please create an issue in the repository.

---

Built with ❤️ for cricket fans and IPL enthusiasts