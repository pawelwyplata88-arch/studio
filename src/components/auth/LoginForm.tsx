"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from 'lucide-react';

const CORRECT_PASSWORD = '5BWyplatanki';

export default function LoginForm() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (password === CORRECT_PASSWORD) {
      try {
        localStorage.setItem('wyplatanki_auth', 'true');
        router.push('/dashboard');
      } catch (e) {
        setError('Twoja przeglądarka nie wspiera zapisu lokalnego. Spróbuj użyć innej przeglądarki.');
      }
    } else {
      setError('Nieprawidłowe hasło. Spróbuj ponownie.');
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
      <Button type="submit" className="w-full transition-transform duration-200 hover:scale-105">
        Wejdź
      </Button>
    </form>
  );
}
