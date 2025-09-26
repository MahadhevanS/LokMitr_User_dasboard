import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, 
  ThumbsUp, 
  ThumbsDown, 
  MessageCircle, 
  Clock,
  User,
  Camera,
  ExternalLink
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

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
  photo_url: string[];
  votes_count?: number;
  user_vote?: 'upvote' | 'downvote' | null;
  categories?: { name: string; icon_url?: string };
  users?: { name: string };
  departments?: { name: string };
}

interface IssueCardProps {
  issue: Issue;
  onVote?: () => void;
}

export const IssueCard = ({ issue, onVote }: IssueCardProps) => {
  const [isVoting, setIsVoting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleVote = async (voteType: 'upvote' | 'downvote') => {
    setIsVoting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: "Authentication Required", description: "Please log in to vote.", variant: "destructive" });
        return;
      }

      const { data: existingVote } = await supabase
        .from('votes')
        .select('*')
        .eq('issue_id', issue.id)
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingVote) {
        if (existingVote.vote_type === voteType) {
          await supabase.from('votes').delete().eq('id', existingVote.id);
          toast({ title: "Vote Removed", description: "Your vote has been removed." });
        } else {
          await supabase.from('votes').update({ vote_type: voteType }).eq('id', existingVote.id);
          toast({ title: "Vote Updated", description: `You ${voteType}d this issue.` });
        }
      } else {
        await supabase.from('votes').insert({
          issue_id: issue.id,
          user_id: user.id,
          vote_type: voteType
        });
        toast({ title: "Vote Recorded", description: `You ${voteType}d this issue.` });
      }

      onVote?.();
    } catch (error) {
      console.error('Error voting:', error);
      toast({ title: "Voting Failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsVoting(false);
    }
  };

  const handleDiscuss = () => navigate(`/issues/${issue.id}/discuss`);
  const handleViewDetails = () => navigate(`/issues/${issue.id}`);

  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const getStatusVariant = (status: string) => ({
    pending: 'status-pending',
    acknowledged: 'status-acknowledged',
    assigned: 'status-assigned',
    in_progress: 'status-in-progress',
    resolved: 'status-resolved',
    rejected: 'status-rejected'
  }[status] || 'status-pending');

  const getStatusLabel = (status: string) => ({
    pending: 'Pending Review',
    acknowledged: 'Acknowledged',
    assigned: 'Assigned',
    in_progress: 'In Progress',
    resolved: 'Resolved',
    rejected: 'Rejected'
  }[status] || status);

  return (
    <Card className="card-hover transition-civic overflow-hidden">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <h3 className="text-lg font-semibold text-foreground leading-tight">{issue.title}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>Reported by {issue.users?.name || 'Anonymous'}</span>
                <span>•</span>
                <Clock className="h-4 w-4" />
                <span>{formatDate(issue.created_at)}</span>
              </div>
            </div>
            <Badge variant="outline" className={cn("px-3 py-1 text-xs font-medium border", getStatusVariant(issue.status))}>
              {getStatusLabel(issue.status)}
            </Badge>
          </div>

          {/* Description */}
          {issue.description && <p className="text-foreground leading-relaxed">{issue.description}</p>}

          {/* Photos */}
          {issue.photo_url?.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {issue.photo_url.slice(0, 3).map((path, idx) => {
                const { data } = supabase
                  .storage
                  .from('issues-photos') // Replace with your bucket name
                  .getPublicUrl(path);
                const publicUrl = data.publicUrl;

                return (
                  <div key={idx} className="relative group">
                    <img
                      src={publicUrl}
                      alt={`Photo ${idx + 1}`}
                      className="w-full h-24 object-cover rounded-lg border bg-muted"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <ExternalLink className="h-5 w-5 text-white"/>
                    </div>
                  </div>
                );
              })}
              {issue.photo_url.length > 3 && (
                <div className="h-24 bg-muted rounded-lg border flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Camera className="h-5 w-5 mx-auto mb-1"/>
                    <span className="text-xs">+{issue.photo_url.length - 3} more</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Location */}
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0"/>
            <span className="text-muted-foreground">
              {issue.address_text || `${issue.location_lat?.toFixed(4)}, ${issue.location_long?.toFixed(4)}`}
            </span>
          </div>

          {/* Category & Department */}
          <div className="flex items-center gap-4 text-sm">
            {issue.categories && (
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">Category:</span>
                <Badge variant="secondary">{issue.categories.name}</Badge>
              </div>
            )}
            {issue.departments && (
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">Department:</span>
                <Badge variant="outline">{issue.departments.name}</Badge>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => handleVote('upvote')} disabled={isVoting}
                className={cn("gap-1 hover:bg-success/10 hover:text-success transition-colors", issue.user_vote === 'upvote' && "bg-success/10 text-success")}>
                <ThumbsUp className="h-4 w-4" />
                <span className="text-sm font-medium">{issue.votes_count || ''}</span>
              </Button>

              <Button variant="ghost" size="sm" onClick={() => handleVote('downvote')} disabled={isVoting}
                className={cn("gap-1 hover:bg-destructive/10 hover:text-destructive transition-colors", issue.user_vote === 'downvote' && "bg-destructive/10 text-destructive")}>
                <ThumbsDown className="h-4 w-4" />
              </Button>

              <Button variant="ghost" size="sm" className="gap-1" onClick={handleDiscuss}>
                <MessageCircle className="h-4 w-4" />
                <span className="text-sm">Discuss</span>
              </Button>
            </div>

            <Button variant="outline" size="sm" onClick={handleViewDetails}>View Details</Button>
          </div>

        </div>
      </CardContent>
    </Card>
  );
};
