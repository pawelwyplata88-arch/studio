"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from 'lucide-react';
import { useAuth } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

const ADMIN_EMAIL = 'admin@wyplatanki.pl';
const ADMIN_PASSWORD = '5BAdmin';
const USER_EMAIL_SUFFIX = '@wyplatanki-user.pl';

export default function LoginForm() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (email: string, pass: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, pass);
      localStorage.setItem('wyplatanki_admin_auth', (email === ADMIN_EMAIL).toString());
      router.push('/dashboard');
    } catch (loginError: any) {
      if (loginError.code === 'auth/user-not-found') {
        // If user does not exist, create a new one
        try {
          await createUserWithEmailAndPassword(auth, email, pass);
          localStorage.setItem('wyplatanki_admin_auth', 'false');
          router.push('/dashboard');
        } catch (signUpError: any) {
           setError(`Błąd tworzenia konta: ${signUpError.message}`);
           toast({ variant: 'destructive', title: 'Błąd', description: `Błąd tworzenia konta: ${signUpError.message}` });
        }
      } else {
        setError(`Błąd logowania: ${loginError.message}`);
        toast({ variant: 'destructive', title: 'Błąd', description: `Błąd logowania: ${loginError.message}` });
      }
    }
  };


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    let email;
    if (password === ADMIN_PASSWORD) {
        email = ADMIN_EMAIL;
    } else {
        // Use a generic email for non-admin users based on the password to keep it simple
        email = `user_${password}${USER_EMAIL_SUFFIX}`;
    }

    try {
      await handleLogin(email, password);
    } catch (e: any) {
      setError(`Wystąpił nieoczekiwany błąd: ${e.message}`);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="password">Hasło</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Wprowadź hasło"
          required
          disabled={isLoading}
        />
      </div>
      {error && (
         <Alert variant="destructive">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Błąd</AlertTitle>
            <AlertDescription>
                {error}
            </AlertDescription>
         </Alert>
      )}
      <Button type="submit" className="w-full transition-transform duration-200 hover:scale-105" disabled={isLoading}>
        {isLoading ? "Logowanie..." : "Wejdź"}
      </Button>
    </form>
  );
}
