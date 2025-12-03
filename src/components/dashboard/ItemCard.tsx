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
import { Gift } from 'lucide-react';

interface ItemCardProps {
  item: Item;
  onReserveClick: () => void;
}

export default function ItemCard({ item, onReserveClick }: ItemCardProps) {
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
      <CardFooter>
        <Button onClick={onReserveClick} className="w-full">
          <Gift className="mr-2 h-4 w-4" />
          Zarezerwuj
        </Button>
      </CardFooter>
    </Card>
  );
}
