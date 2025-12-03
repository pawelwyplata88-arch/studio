import { getItems, getReservations } from '@/lib/actions';
import AdminPanel from '@/components/dashboard/AdminPanel';
import ItemGrid from '@/components/dashboard/ItemGrid';
import { Separator } from '@/components/ui/separator';

export default async function DashboardPage() {
  const items = await getItems();
  const reservations = await getReservations();

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <AdminPanel reservations={reservations} />
      
      <Separator />

      <div>
        <h2 className="text-3xl font-headline font-bold mb-6 text-center">
          Dostępne do rezerwacji
        </h2>
        <ItemGrid items={items} />
      </div>
    </div>
  );
}
