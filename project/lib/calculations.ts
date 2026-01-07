import { Player, PlayerStats } from './types';

export function calculateImpactScore(player: PlayerStats): number {
  const batAvg = player.batting_avg || 0;
  const sr = player.strike_rate || 0;
  const bowlAvg = player.bowling_avg || 50;
  const econ = player.economy || 10;

  const batAvgComponent = batAvg * 0.3;
  const srComponent = sr * 0.2;
  const bowlAvgComponent = Math.max(0, (50 - bowlAvg)) * 0.3;
  const econComponent = Math.max(0, (10 - econ)) * 0.2;

  return Number((batAvgComponent + srComponent + bowlAvgComponent + econComponent).toFixed(2));
}

export function calculateTeamStrength(players: Player[]): number {
  return Number(players.reduce((sum, player) => sum + player.impact_score, 0).toFixed(2));
}

export function validateTeamComposition(players: Player[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (players.length !== 11) {
    errors.push(`Team must have exactly 11 players (currently ${players.length})`);
  }

  const batters = players.filter(p => p.role === 'batter').length;
  const allRounders = players.filter(p => p.role === 'all_rounder').length;
  const bowlers = players.filter(p => p.role === 'bowler').length;
  const overseas = players.filter(p => p.is_overseas).length;

  if (batters < 5 || batters > 7) {
    errors.push(`Team must have 5-7 batters (currently ${batters})`);
  }

  if (allRounders < 2 || allRounders > 3) {
    errors.push(`Team must have 2-3 all-rounders (currently ${allRounders})`);
  }

  if (bowlers < 4 || bowlers > 5) {
    errors.push(`Team must have 4-5 bowlers (currently ${bowlers})`);
  }

  if (overseas > 4) {
    errors.push(`Team can have maximum 4 overseas players (currently ${overseas})`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}