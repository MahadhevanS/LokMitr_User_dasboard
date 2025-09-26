import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function IssueDiscussPage() {
  const { id } = useParams();
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchComments = async () => {
    if (!id) return;
    try {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('issue_id', id)
        .order('created_at', { ascending: true });
      if (error) throw error;
      setComments(data);
    } catch (err) {
      console.error(err);
      toast({ title: 'Error', description: 'Failed to fetch comments.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: 'Login Required', description: 'Please log in to comment.', variant: 'destructive' });
        return;
      }

      const { error } = await supabase.from('comments').insert({
        issue_id: id,
        user_id: user.id,
        comment_text: newComment
      });

      if (error) throw error;

      setNewComment('');
      fetchComments();
    } catch (err) {
      console.error(err);
      toast({ title: 'Error', description: 'Failed to add comment.', variant: 'destructive' });
    }
  };

  useEffect(() => {
    fetchComments();
  }, [id]);


  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Discussion</h2>

      <Card className="mb-4">
        <CardContent className="space-y-2">
          {comments.length === 0 && <p className="text-muted-foreground">No comments yet.</p>}
          {comments.map((c) => (
            <div key={c.id} className="border-b py-1">
              <p className="text-sm font-medium">{c.user_id}</p>
              <p className="text-sm">{c.content}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Input
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <Button onClick={handleAddComment}>Send</Button>
      </div>
    </div>
  );
}
