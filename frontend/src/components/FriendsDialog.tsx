import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { friendService } from '@/services/friendService';
import { UserPlus, Users, Check, X, User } from 'lucide-react';

interface Friend {
  id: string;
  username: string;
  full_name: string;
  status: 'pending' | 'accepted';
  is_requester: boolean;
}

interface FriendsDialogProps {
  children: React.ReactNode;
  onPendingCountChange: (count: number) => void;
}

export const FriendsDialog: React.FC<FriendsDialogProps> = ({ children, onPendingCountChange }) => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const loadFriends = async () => {
    if (!user) return;

    try {
      const { data, error } = await friendService.getFriends();
      if (error) throw error;

      setFriends(data || []);
      
      // Count pending requests sent TO the current user
      const pendingCount = data?.filter(f => 
        f.status === 'pending' && !f.is_requester
      ).length || 0;
      onPendingCountChange(pendingCount);

    } catch (error) {
      console.error('Error loading friends:', error);
      toast({
        title: "Error",
        description: "Failed to load friends list",
        variant: "destructive",
      });
    }
  };

  const sendFriendRequest = async () => {
    if (!user || !searchTerm.trim()) return;

    setLoading(true);
    try {
      // First, find the user by username
      const { data: users, error: searchError } = await friendService.searchUsers(searchTerm.trim());
      if (searchError) throw searchError;

      const targetUser = users?.[0];
      if (!targetUser) {
        toast({
          title: "User not found",
          description: "No user found with that username",
          variant: "destructive",
        });
        return;
      }

      if (targetUser.user_id === user.id) {
        toast({
          title: "Invalid request",
          description: "You cannot add yourself as a friend",
          variant: "destructive",
        });
        return;
      }

      // Send friend request
      const { error } = await friendService.sendFriendRequest(targetUser.user_id);
      if (error) {
        toast({
          title: "Error",
          description: error.message || "Failed to send friend request",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Friend request sent!",
        description: `Request sent to ${targetUser.username}`,
      });

      setSearchTerm('');
      loadFriends();

    } catch (error) {
      console.error('Error sending friend request:', error);
      toast({
        title: "Error",
        description: "Failed to send friend request",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const respondToRequest = async (friendshipId: string, accept: boolean) => {
    try {
      if (accept) {
        const { error } = await friendService.acceptFriendRequest(friendshipId);
        if (error) throw error;

        toast({
          title: "Friend request accepted!",
          description: "You are now friends",
        });
      } else {
        const { error } = await friendService.rejectFriendRequest(friendshipId);
        if (error) throw error;

        toast({
          title: "Friend request declined",
          description: "Request has been removed",
        });
      }

      loadFriends();

    } catch (error) {
      console.error('Error responding to request:', error);
      toast({
        title: "Error",
        description: "Failed to respond to friend request",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (open && user) {
      loadFriends();
    }
  }, [open, user]);

  // Polling for friend updates (replacing real-time subscriptions)
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      loadFriends();
    }, 30000); // Poll every 30 seconds

    return () => clearInterval(interval);
  }, [user]);

  const pendingRequests = friends.filter(f => f.status === 'pending' && !f.is_requester);
  const sentRequests = friends.filter(f => f.status === 'pending' && f.is_requester);
  const acceptedFriends = friends.filter(f => f.status === 'accepted');

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Friends
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="friends" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="friends">Friends</TabsTrigger>
            <TabsTrigger value="requests" className="relative">
              Requests
              {pendingRequests.length > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {pendingRequests.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="add">Add</TabsTrigger>
          </TabsList>

          <TabsContent value="friends" className="space-y-3">
            {acceptedFriends.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <User className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No friends yet</p>
                <p className="text-sm">Start by adding some friends!</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {acceptedFriends.map(friend => (
                  <Card key={friend.id}>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{friend.full_name}</p>
                          <p className="text-sm text-muted-foreground">@{friend.username}</p>
                        </div>
                        <Badge variant="secondary">Friend</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="requests" className="space-y-3">
            {pendingRequests.length === 0 && sentRequests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <UserPlus className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No pending requests</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {pendingRequests.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Incoming Requests</h4>
                    {pendingRequests.map(friend => (
                      <Card key={friend.id} className="mb-2">
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{friend.full_name}</p>
                              <p className="text-sm text-muted-foreground">@{friend.username}</p>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                onClick={() => respondToRequest(friend.id, true)}
                                className="h-8 w-8 p-0"
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => respondToRequest(friend.id, false)}
                                className="h-8 w-8 p-0"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {sentRequests.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Sent Requests</h4>
                    {sentRequests.map(friend => (
                      <Card key={friend.id} className="mb-2">
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{friend.full_name}</p>
                              <p className="text-sm text-muted-foreground">@{friend.username}</p>
                            </div>
                            <Badge variant="outline">Pending</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="add" className="space-y-3">
            <div className="space-y-3">
              <Input
                placeholder="Enter username..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendFriendRequest()}
              />
              <Button 
                onClick={sendFriendRequest}
                disabled={!searchTerm.trim() || loading}
                className="w-full"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Send Friend Request
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};