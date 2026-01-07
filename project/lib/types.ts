export type RoomStatus = 'waiting' | 'in_progress' | 'completed';

export type PlayerRole = 'batter' | 'bowler' | 'all_rounder';

export interface Room {
  id: string;
  room_code: string;
  creator_name: string;
  status: RoomStatus;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  room_id: string;
  team_name: string;
  player_name: string;
  total_strength: number;
  rank: number;
  created_at: string;
}

export interface Player {
  id: string;
  team_id: string;
  player_name: string;
  role: PlayerRole;
  is_overseas: boolean;
  batting_avg: number;
  strike_rate: number;
  bowling_avg: number;
  economy: number;
  impact_score: number;
  created_at: string;
}

export interface PlayerStats {
  name: string;
  role: PlayerRole;
  is_overseas: boolean;
  batting_avg: number;
  strike_rate: number;
  bowling_avg: number;
  economy: number;
  debut_year: number;
  last_year: number;
  matches: number;
  runs?: number;
  wickets?: number;

}

export interface TeamWithPlayers extends Team {
  players: Player[];
}

export interface AnalysisResult {
  team: TeamWithPlayers;
  total_strength: number;
  rank: number;
  player_contributions: {
    player_name: string;
    role: string;
    impact_score: number;
  }[];
}