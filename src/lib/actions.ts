'use server';

import { revalidatePath } from 'next/cache';
import type { Item, Reservation } from '@/lib/types';
import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  where,
  Timestamp,
  orderBy,
} from 'firebase/firestore';
import { getFirebase } from '@/firebase/server';

// This function is a placeholder for server-side Firestore instance
// In a real app, you'd initialize this securely.
async function getDb() {
  const { firestore } = await getFirebase();
  return firestore;
}

export async function getItems(): Promise<Item[]> {
  const db = await getDb();
  const itemsCol = collection(db, 'items');
  const q = query(itemsCol, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      name: data.name,
      description: data.description,
      imageUrl: data.imageUrl,
      imageHint: data.imageHint,
      colors: data.colors,
      ownerId: data.ownerId,
    };
  });
}

export async function getReservations(): Promise<Reservation[]> {
  const db = await getDb();
  const reservationsCol = collection(db, 'reservations');
  const q = query(reservationsCol, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);

  // Since reservation docs don't store itemName, we might need to fetch it.
  // For simplicity, we'll return as is, but in a real app, you'd join this data.
  // The UI currently depends on itemName, so let's fetch it.
  const reservations = await Promise.all(snapshot.docs.map(async (doc) => {
    const data = doc.data();
    let itemName = data.itemName; // Keep if already denormalized

    // If itemName is not on the reservation, fetch it from the item.
    if (!itemName) {
        try {
            const itemDoc = await getDoc(doc(db, 'items', data.itemId));
            if (itemDoc.exists()) {
                itemName = itemDoc.data().name;
            } else {
                itemName = "Usunięty przedmiot";
            }
        } catch (e) {
            itemName = "Błąd pobierania nazwy";
        }
    }

    return {
      id: doc.id,
      itemId: data.itemId,
      itemName: itemName,
      userName: data.userName,
      selectedColor: data.selectedColor,
      createdAt: (data.createdAt as Timestamp).toDate(),
      creatorId: data.creatorId,
    };
  }));

  return reservations;
}

export async function addItem(formData: FormData): Promise<{ success: boolean; message: string }> {
  try {
    const db = await getDb();
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const colors = formData.get('colors') as string;
    const imageUrl = formData.get('imageUrl') as string | null;
    const imageHint = formData.get('imageHint') as string | null;
    const ownerId = formData.get('ownerId') as string | null;

    if (!name || !description || !colors || !ownerId) {
      return { success: false, message: 'Wszystkie pola oraz ID właściciela są wymagane.' };
    }

    const newItem = {
      name,
      description,
      imageUrl: imageUrl || `https://picsum.photos/seed/${Math.random()}/600/400`,
      imageHint: imageHint || 'custom item',
      colors: colors.split(',').map((c) => c.trim()).filter(Boolean),
      ownerId,
      createdAt: Timestamp.now(),
    };

    await addDoc(collection(db, 'items'), newItem);
    revalidatePath('/dashboard');
    return { success: true, message: 'Przedmiot został dodany.' };
  } catch (error: any) {
    return { success: false, message: `Błąd dodawania przedmiotu: ${error.message}` };
  }
}

export async function editItem(formData: FormData): Promise<{ success: boolean; message: string }> {
    try {
        const db = await getDb();
        const id = formData.get('id') as string;
        const name = formData.get('name') as string;
        const description = formData.get('description') as string;
        const colors = formData.get('colors') as string;
        const imageUrl = formData.get('imageUrl') as string;
        const imageHint = formData.get('imageHint') as string | null;
        
        if (!id || !name || !description || !colors || !imageUrl) {
            return { success: false, message: 'Wszystkie pola są wymagane.' };
        }
        
        const itemRef = doc(db, 'items', id);
        
        await updateDoc(itemRef, {
            name,
            description,
            colors: colors.split(',').map(c => c.trim()).filter(Boolean),
            imageUrl,
            imageHint: imageHint || '',
        });

        revalidatePath('/dashboard');
        return { success: true, message: 'Przedmiot został zaktualizowany.' };
    } catch (error: any) {
        return { success: false, message: `Błąd edycji przedmiotu: ${error.message}` };
    }
}


export async function deleteItem(id: string): Promise<{ success: boolean, message: string }> {
    try {
        const db = await getDb();
        const itemRef = doc(db, 'items', id);

        // Batch delete reservations for the item
        const reservationsQuery = query(collection(db, 'reservations'), where('itemId', '==', id));
        const reservationsSnapshot = await getDocs(reservationsQuery);
        
        const batch = writeBatch(db);
        reservationsSnapshot.forEach(doc => {
            batch.delete(doc.ref);
        });
        
        // Delete the item itself
        batch.delete(itemRef);
        
        await batch.commit();

        revalidatePath('/dashboard');
        return { success: true, message: "Przedmiot i powiązane z nim rezerwacje zostały usunięte." };
    } catch (error: any) {
        return { success: false, message: `Błąd usuwania przedmiotu: ${error.message}` };
    }
}

export async function addReservation(formData: {
  userName: string;
  selectedColor: string;
  itemId: string;
  creatorId: string;
}): Promise<{ success: boolean, message: string }> {
  try {
    const db = await getDb();
    const { userName, selectedColor, itemId, creatorId } = formData;
    
    const itemRef = doc(db, 'items', itemId);
    const itemSnap = await getDoc(itemRef);

    if (!itemSnap.exists()) {
        return { success: false, message: "Nie znaleziono przedmiotu." };
    }

    const newReservation = {
      itemId,
      itemName: itemSnap.data().name,
      userName,
      selectedColor,
      creatorId,
      createdAt: Timestamp.now(),
    };

    await addDoc(collection(db, 'reservations'), newReservation);
    revalidatePath('/dashboard');
    return { success: true, message: "Rezerwacja została złożona!" };
  } catch(error: any) {
    return { success: false, message: `Błąd rezerwacji: ${error.message}` };
  }
}

export async function deleteReservation(id: string): Promise<{ success: boolean, message: string }> {
    try {
        const db = await getDb();
        const resRef = doc(db, 'reservations', id);
        await deleteDoc(resRef);
        
        revalidatePath('/dashboard');
        return { success: true, message: "Rezerwacja usunięta." };
    } catch (error: any) {
        return { success: false, message: `Błąd usuwania rezerwacji: ${error.message}` };
    }
}
