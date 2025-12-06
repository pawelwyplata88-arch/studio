"use client";

import type { Reservation } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Trash2, Calendar, Palette, User, Gift } from 'lucide-react';
import { deleteReservation } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface ReservationsListProps {
  reservations: Reservation[];
  onDataChange: () => void;
}

export default function ReservationsList({ reservations, onDataChange }: ReservationsListProps) {
    const { toast } = useToast();

    const handleDelete = async (id: string) => {
        const result = await deleteReservation(id);
        if(result.success) {
            toast({
                title: "Usunięto",
                description: "Rezerwacja została pomyślnie usunięta.",
            })
            onDataChange();
        } else {
             toast({
                title: "Błąd",
                description: result.message,
                variant: "destructive",
            })
        }
    }

  if (reservations.length === 0) {
    return (
      <div className="text-center text-muted-foreground p-8">
        <p>Brak aktywnych rezerwacji.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead><div className="flex items-center gap-2"><Gift className="h-4 w-4"/>Przedmiot</div></TableHead>
            <TableHead><div className="flex items-center gap-2"><User className="h-4 w-4"/>Zarezerwował/a</div></TableHead>
            <TableHead><div className="flex items-center gap-2"><Palette className="h-4 w-4"/>Kolor</div></TableHead>
            <TableHead><div className="flex items-center gap-2"><Calendar className="h-4 w-4"/>Data</div></TableHead>
            <TableHead className="text-right">Akcja</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reservations.map((reservation) => (
            <TableRow key={reservation.id}>
              <TableCell className="font-medium">{reservation.itemName}</TableCell>
              <TableCell>{reservation.userName}</TableCell>
              <TableCell>{reservation.selectedColor}</TableCell>
              <TableCell>{new Date(reservation.createdAt).toLocaleDateString('pl-PL')}</TableCell>
              <TableCell className="text-right">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Czy na pewno chcesz usunąć?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tej akcji nie można cofnąć. Rezerwacja zostanie trwale usunięta.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Anuluj</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(reservation.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Usuń
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
