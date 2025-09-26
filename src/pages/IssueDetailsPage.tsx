import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  MapPin,
  Clock,
  User,
  Camera,
  ExternalLink,
  MessageCircle
} from "lucide-react";

export default function IssueDetailsPage() {
  const { id } = useParams();
  const { toast } = useToast();
  const [issue, setIssue] = useState<any>(null);
  const [newComment, setNewComment] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const statusSteps = ["Pending", "Acknowledged", "In Progress", "Resolved"];
  const getStepIndex = (status: string) => {
    switch (status) {
      case "pending":
        return 0;
      case "acknowledged":
        return 1;
      case "in_progress":
        return 2;
      case "resolved":
        return 3;
      default:
        return 0;
    }
  };

  const currentStep = issue ? getStepIndex(issue.status) : 0;

  useEffect(() => {
    fetchIssue();
    fetchComments();
  }, [id]);

  const fetchIssue = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("issues")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    setIssue(data);
    setLoading(false);
  };

  const fetchComments = async () => {
    const { data } = await supabase
      .from("comments")
      .select("*, users(name)")
      .eq("issue_id", id)
      .order("created_at", { ascending: true });

    setComments(data || []);
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to comment.",
        variant: "destructive",
      });
      return;
    }

    const { error } = await supabase.from("comments").insert({
      comment_text: newComment,
      issue_id: id,
      user_id: user.id,
      created_at: new Date().toISOString(),
    });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Comment Added" });
      setNewComment("");
      fetchComments();
    }
  };

  if (loading || !issue) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Issue Card */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-xl font-bold">{issue.title}</h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                <User className="w-4 h-4" />
                <span>{issue.users?.name || "Anonymous"}</span>
                <span>•</span>
                <Clock className="w-4 h-4" />
                <span>{new Date(issue.created_at).toLocaleString()}</span>
              </div>
            </div>
            <Badge variant="outline">{issue.status.replace("_", " ").toUpperCase()}</Badge>
          </div>

          {issue.description && (
            <p className="text-gray-700">{issue.description}</p>
          )}

          {/* Photos */}
          {issue.photo_url?.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {issue.photo_url.slice(0, 3).map((url: string, idx: number) => (
                <div key={idx} className="relative group">
                  <img
                    src={url}
                    alt={`Issue photo ${idx + 1}`}
                    className="w-full h-24 object-cover rounded-lg border bg-muted"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-lg transition-opacity">
                    <ExternalLink className="w-5 h-5 text-white" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Location */}
          {/* Location */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>{issue.locality || issue.address_text || "Unknown Location"}</span>
            </div>

          {/* Category & Department */}
          <div className="flex gap-4 text-sm mt-2">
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

          {/* Progress Tracker */}
          <div className="mt-6">
            <span className="text-sm font-medium text-gray-500">Progress:</span>
            <div className="flex items-center justify-between mt-3 relative">
              {statusSteps.map((step, index) => (
                <div key={step} className="flex-1 flex flex-col items-center relative">
                  <div
                    className={cn(
                      "w-6 h-6 rounded-full border-2 flex items-center justify-center z-10",
                      index <= currentStep
                        ? "bg-indigo-600 border-indigo-600 text-white"
                        : "bg-white border-gray-300 text-gray-400"
                    )}
                  >
                    {index + 1}
                  </div>
                  <span className="text-xs mt-2 text-center">{step}</span>
                  {index < statusSteps.length - 1 && (
                    <div
                      className={cn(
                        "absolute top-2 left-1/2 h-1 -translate-x-1/2 z-0",
                        index < currentStep ? "bg-indigo-600" : "bg-gray-300"
                      )}
                      style={{ width: "100%", height: "2px", top: "12px", left: "50%" }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Comments */}
          <div className="mt-6 space-y-3">
            <h2 className="font-semibold">Comments</h2>
            <div className="space-y-2">
              {comments.map((comment) => (
                <div key={comment.id} className="flex items-start gap-2">
                  <Avatar>
                    <AvatarFallback>{comment.users?.name?.[0] || "A"}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{comment.users?.name || "Anonymous"}</p>
                    <p className="text-sm text-gray-700">{comment.comment_text}</p>
                    <span className="text-xs text-gray-400">
                      {new Date(comment.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 border rounded px-3 py-2 text-sm"
              />
              <Button onClick={handleAddComment}>Post</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
