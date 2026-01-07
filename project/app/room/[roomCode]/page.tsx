'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Room, Team, Player, PlayerRole } from '@/lib/types';
import { searchPlayers, getPlayerByName } from '@/lib/playerData';
import { calculateImpactScore, validateTeamComposition } from '@/lib/calculations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertCircle, Trophy, Users, Plus, Trash2, Play, Copy, Check } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomCode = params.roomCode as string;

  const [room, setRoom] = useState<Room | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Record<string, Player[]>>({});
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<any>(null);
  const [playerRole, setPlayerRole] = useState<PlayerRole>('batter');
  const [isOverseas, setIsOverseas] = useState(false);

  useEffect(() => {
    loadRoomData();
    const channel = supabase
      .channel('room-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'teams' }, loadRoomData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, loadRoomData)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode]);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      const results = searchPlayers(searchQuery);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const loadRoomData = async () => {
    try {
      const { data: roomData, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('room_code', roomCode)
        .maybeSingle();

      if (roomError) throw roomError;
      if (!roomData) {
        toast.error('Room not found');
        router.push('/');
        return;
      }

      setRoom(roomData);

      const { data: teamsData, error: teamsError } = await supabase
        .from('teams')
        .select('*')
        .eq('room_id', roomData.id)
        .order('created_at', { ascending: true });

      if (teamsError) throw teamsError;
      setTeams(teamsData || []);

      const playersData: Record<string, Player[]> = {};
      for (const team of teamsData || []) {
        const { data: teamPlayers } = await supabase
          .from('players')
          .select('*')
          .eq('team_id', team.id)
          .order('created_at', { ascending: true });

        playersData[team.id] = teamPlayers || [];
      }
      setPlayers(playersData);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPlayer = async () => {
    if (!selectedPlayer || !selectedTeam) return;

    try {
      const teamPlayers = players[selectedTeam.id] || [];

      if (teamPlayers.length >= 11) {
        toast.error('Team already has 11 players');
        return;
      }

      const overseas = teamPlayers.filter(p => p.is_overseas).length;
      if (isOverseas && overseas >= 4) {
        toast.error('Maximum 4 overseas players allowed');
        return;
      }
   
      const playerData = getPlayerByName(selectedPlayer.name);
      if (!playerData) {
        toast.error('Player not found');
        return;
      }

      const impactScore = calculateImpactScore({
        ...playerData,
        role: playerRole,
        is_overseas: isOverseas
      });

      const { error } = await supabase
        .from('players')
        .insert({
          team_id: selectedTeam.id,
          player_name: selectedPlayer.name,
          role: playerRole,
          is_overseas: isOverseas,
          batting_avg: playerData.batting_avg,
          strike_rate: playerData.strike_rate,
          bowling_avg: playerData.bowling_avg,
          economy: playerData.economy,
          impact_score: impactScore
        });

      if (error) throw error;

      toast.success(`${selectedPlayer.name} added to ${selectedTeam.team_name}`);
      setShowAddPlayer(false);
      setSearchQuery('');
      setSelectedPlayer(null);
      loadRoomData();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleRemovePlayer = async (playerId: string, teamId: string) => {
    try {
      const { error } = await supabase
        .from('players')
        .delete()
        .eq('id', playerId);

      if (error) throw error;
      toast.success('Player removed');
      loadRoomData();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleStartComparison = async () => {
    if (!room) return;

    try {
      for (const team of teams) {
        const teamPlayers = players[team.id] || [];
        const validation = validateTeamComposition(teamPlayers);

        if (!validation.valid) {
          toast.error(`${team.team_name}: ${validation.errors.join(', ')}`);
          return;
        }
      }

      const { error } = await supabase
        .from('rooms')
        .update({ status: 'completed' })
        .eq('id', room.id);

      if (error) throw error;

      router.push(`/results/${roomCode}`);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    toast.success('Room code copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading room...</p>
        </div>
      </div>
    );
  }

  if (!room) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">
                IPL Mock Auction Room
              </h1>
              <p className="text-slate-600">
                Build your teams and prepare for comparison
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-white px-4 py-2 rounded-lg border-2 border-blue-500">
                <div className="text-xs text-slate-500 mb-1">Room Code</div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-blue-600">{roomCode}</span>
                  <Button size="sm" variant="ghost" onClick={copyRoomCode}>
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              <Button onClick={handleStartComparison} size="lg" className="bg-green-600 hover:bg-green-700">
                <Play className="w-4 h-4 mr-2" />
                Start Comparison
              </Button>
            </div>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Each team needs exactly 11 players: 5-7 batters, 2-3 all-rounders, 4-5 bowlers (max 4 overseas players)
            </AlertDescription>
          </Alert>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {teams.map((team) => {
            const teamPlayers = players[team.id] || [];
            const validation = validateTeamComposition(teamPlayers);
            const batters = teamPlayers.filter(p => p.role === 'batter').length;
            const allRounders = teamPlayers.filter(p => p.role === 'all_rounder').length;
            const bowlers = teamPlayers.filter(p => p.role === 'bowler').length;
            const overseas = teamPlayers.filter(p => p.is_overseas).length;

            return (
              <Card key={team.id} className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">{team.team_name}</CardTitle>
                      <CardDescription className="text-blue-100">
                        Manager: {team.player_name}
                      </CardDescription>
                    </div>
                    <Badge variant={validation.valid ? 'default' : 'destructive'} className="bg-white text-blue-600">
                      {teamPlayers.length}/11 Players
                    </Badge>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Badge variant="secondary" className="bg-blue-500 text-white">
                      {batters} Batters
                    </Badge>
                    <Badge variant="secondary" className="bg-orange-500 text-white">
                      {allRounders} All-rounders
                    </Badge>
                    <Badge variant="secondary" className="bg-green-500 text-white">
                      {bowlers} Bowlers
                    </Badge>
                    <Badge variant="secondary" className="bg-slate-600 text-white">
                      {overseas} Overseas
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-2 mb-4">
                    {teamPlayers.map((player) => (
                      <div
                        key={player.id}
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{player.player_name}</span>
                            {player.is_overseas && (
                              <Badge variant="outline" className="text-xs">Overseas</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-1 text-sm text-slate-600">
                            <span className="capitalize">{player.role.replace('_', ' ')}</span>
                            <span>•</span>
                            <span>Impact: {player.impact_score.toFixed(2)}</span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemovePlayer(player.id, team.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}

                    {teamPlayers.length === 0 && (
                      <div className="text-center py-8 text-slate-400">
                        <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No players added yet</p>
                      </div>
                    )}
                  </div>

                  {!validation.valid && (
                    <Alert variant="destructive" className="mb-4">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="text-xs">
                        {validation.errors[0]}
                      </AlertDescription>
                    </Alert>
                  )}

                  <Dialog open={showAddPlayer && selectedTeam?.id === team.id} onOpenChange={(open) => {
                    setShowAddPlayer(open);
                    if (!open) {
                      setSelectedTeam(null);
                      setSearchQuery('');
                      setSelectedPlayer(null);
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button
                        onClick={() => {
                          setSelectedTeam(team);
                          setShowAddPlayer(true);
                        }}
                        className="w-full"
                        disabled={teamPlayers.length >= 11}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Player
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add Player to {team.team_name}</DialogTitle>
                        <DialogDescription>
                          Search for an IPL player and select their role
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Search Player</Label>
                          <Input
                            placeholder="Type player name..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                          />
                          {searchResults.length > 0 && (
                            <div className="border rounded-lg max-h-48 overflow-y-auto">
                              {searchResults.map((player, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => {
                                    setSelectedPlayer(player);
                                    setPlayerRole(player.role);
                                    setIsOverseas(player.is_overseas);
                                    setSearchResults([]);
                                    setSearchQuery(player.name);
                                  }}
                                  className="w-full text-left px-3 py-2 hover:bg-slate-100 border-b last:border-b-0"
                                >
                                  <div className="font-medium">{player.name}</div>
                                  <div className="text-xs text-slate-500">
                                    {player.role.replace('_', ' ')} • Bat Avg: {player.batting_avg} • SR: {player.strike_rate}
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {selectedPlayer && (
                          <>
                            <div className="space-y-2">
                              <Label>Player Role</Label>
                              <Select value={playerRole} onValueChange={(v) => setPlayerRole(v as PlayerRole)}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="batter">Batter</SelectItem>
                                  <SelectItem value="all_rounder">All Rounder</SelectItem>
                                  <SelectItem value="bowler">Bowler</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id="overseas"
                                checked={isOverseas}
                                onChange={(e) => setIsOverseas(e.target.checked)}
                                className="w-4 h-4"
                              />
                              <Label htmlFor="overseas" className="cursor-pointer">
                                Overseas Player
                              </Label>
                            </div>

                            <Button onClick={handleAddPlayer} className="w-full">
                              Add Player
                            </Button>
                          </>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </main>
  );
}