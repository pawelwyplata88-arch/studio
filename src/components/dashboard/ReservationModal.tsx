"use client";

import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { Item } from '@/lib/types';
import { addReservation } from '@/lib/actions';
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/firebase";

interface ReservationModalProps {
  item: Item;
  isOpen: boolean;
  onClose: () => void;
  onReservationSuccess: () => void;
}

const formSchema = z.object({
  userName: z.string().min(2, { message: "Imię musi mieć co najmniej 2 znaki." }),
  selectedColor: z.string({ required_error: "Proszę wybrać kolor." }),
});

type FormData = z.infer<typeof formSchema>;

export default function ReservationModal({ item, isOpen, onClose, onReservationSuccess }: ReservationModalProps) {
  const { toast } = useToast();
  const { user } = useUser();
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userName: "",
    },
  });

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    if (!user) {
        toast({
            title: "Błąd",
            description: "Musisz być zalogowany, aby dokonać rezerwacji.",
            variant: "destructive",
        });
        return;
    }

    const result = await addReservation({ 
        ...data, 
        itemId: item.id,
        creatorId: user.uid, // Pass the user's UID
    });

    if (result.success) {
      toast({
        title: "Dziękujemy!",
        description: `Twoja rezerwacja na ${item.name} została złożona.`,
      });
      onReservationSuccess();
      onClose();
    } else {
      toast({
        title: "Coś poszło nie tak",
        description: result.message,
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Rezerwacja: {item.name}</DialogTitle>
          <DialogDescription>
            Wypełnij poniższe pola, aby zarezerwować ten przedmiot.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="userName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Twoje imię</FormLabel>
                  <FormControl>
                    <Input placeholder="Wpisz swoje imię" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="selectedColor"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Wybierz kolor</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Wybierz dostępny kolor" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {item.colors.map((color) => (
                            <SelectItem key={color} value={color}>{color}</SelectItem>
                        ))}
                    </SelectContent>
                   </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button variant="outline" onClick={onClose} type="button">Anuluj</Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Rezerwowanie..." : "Zarezerwuj"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
