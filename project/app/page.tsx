'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { generateRoomCode } from '@/lib/calculations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Users, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [createForm, setCreateForm] = useState({
    creatorName: '',
    teamName: ''
  });

  const [joinForm, setJoinForm] = useState({
    roomCode: '',
    playerName: '',
    teamName: ''
  });

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const roomCode = generateRoomCode();

      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .insert({
          room_code: roomCode,
          creator_name: createForm.creatorName,
          status: 'waiting'
        })
        .select()
        .single();

      if (roomError) throw roomError;

      const { error: teamError } = await supabase
        .from('teams')
        .insert({
          room_id: room.id,
          team_name: createForm.teamName,
          player_name: createForm.creatorName
        });

      if (teamError) throw teamError;

      toast.success(`Room created! Code: ${roomCode}`);
      router.push(`/room/${roomCode}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('room_code', joinForm.roomCode.toUpperCase())
        .maybeSingle();

      if (roomError) throw roomError;
      if (!room) {
        toast.error('Room not found');
        setLoading(false);
        return;
      }

      if (room.status === 'completed') {
        toast.error('This room has already completed');
        setLoading(false);
        return;
      }

      const { error: teamError } = await supabase
        .from('teams')
        .insert({
          room_id: room.id,
          team_name: joinForm.teamName,
          player_name: joinForm.playerName
        });

      if (teamError) throw teamError;

      toast.success('Joined room successfully!');
      router.push(`/room/${joinForm.roomCode.toUpperCase()}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to join room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className="w-12 h-12 text-orange-500" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
              IPL Mock Auction
            </h1>
          </div>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Create your dream IPL team, analyze player statistics, and compete with friends to build the strongest squad
          </p>

          <div className="flex items-center justify-center gap-8 mt-8">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              <span className="text-sm text-slate-600">10 Teams</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-orange-500" />
              <span className="text-sm text-slate-600">11 Players Each</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <span className="text-sm text-slate-600">Real IPL Stats</span>
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto">
          <Tabs defaultValue="create" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="create">Create Room</TabsTrigger>
              <TabsTrigger value="join">Join Room</TabsTrigger>
            </TabsList>

            <TabsContent value="create">
              <Card>
                <CardHeader>
                  <CardTitle>Create a New Room</CardTitle>
                  <CardDescription>
                    Start a new auction room and invite your friends to join
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateRoom} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="creatorName">Your Name</Label>
                      <Input
                        id="creatorName"
                        placeholder="Enter your name"
                        value={createForm.creatorName}
                        onChange={(e) =>
                          setCreateForm({ ...createForm, creatorName: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="createTeamName">Team Name</Label>
                      <Input
                        id="createTeamName"
                        placeholder="e.g., Mumbai Warriors"
                        value={createForm.teamName}
                        onChange={(e) =>
                          setCreateForm({ ...createForm, teamName: e.target.value })
                        }
                        required
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? 'Creating...' : 'Create Room'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="join">
              <Card>
                <CardHeader>
                  <CardTitle>Join Existing Room</CardTitle>
                  <CardDescription>
                    Enter the room code shared by your friend
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleJoinRoom} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="roomCode">Room Code</Label>
                      <Input
                        id="roomCode"
                        placeholder="Enter 6-digit code"
                        value={joinForm.roomCode}
                        onChange={(e) =>
                          setJoinForm({ ...joinForm, roomCode: e.target.value.toUpperCase() })
                        }
                        maxLength={6}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="playerName">Your Name</Label>
                      <Input
                        id="playerName"
                        placeholder="Enter your name"
                        value={joinForm.playerName}
                        onChange={(e) =>
                          setJoinForm({ ...joinForm, playerName: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="joinTeamName">Team Name</Label>
                      <Input
                        id="joinTeamName"
                        placeholder="e.g., Chennai Super Squad"
                        value={joinForm.teamName}
                        onChange={(e) =>
                          setJoinForm({ ...joinForm, teamName: e.target.value })
                        }
                        required
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? 'Joining...' : 'Join Room'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8 text-slate-800">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-lg">Create or Join</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm">
                  Create a room and share the code, or join an existing room with a code
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-2">
                  <Trophy className="w-6 h-6 text-orange-600" />
                </div>
                <CardTitle className="text-lg">Build Your Team</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm">
                  Select 11 players: 5-7 batters, 2-3 all-rounders, 4-5 bowlers (max 4 overseas)
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-lg">Compare & Win</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm">
                  Analyze teams based on real IPL stats and see who built the best squad
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
