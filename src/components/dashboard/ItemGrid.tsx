"use client";

import { useState } from 'react';
import type { Item } from '@/lib/types';
import ItemCard from './ItemCard';
import ReservationModal from './ReservationModal';
import EditItemModal from './EditItemModal'; 
import { deleteItem } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';

interface ItemGridProps {
  items: Item[];
  isAdmin: boolean;
  onDataChange: () => void;
}

export default function ItemGrid({ items, isAdmin, onDataChange }: ItemGridProps) {
  const [selectedItemForReservation, setSelectedItemForReservation] = useState<Item | null>(null);
  const [selectedItemForEdit, setSelectedItemForEdit] = useState<Item | null>(null);
  const { toast } = useToast();
  const { user } = useUser();

  const handleDelete = async (item: Item) => {
    // Security check: Only allow admin to delete
    if (!isAdmin || !user) {
        toast({ title: "Błąd", description: "Brak uprawnień.", variant: "destructive" });
        return;
    }

    // Optional: Front-end check to see if item belongs to the admin.
    // The definitive check should be in security rules.
    if (item.ownerId !== user.uid) {
        toast({ title: "Błąd", description: "Nie jesteś właścicielem tego przedmiotu.", variant: "destructive" });
        return;
    }

    const result = await deleteItem(item.id);
    if (result.success) {
      toast({
        title: "Sukces!",
        description: result.message,
      });
      onDataChange(); // Refresh data on parent component
    } else {
      toast({
        title: "Błąd",
        description: result.message,
        variant: "destructive",
      });
    }
  };

  const handleEditClick = (item: Item) => {
    if (isAdmin && user && item.ownerId === user.uid) {
      setSelectedItemForEdit(item);
    } else {
      toast({ title: "Brak uprawnień", description: "Nie możesz edytować tego przedmiotu.", variant: "destructive"});
    }
  }


  if (items.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-16">
        <p className="text-lg">Aktualnie brak przedmiotów do rezerwacji.</p>
        {isAdmin && <p>Adminie, dodaj coś do bazy!</p>}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            isAdmin={isAdmin && user?.uid === item.ownerId}
            onReserveClick={() => setSelectedItemForReservation(item)}
            onEditClick={() => handleEditClick(item)}
            onDeleteConfirm={() => handleDelete(item)}
          />
        ))}
      </div>

      {selectedItemForReservation && (
        <ReservationModal
          item={selectedItemForReservation}
          isOpen={!!selectedItemForReservation}
          onClose={() => setSelectedItemForReservation(null)}
          onReservationSuccess={onDataChange}
        />
      )}

      {selectedItemForEdit && (
        <EditItemModal
          item={selectedItemForEdit}
          isOpen={!!selectedItemForEdit}
          onClose={() => setSelectedItemForEdit(null)}
          onItemUpdated={() => {
            setSelectedItemForEdit(null);
            onDataChange();
          }}
        />
      )}
    </>
  );
}
