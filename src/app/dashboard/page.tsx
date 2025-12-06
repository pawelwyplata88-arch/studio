"use client";

import { useEffect, useState } from 'react';
import { getItems, getReservations } from '@/lib/actions';
import AdminPanel from '@/components/dashboard/AdminPanel';
import ItemGrid from '@/components/dashboard/ItemGrid';
import { Separator } from '@/components/ui/separator';
import type { Item, Reservation } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const ADMIN_PASSWORD = '5BAdmin';

export default function DashboardPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const checkAuthAndFetchData = async () => {
      setIsLoading(true);
      try {
        const adminAuth = localStorage.getItem('wyplatanki_admin_auth') === 'true';
        setIsAdmin(adminAuth);

        const [itemsData, reservationsData] = await Promise.all([
          getItems(),
          getReservations(),
        ]);
        setItems(itemsData);
        setReservations(reservationsData);
      } catch (e) {
        console.error("Failed to fetch data", e);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthAndFetchData();
  }, []);
  
  const handleAdminLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      localStorage.setItem('wyplatanki_admin_auth', 'true');
      setIsAdmin(true);
      setError('');
    } else {
      setError('Nieprawidłowe hasło administratora.');
    }
  };
  
  const refreshData = async () => {
    setIsLoading(true);
    try {
        const [itemsData, reservationsData] = await Promise.all([
        getItems(),
        getReservations(),
        ]);
        setItems(itemsData);
        setReservations(reservationsData);
    } catch (e) {
        console.error("Failed to refresh data", e);
    } finally {
        setIsLoading(false);
    }
  }


  if (isLoading) {
    return (
       <div className="container mx-auto p-4 md:p-8 space-y-8">
          <Skeleton className="h-48 w-full" />
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
       </div>
    )
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      {!isAdmin ? (
         <div className="flex justify-center items-center py-16">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Dostęp dla administratora</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleAdminLogin} className="space-y-4">
                        <div className="space-y-2">
                        <Label htmlFor="admin-password">Hasło Admina</Label>
                        <Input
                            id="admin-password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Wprowadź hasło"
                        />
                        </div>
                        {error && <p className="text-sm text-destructive">{error}</p>}
                        <Button type="submit" className="w-full">Zaloguj jako Admin</Button>
                    </form>
                </CardContent>
            </Card>
         </div>
      ) : (
        <AdminPanel reservations={reservations} />
      )}
      
      <Separator />

      <div>
        <h2 className="text-3xl font-headline font-bold mb-6 text-center">
          Dostępne do rezerwacji
        </h2>
        <ItemGrid items={items} isAdmin={isAdmin} onDataChange={refreshData} />
      </div>
    </div>
  );
}
