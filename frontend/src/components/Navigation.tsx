import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { AuthDialog } from './AuthDialog';
import { FriendsDialog } from './FriendsDialog';
import { FriendChat } from './FriendChat';
import { Users, LogOut, MessageCircle, Plus } from 'lucide-react';

interface NavigationProps {
  pendingRequestsCount: number;
  onPendingCountChange: (count: number) => void;
  onCreateEvent?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({ 
  pendingRequestsCount, 
  onPendingCountChange, 
  onCreateEvent 
}) => {
  const { user, signOut } = useAuth();
  const [showChat, setShowChat] = useState(false);

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="absolute top-6 left-6 z-10">
      <div className="flex items-center gap-6">
        {user ? (
          <div className="flex items-center gap-4">
            {onCreateEvent && (
              <Button
                variant="outline"
                onClick={onCreateEvent}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Event
              </Button>
            )}
            
            <FriendsDialog onPendingCountChange={onPendingCountChange}>
              <Button
                variant="outline"
                className="relative"
              >
                <Users className="h-4 w-4 mr-2" />
                Friends
                {pendingRequestsCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                  >
                    {pendingRequestsCount}
                  </Badge>
                )}
              </Button>
            </FriendsDialog>
            
            <Button
              variant="outline"
              onClick={() => setShowChat(true)}
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Chat
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={handleSignOut}
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <AuthDialog>
            <Button variant="default">
              Sign In
            </Button>
          </AuthDialog>
        )}
      </div>
      
      <FriendChat 
        open={showChat} 
        onOpenChange={setShowChat} 
      />
    </div>
  );
};