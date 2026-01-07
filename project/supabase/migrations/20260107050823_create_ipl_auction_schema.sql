/*
  # IPL Mock Auction Database Schema

  ## Tables Created
  
  1. **rooms**
     - `id` (uuid, primary key) - Unique room identifier
     - `room_code` (text, unique) - 6-character room code for joining
     - `creator_name` (text) - Name of room creator
     - `status` (text) - Room status: 'waiting', 'in_progress', 'completed'
     - `created_at` (timestamptz) - Room creation timestamp
     - `updated_at` (timestamptz) - Last update timestamp

  2. **teams**
     - `id` (uuid, primary key) - Unique team identifier
     - `room_id` (uuid, foreign key) - Reference to rooms table
     - `team_name` (text) - Name of the team
     - `player_name` (text) - Name of the player/owner
     - `total_strength` (numeric) - Calculated team strength
     - `rank` (integer) - Team rank after analysis
     - `created_at` (timestamptz) - Team creation timestamp

  3. **players**
     - `id` (uuid, primary key) - Unique player identifier
     - `team_id` (uuid, foreign key) - Reference to teams table
     - `player_name` (text) - IPL player name
     - `role` (text) - Player role: 'batter', 'bowler', 'all_rounder'
     - `is_overseas` (boolean) - Whether player is overseas
     - `batting_avg` (numeric) - Batting average
     - `strike_rate` (numeric) - Batting strike rate
     - `bowling_avg` (numeric) - Bowling average
     - `economy` (numeric) - Bowling economy rate
     - `impact_score` (numeric) - Calculated impact score
     - `created_at` (timestamptz) - Player addition timestamp

  ## Security
  - Enable RLS on all tables
  - Public access for read operations (game functionality)
  - Authenticated and public users can create/update (for game play)
*/

-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code text UNIQUE NOT NULL,
  creator_name text NOT NULL,
  status text DEFAULT 'waiting' CHECK (status IN ('waiting', 'in_progress', 'completed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create teams table
CREATE TABLE IF NOT EXISTS teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid REFERENCES rooms(id) ON DELETE CASCADE NOT NULL,
  team_name text NOT NULL,
  player_name text NOT NULL,
  total_strength numeric DEFAULT 0,
  rank integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create players table
CREATE TABLE IF NOT EXISTS players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid REFERENCES teams(id) ON DELETE CASCADE NOT NULL,
  player_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('batter', 'bowler', 'all_rounder')),
  is_overseas boolean DEFAULT false,
  batting_avg numeric DEFAULT 0,
  strike_rate numeric DEFAULT 0,
  bowling_avg numeric DEFAULT 0,
  economy numeric DEFAULT 0,
  impact_score numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;

-- Policies for rooms (public access for game functionality)
CREATE POLICY "Anyone can view rooms"
  ON rooms FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can create rooms"
  ON rooms FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update rooms"
  ON rooms FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

-- Policies for teams
CREATE POLICY "Anyone can view teams"
  ON teams FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can create teams"
  ON teams FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update teams"
  ON teams FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete teams"
  ON teams FOR DELETE
  TO public
  USING (true);

-- Policies for players
CREATE POLICY "Anyone can view players"
  ON players FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can create players"
  ON players FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update players"
  ON players FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete players"
  ON players FOR DELETE
  TO public
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_rooms_room_code ON rooms(room_code);
CREATE INDEX IF NOT EXISTS idx_teams_room_id ON teams(room_id);
CREATE INDEX IF NOT EXISTS idx_players_team_id ON players(team_id);