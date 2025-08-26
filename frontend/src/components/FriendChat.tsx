import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/hooks/useAuth';
import { friendService } from '@/services/friendService';
import { messageService } from '@/services/messageService';
import { useToast } from '@/components/ui/use-toast';
import { Send, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  sender_profile?: {
    username: string;
    full_name: string;
  };
}

interface Friend {
  id: string;
  user_id: string;
  username: string;
  full_name: string;
}

interface FriendChatProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const FriendChat: React.FC<FriendChatProps> = ({ open, onOpenChange }) => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadFriends = async () => {
    if (!user) return;

    try {
      const { data: friendsData, error } = await friendService.getFriends();
      if (error) throw error;
      
      const acceptedFriends = friendsData?.filter(f => f.status === 'accepted') || [];
      setFriends(acceptedFriends.map(f => ({
        id: f.user_id,
        user_id: f.user_id,
        username: f.username,
        full_name: f.full_name
      })));
    } catch (error) {
      console.error('Error loading friends:', error);
    }
  };

  const loadMessages = async (friendId: string) => {
    if (!user) return;

    try {
      const { data, error } = await messageService.getMessages(friendId);
      if (error) throw error;
      setMessages(data || []);
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!user || !selectedFriend || !newMessage.trim()) return;

    setLoading(true);
    try {
      const { error } = await messageService.sendMessage(selectedFriend.user_id, newMessage.trim());
      if (error) throw error;

      setNewMessage('');
      loadMessages(selectedFriend.user_id);
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && user) {
      loadFriends();
    }
  }, [open, user]);

  useEffect(() => {
    if (selectedFriend) {
      loadMessages(selectedFriend.user_id);
    }
  }, [selectedFriend]);

  // Polling for new messages (replacing real-time subscriptions)
  useEffect(() => {
    if (!user || !selectedFriend) return;

    const interval = setInterval(() => {
      loadMessages(selectedFriend.user_id);
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [user, selectedFriend]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[600px] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Chat with Friends
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-1 gap-4 min-h-0">
          {/* Friends List */}
          <div className="w-1/3 border-r">
            <h3 className="font-semibold mb-3">Friends</h3>
            <ScrollArea className="h-full">
              {friends.length === 0 ? (
                <p className="text-muted-foreground text-sm">No friends yet</p>
              ) : (
                <div className="space-y-2">
                  {friends.map(friend => (
                    <Card 
                      key={friend.id}
                      className={`cursor-pointer transition-colors ${
                        selectedFriend?.id === friend.id ? 'bg-accent' : 'hover:bg-accent/50'
                      }`}
                      onClick={() => setSelectedFriend(friend)}
                    >
                      <CardContent className="p-3">
                        <p className="font-medium">{friend.full_name}</p>
                        <p className="text-sm text-muted-foreground">@{friend.username}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col">
            {selectedFriend ? (
              <>
                <div className="border-b pb-2 mb-4">
                  <h3 className="font-semibold">{selectedFriend.full_name}</h3>
                  <p className="text-sm text-muted-foreground">@{selectedFriend.username}</p>
                </div>

                <ScrollArea className="flex-1 mb-4">
                  <div className="space-y-3">
                    {messages.map(message => (
                      <div
                        key={message.id}
                        className={`flex ${
                          message.sender_id === user?.id ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-[70%] rounded-lg p-3 ${
                            message.sender_id === user?.id
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          }`}
                        >
                          <p>{message.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {format(new Date(message.created_at), 'h:mm a')}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                <div className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    disabled={loading}
                  />
                  <Button
                    onClick={sendMessage}
                    disabled={!newMessage.trim() || loading}
                    size="icon"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Select a friend to start chatting</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};