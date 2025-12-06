"use client";

import { useEffect, useState } from 'react';
import { getItems, getReservations } from '@/lib/actions';
import AdminPanel from '@/components/dashboard/AdminPanel';
import ItemGrid from '@/components/dashboard/ItemGrid';
import { Separator } from '@/components/ui/separator';
import type { Item, Reservation } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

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
    // No dependency array means this runs on every render, which is fine for this case
    // as we want to re-check auth and data. If performance issues arise, we can optimize.
  });
  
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
      {isAdmin && (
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
