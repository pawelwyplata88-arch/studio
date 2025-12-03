"use client";

import { useState } from 'react';
import type { Item } from '@/lib/types';
import ItemCard from './ItemCard';
import ReservationModal from './ReservationModal';

interface ItemGridProps {
  items: Item[];
}

export default function ItemGrid({ items }: ItemGridProps) {
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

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
            onReserveClick={() => setSelectedItem(item)}
          />
        ))}
      </div>

      {selectedItem && (
        <ReservationModal
          item={selectedItem}
          isOpen={!!selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </>
  );
}
