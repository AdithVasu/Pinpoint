import { Button } from '@/components/ui/button';
import { AuthDialog } from './AuthDialog';

export const WelcomeScreen = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h1 className="text-4xl font-bold mb-4 text-foreground">
            Pinpoint
          </h1>
          <p className="text-muted-foreground mb-8 text-lg">
            Discover and create events with friends in your area
          </p>
          
          <div className="grid grid-cols-1 gap-4 mb-8">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-muted">
              <div className="text-left">
                <h3 className="font-medium">Create Events</h3>
                <p className="text-sm text-muted-foreground">Tap anywhere on the map</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 rounded-lg bg-muted">
              <div className="text-left">
                <h3 className="font-medium">Connect with Friends</h3>
                <p className="text-sm text-muted-foreground">See events from your network</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <AuthDialog>
              <Button variant="outline" size="lg">
                Sign In
              </Button>
            </AuthDialog>
            <AuthDialog>
              <Button size="lg">
                Sign Up
              </Button>
            </AuthDialog>
          </div>
        </div>
      </div>
    </div>
  );
};