'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Room, Team, Player, AnalysisResult } from '@/lib/types';
import { calculateTeamStrength } from '@/lib/calculations';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award, TrendingUp, Users, Home, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const roomCode = params.roomCode as string;

  const [room, setRoom] = useState<Room | null>(null);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [maxStrength, setMaxStrength] = useState(0);

  useEffect(() => {
    loadResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode]);

  const loadResults = async () => {
    try {
      const { data: roomData, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('room_code', roomCode)
        .maybeSingle();

      if (roomError) throw roomError;
      if (!roomData) {
        router.push('/');
        return;
      }

      setRoom(roomData);

      const { data: teamsData, error: teamsError } = await supabase
        .from('teams')
        .select('*')
        .eq('room_id', roomData.id);

      if (teamsError) throw teamsError;

      const analysisResults: AnalysisResult[] = [];

      for (const team of teamsData || []) {
        const { data: playersData } = await supabase
          .from('players')
          .select('*')
          .eq('team_id', team.id);

        const players = playersData || [];
        const totalStrength = calculateTeamStrength(players);

        const playerContributions = players.map(p => ({
          player_name: p.player_name,
          role: p.role,
          impact_score: p.impact_score
        }));

        analysisResults.push({
          team: { ...team, players },
          total_strength: totalStrength,
          rank: 0,
          player_contributions: playerContributions
        });
      }

      analysisResults.sort((a, b) => b.total_strength - a.total_strength);
      analysisResults.forEach((result, index) => {
        result.rank = index + 1;
      });

      for (const result of analysisResults) {
        await supabase
          .from('teams')
          .update({
            total_strength: result.total_strength,
            rank: result.rank
          })
          .eq('id', result.team.id);
      }

      const maxStr = Math.max(...analysisResults.map(r => r.total_strength));
      setMaxStrength(maxStr);
      setResults(analysisResults);
    } catch (error: any) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-8 h-8 text-yellow-500" />;
      case 2:
        return <Medal className="w-8 h-8 text-slate-400" />;
      case 3:
        return <Award className="w-8 h-8 text-amber-600" />;
      default:
        return <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-sm font-bold text-slate-600">{rank}</div>;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'from-yellow-400 to-yellow-600';
      case 2:
        return 'from-slate-300 to-slate-500';
      case 3:
        return 'from-amber-500 to-amber-700';
      default:
        return 'from-slate-400 to-slate-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Analyzing teams...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <Trophy className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-slate-800 mb-2">
            Team Comparison Results
          </h1>
          <p className="text-lg text-slate-600">
            Room Code: <span className="font-bold text-blue-600">{roomCode}</span>
          </p>
        </div>

        {results.length > 0 && (
          <Card className="mb-8 bg-gradient-to-r from-blue-600 to-blue-700 text-white border-0">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Trophy className="w-6 h-6" />
                Winner: {results[0].team.team_name}
              </CardTitle>
              <CardDescription className="text-blue-100">
                Managed by {results[0].team.player_name} • Total Strength: {results[0].total_strength.toFixed(2)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                  <div className="text-sm text-blue-100 mb-1">Total Players</div>
                  <div className="text-2xl font-bold">{results[0].team.players.length}</div>
                </div>
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                  <div className="text-sm text-blue-100 mb-1">Top Contributor</div>
                  <div className="text-lg font-semibold truncate">
                    {results[0].player_contributions.sort((a, b) => b.impact_score - a.impact_score)[0]?.player_name}
                  </div>
                </div>
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                  <div className="text-sm text-blue-100 mb-1">Average Impact</div>
                  <div className="text-2xl font-bold">
                    {(results[0].total_strength / results[0].team.players.length).toFixed(2)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 mb-8">
          {results.map((result) => {
            const strengthPercentage = (result.total_strength / maxStrength) * 100;
            const batters = result.team.players.filter(p => p.role === 'batter');
            const allRounders = result.team.players.filter(p => p.role === 'all_rounder');
            const bowlers = result.team.players.filter(p => p.role === 'bowler');
            const overseas = result.team.players.filter(p => p.is_overseas);

            return (
              <Card key={result.team.id} className="overflow-hidden">
                <CardHeader className={`bg-gradient-to-r ${getRankColor(result.rank)} text-white`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {getRankIcon(result.rank)}
                      <div>
                        <CardTitle className="text-2xl">{result.team.team_name}</CardTitle>
                        <CardDescription className="text-white/80">
                          Manager: {result.team.player_name}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold">{result.total_strength.toFixed(2)}</div>
                      <div className="text-sm text-white/80">Team Strength</div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Strength Score</span>
                      <span>{strengthPercentage.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-white h-full rounded-full transition-all duration-500"
                        style={{ width: `${strengthPercentage}%` }}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Team Composition
                      </h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
                          <span className="text-sm">Batters</span>
                          <Badge className="bg-blue-600">{batters.length}</Badge>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-orange-50 rounded">
                          <span className="text-sm">All-rounders</span>
                          <Badge className="bg-orange-600">{allRounders.length}</Badge>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                          <span className="text-sm">Bowlers</span>
                          <Badge className="bg-green-600">{bowlers.length}</Badge>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-slate-100 rounded">
                          <span className="text-sm">Overseas Players</span>
                          <Badge className="bg-slate-600">{overseas.length}</Badge>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4" />
                        Top Contributors
                      </h3>
                      <div className="space-y-2">
                        {result.player_contributions
                          .sort((a, b) => b.impact_score - a.impact_score)
                          .slice(0, 5)
                          .map((player, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                              <div className="flex-1">
                                <div className="text-sm font-medium truncate">{player.player_name}</div>
                                <div className="text-xs text-slate-500 capitalize">{player.role.replace('_', ' ')}</div>
                              </div>
                              <div className="text-sm font-bold text-blue-600">
                                {player.impact_score.toFixed(2)}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-4 p-4 bg-slate-50 rounded-lg">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-slate-700">
                        {(result.total_strength / result.team.players.length).toFixed(2)}
                      </div>
                      <div className="text-xs text-slate-500">Avg Impact</div>
                    </div>
                    <div className="text-center border-x">
                      <div className="text-2xl font-bold text-slate-700">
                        {Math.max(...result.player_contributions.map(p => p.impact_score)).toFixed(2)}
                      </div>
                      <div className="text-xs text-slate-500">Best Player</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-slate-700">
                        {result.team.players.length}
                      </div>
                      <div className="text-xs text-slate-500">Total Players</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center space-y-4">
          <div className="bg-white rounded-lg p-6 inline-block">
            <h3 className="font-semibold text-slate-700 mb-2">Impact Score Formula</h3>
            <p className="text-sm text-slate-600">
              (Bat Avg × 0.3) + (SR × 0.2) + ((50 - Bowl Avg) × 0.3) + ((10 - Econ) × 0.2)
            </p>
          </div>

          <div>
            <Link href="/">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}