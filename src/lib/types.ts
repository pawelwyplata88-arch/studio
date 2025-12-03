export interface Item {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  imageHint: string;
  colors: string[];
}

export interface Reservation {
  id: string;
  itemId: string;
  itemName: string;
  userName: string;
  selectedColor: string;
  createdAt: Date;
}
