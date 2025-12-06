"use client";

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogOut, Gift } from 'lucide-react';

const Header = () => {
    const router = useRouter();

    const handleLogout = () => {
        try {
            localStorage.removeItem('wyplatanki_auth');
            localStorage.removeItem('wyplatanki_admin_auth');
            router.push('/');
        } catch(e) {
            console.error("Could not log out.", e);
        }
    };

    return (
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-card/80 px-4 backdrop-blur-sm md:px-8">
            <div className="flex items-center gap-2">
                <Gift className="h-6 w-6 text-primary" />
                <h1 className="text-2xl font-headline font-bold">Wyplatanki</h1>
            </div>
            <Button variant="outline" onClick={handleLogout} className="transition-colors">
                <LogOut className="mr-2 h-4 w-4" />
                Wyloguj
            </Button>
        </header>
    );
}

export default Header;
