"use client";

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading, userError } = useUser();
  const router = useRouter();

  if (isUserLoading) {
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

  if (!user || userError) {
    router.replace('/');
    return null; // Render nothing while redirecting
  }

  return <>{children}</>;
}
