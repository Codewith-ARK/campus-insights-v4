'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { BookOpenCheck } from 'lucide-react';

export default function Login() {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, currentUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    // Demo users for quick access
    if (userId === '' && password === '') {
        setUserId('admin');
        setPassword('admin');
    }

    const { success, message } = login(userId, password);

    if (success) {
      toast({
        title: "Login Successful",
        description: "Welcome back!",
      });
      // The redirection is handled by AuthContext
    } else {
      setError(message);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: message,
      });
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto max-w-sm w-full">
      <CardHeader className="text-center">
        <div className="mb-4 inline-block">
            <BookOpenCheck className="h-12 w-12 text-primary mx-auto" />
        </div>
        <CardTitle className="text-2xl font-headline">Sufi Feedback Hub</CardTitle>
        <CardDescription>
          University of Sufism and Modern Sciences
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="userId">User ID</Label>
            <Input
              id="userId"
              type="text"
              placeholder="admin, t001, s001..."
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </Button>
        </form>
         <div className="mt-4 text-center text-sm text-muted-foreground">
            <p className="font-bold">Demo Credentials:</p>
            <p>Admin: admin / admin</p>
            <p>Teacher: t001 / password</p>
            <p>Student: s001 / password</p>
        </div>
      </CardContent>
    </Card>
  );
}
