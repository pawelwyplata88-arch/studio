"use client";

import { useState } from 'react';
import type { Item } from '@/lib/types';
import ItemCard from './ItemCard';
import ReservationModal from './ReservationModal';
import EditItemModal from './EditItemModal'; // Import the new modal
import { deleteItem } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

interface ItemGridProps {
  items: Item[];
  isAdmin: boolean;
  onDataChange: () => void;
}

export default function ItemGrid({ items, isAdmin, onDataChange }: ItemGridProps) {
  const [selectedItemForReservation, setSelectedItemForReservation] = useState<Item | null>(null);
  const [selectedItemForEdit, setSelectedItemForEdit] = useState<Item | null>(null);
  const { toast } = useToast();

  const handleDelete = async (itemId: string) => {
    const result = await deleteItem(itemId);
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

  if (items.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-16">
        <p className="text-lg">Aktualnie brak przedmiotów do rezerwacji.</p>
        <p>Admin musi coś dodać!</p>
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
            isAdmin={isAdmin}
            onReserveClick={() => setSelectedItemForReservation(item)}
            onEditClick={() => setSelectedItemForEdit(item)}
            onDeleteConfirm={() => handleDelete(item.id)}
          />
        ))}
      </div>

      {selectedItemForReservation && (
        <ReservationModal
          item={selectedItemForReservation}
          isOpen={!!selectedItemForReservation}
          onClose={() => setSelectedItemForReservation(null)}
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
