import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AddItemForm from './AddItemForm';
import ReservationsList from './ReservationsList';
import type { Reservation } from '@/lib/types';
import { PlusCircle, ClipboardList } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface AdminPanelProps {
  reservations: Reservation[];
}

export default function AdminPanel({ reservations }: AdminPanelProps) {
  return (
    <Card className="bg-card/50">
      <CardHeader>
          <CardTitle className="font-headline text-2xl">Panel Administratora</CardTitle>
          <CardDescription>Zarządzaj przedmiotami i rezerwacjami.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="reservations">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="reservations">
              <ClipboardList className="mr-2 h-4 w-4"/>
              Rezerwacje ({reservations.length})
              </TabsTrigger>
            <TabsTrigger value="add-item">
              <PlusCircle className="mr-2 h-4 w-4"/>
              Dodaj Przedmiot
            </TabsTrigger>
          </TabsList>
          <TabsContent value="reservations">
            <ReservationsList reservations={reservations} />
          </TabsContent>
          <TabsContent value="add-item">
            <AddItemForm />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
