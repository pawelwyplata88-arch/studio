"use server";

import { revalidatePath } from 'next/cache';
import type { Item, Reservation } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

let items: Item[] = [
    {
        id: '1',
        name: 'Pluszowy Miś',
        description: 'Ręcznie robiony, mięciutki miś pluszowy. Idealny na prezent.',
        imageUrl: PlaceHolderImages.find(p => p.id === 'plush-bear')?.imageUrl || "https://picsum.photos/seed/bear/600/400",
        imageHint: PlaceHolderImages.find(p => p.id === 'plush-bear')?.imageHint || 'teddy bear',
        colors: ['Brązowy', 'Beżowy', 'Szary'],
    },
    {
        id: '2',
        name: 'Ciepły Kocyk',
        description: 'Miękki i ciepły kocyk, idealny na chłodne wieczory. Dostępny w różnych kolorach.',
        imageUrl: PlaceHolderImages.find(p => p.id === 'cozy-blanket')?.imageUrl || "https://picsum.photos/seed/blanket/600/400",
        imageHint: PlaceHolderImages.find(p => p.id === 'cozy-blanket')?.imageHint || 'cozy blanket',
        colors: ['Kremowy', 'Błękitny', 'Różowy', 'Miętowy'],
    },
    {
        id: '3',
        name: 'Poduszka Ozdobna',
        description: 'Szydełkowa poduszka, która doda uroku każdemu wnętrzu.',
        imageUrl: PlaceHolderImages.find(p => p.id === 'crochet-pillow')?.imageUrl || "https://picsum.photos/seed/pillow/600/400",
        imageHint: PlaceHolderImages.find(p => p.id === 'crochet-pillow')?.imageHint || 'crochet pillow',
        colors: ['Musztardowy', 'Butelkowa Zieleń', 'Pudrowy Róż'],
    },
];

let reservations: Reservation[] = [];
let reservationCounter = 0;
let itemCounter = items.length;


export async function getItems(): Promise<Item[]> {
    // a small delay to simulate network latency
    await new Promise(resolve => setTimeout(resolve, 500));
    return JSON.parse(JSON.stringify(items));
}

export async function getReservations(): Promise<Reservation[]> {
    // a small delay to simulate network latency
    await new Promise(resolve => setTimeout(resolve, 500));
    return JSON.parse(JSON.stringify(reservations.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())));
}

export async function addItem(formData: FormData): Promise<{ success: boolean; message: string }> {
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const colors = formData.get('colors') as string;
    const imageUrl = formData.get('imageUrl') as string | null;
    const imageHint = formData.get('imageHint') as string | null;

    if (!name || !description || !colors) {
        return { success: false, message: 'Wszystkie pola są wymagane.' };
    }
    
    itemCounter += 1;
    const newItem: Item = {
        id: itemCounter.toString(),
        name,
        description,
        imageUrl: imageUrl || `https://picsum.photos/seed/${itemCounter}/600/400`,
        imageHint: imageHint || 'custom item',
        colors: colors.split(',').map(c => c.trim()).filter(Boolean),
    };

    items.unshift(newItem);
    revalidatePath('/dashboard');
    return { success: true, message: 'Przedmiot został dodany.' };
}

export async function editItem(formData: FormData): Promise<{ success: boolean; message: string }> {
    const id = formData.get('id') as string;
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const colors = formData.get('colors') as string;
    const imageUrl = formData.get('imageUrl') as string;
    const imageHint = formData.get('imageHint') as string | null;

    if (!id || !name || !description || !colors || !imageUrl) {
        return { success: false, message: 'Wszystkie pola są wymagane.' };
    }
    
    const itemIndex = items.findIndex(i => i.id === id);

    if (itemIndex === -1) {
        return { success: false, message: 'Nie znaleziono przedmiotu do edycji.' };
    }

    items[itemIndex] = {
        ...items[itemIndex],
        name,
        description,
        colors: colors.split(',').map(c => c.trim()).filter(Boolean),
        imageUrl,
        imageHint: imageHint || items[itemIndex].imageHint,
    };

    // Update item name in existing reservations
    reservations = reservations.map(r => 
        r.itemId === id ? { ...r, itemName: name } : r
    );

    revalidatePath('/dashboard');
    return { success: true, message: 'Przedmiot został zaktualizowany.' };
}


export async function deleteItem(id: string): Promise<{ success: boolean, message: string }> {
    const initialLength = items.length;
    items = items.filter(i => i.id !== id);
    
    if (items.length === initialLength) {
        return { success: false, message: "Nie znaleziono przedmiotu do usunięcia." };
    }
    
    // Also delete reservations associated with this item
    reservations = reservations.filter(r => r.itemId !== id);

    revalidatePath('/dashboard');
    return { success: true, message: "Przedmiot i powiązane z nim rezerwacje zostały usunięte." };
}

export async function addReservation(formData: {
  userName: string;
  selectedColor: string;
  itemId: string;
}): Promise<{ success: boolean, message: string }> {
  const { userName, selectedColor, itemId } = formData;
  
  const item = items.find(i => i.id === itemId);

  if (!item) {
    return { success: false, message: "Nie znaleziono przedmiotu." };
  }
  
  reservationCounter += 1;
  const newReservation: Reservation = {
    id: reservationCounter.toString(),
    itemId,
    itemName: item.name,
    userName,
    selectedColor,
    createdAt: new Date(),
  };

  reservations.unshift(newReservation);
  revalidatePath('/dashboard');
  return { success: true, message: "Rezerwacja została złożona!" };
}

export async function deleteReservation(id: string): Promise<{ success: boolean, message: string }> {
  reservations = reservations.filter(r => r.id !== id);
  revalidatePath('/dashboard');
  return { success: true, message: "Rezerwacja usunięta." };
}
