import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Plus, User, LogOut, Bell, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { IssueMap } from '@/components/IssueMap';
import { IssueCard } from '@/components/IssueCard';

interface Issue {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'acknowledged' | 'assigned' | 'in_progress' | 'resolved' | 'rejected';
  location_lat: number;
  location_long: number;
  address_text: string;
  created_at: string;
  user_id: string;
  category_id: number;
  photo_url: string[];
  votes_count?: number;
  user_vote?: 'upvote' | 'downvote' | null;
}

const Dashboard = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<any>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Auth listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        if (!session) navigate('/auth');
      }
    );

    // Check existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) navigate('/auth');
      else {
        loadUserData();
        loadIssues();
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const loadUserData = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*, rewards(*)')
        .eq('id', (await supabase.auth.getUser()).data.user?.id)
        .single();
      if (error) throw error;
      setUser(data);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadIssues = async () => {
    setLoading(true);
    try {
      const { data: issuesData, error } = await supabase
        .from('issues')
        .select(`
          *,
          categories(name, icon_url),
          users(name),
          departments(name)
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      const issuesWithVotes = await Promise.all(
        (issuesData || []).map(async (issue) => {
          const { data: votes } = await supabase
            .from('votes')
            .select('vote_type')
            .eq('issue_id', issue.id);

          const upvotes = votes?.filter(v => v.vote_type === 'upvote').length || 0;
          const downvotes = votes?.filter(v => v.vote_type === 'downvote').length || 0;

          let userVote = null;
          if (session?.user) {
            const { data: userVoteData } = await supabase
              .from('votes')
              .select('vote_type')
              .eq('issue_id', issue.id)
              .eq('user_id', session.user.id)
              .maybeSingle();
            userVote = userVoteData?.vote_type || null;
          }

          return { ...issue, votes_count: upvotes - downvotes, user_vote: userVote };
        })
      );

      setIssues(issuesWithVotes);
    } catch (error) {
      console.error('Error loading issues:', error);
      toast({ title: "Error", description: "Failed to load issues.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) toast({ title: "Error", description: "Failed to sign out.", variant: "destructive" });
  };

  if (loading && !issues.length) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading your community dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white shadow-sm sticky top-0 z-50">
        <div className="flex items-center justify-between container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-primary">
            Lok<span className="text-accent">Mitr</span>
          </h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => navigate('/profile')}>
              <User className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon">
              <Bell className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6 space-y-6">
        {/* Map Section */}
        <Card className="overflow-hidden w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Community Issues Map
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-96 w-full">
              <IssueMap issues={issues} />
            </div>
          </CardContent>
        </Card>

        {/* Issues List */}
        <div className="space-y-4 w-full">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Issues</h2>
            <Badge variant="outline">
              {issues.length} {issues.length === 1 ? 'issue' : 'issues'}
            </Badge>
          </div>

          {issues.length === 0 ? (
            <Card className="w-full">
              <CardContent className="py-12 text-center">
                <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Issues Found</h3>
                <p className="text-muted-foreground mb-4">
                  No issues reported in your area yet.
                </p>
                <Button onClick={() => navigate('/report')}>
                  Report First Issue
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {issues.map((issue) => (
                <IssueCard key={issue.id} issue={issue} onVote={loadIssues} />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Fixed Quick Action Button */}
      <Button
        size="icon"
        className="fixed bottom-6 right-6 bg-primary text-white rounded-full shadow-lg hover:scale-105 transition-transform"
        onClick={() => navigate('/report')}
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
};

export default Dashboard;
