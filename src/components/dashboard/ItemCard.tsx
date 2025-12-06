"use client";

import Image from 'next/image';
import type { Item } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Gift, Pencil, Trash2 } from 'lucide-react';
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

interface ItemCardProps {
  item: Item;
  isAdmin: boolean;
  onReserveClick: () => void;
  onEditClick: () => void;
  onDeleteConfirm: () => void;
}

export default function ItemCard({ item, isAdmin, onReserveClick, onEditClick, onDeleteConfirm }: ItemCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden transition-transform duration-300 ease-in-out hover:scale-105 hover:shadow-xl">
      <CardHeader>
        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-t-lg">
           <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            className="object-cover"
            data-ai-hint={item.imageHint}
          />
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <CardTitle className="font-headline text-2xl mb-2">{item.name}</CardTitle>
        <CardDescription>{item.description}</CardDescription>
      </CardContent>
      <CardFooter className="flex-col items-stretch space-y-2">
        <Button onClick={onReserveClick} className="w-full">
          <Gift className="mr-2 h-4 w-4" />
          Zarezerwuj
        </Button>
         {isAdmin && (
          <div className="flex gap-2 justify-stretch">
            <Button onClick={onEditClick} variant="outline" className="w-full">
              <Pencil className="mr-2 h-4 w-4" /> Edytuj
            </Button>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full">
                        <Trash2 className="mr-2 h-4 w-4" /> Usuń
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Czy na pewno chcesz usunąć przedmiot?</AlertDialogTitle>
                    <AlertDialogDescription>
                    Tej akcji nie można cofnąć. Przedmiot `{item.name}` zostanie trwale usunięty. Wszystkie rezerwacje na ten przedmiot również zostaną usunięte.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Anuluj</AlertDialogCancel>
                    <AlertDialogAction onClick={onDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Potwierdź usunięcie
                    </AlertDialogAction>
                </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
