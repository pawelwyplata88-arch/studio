"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // This effect runs only on the client
    try {
        const authorized = localStorage.getItem('wyplatanki_auth') === 'true';
        if (!authorized) {
            router.replace('/');
        } else {
            setIsAuthorized(true);
        }
    } catch (e) {
        router.replace('/');
    } finally {
        setIsLoading(false);
    }
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col p-8">
        <Skeleton className="h-16 w-full mb-8" />
        <div className="space-y-4">
          <Skeleton className="h-48 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }
  
  if (!isAuthorized) {
    return null; // The redirect is happening, so we render nothing.
  }

  return <>{children}</>;
}
