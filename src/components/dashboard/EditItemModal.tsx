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
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { Item } from '@/lib/types';
import { editItem } from '@/lib/actions';
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

interface EditItemModalProps {
  item: Item;
  isOpen: boolean;
  onClose: () => void;
  onItemUpdated: () => void;
}

const formSchema = z.object({
  name: z.string().min(3, { message: "Nazwa musi mieć co najmniej 3 znaki." }),
  description: z.string().min(10, { message: "Opis musi mieć co najmniej 10 znaków." }),
  colors: z.string().min(3, { message: "Podaj co najmniej jeden kolor." }),
  imageUrl: z.string().url({ message: "Podaj prawidłowy adres URL obrazka." }),
  imageHint: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function EditItemModal({ item, isOpen, onClose, onItemUpdated }: EditItemModalProps) {
  const { toast } = useToast();
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: item.name,
      description: item.description,
      colors: item.colors.join(', '),
      imageUrl: item.imageUrl,
      imageHint: item.imageHint,
    },
  });

  useEffect(() => {
    if (item) {
        form.reset({
            name: item.name,
            description: item.description,
            colors: item.colors.join(', '),
            imageUrl: item.imageUrl,
            imageHint: item.imageHint,
        });
    }
  }, [item, form]);

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    const formData = new FormData();
    formData.append('id', item.id);
    formData.append('name', data.name);
    formData.append('description', data.description);
    formData.append('colors', data.colors);
    formData.append('imageUrl', data.imageUrl);
    if (data.imageHint) {
        formData.append('imageHint', data.imageHint);
    }


    const result = await editItem(formData);
    
    if (result.success) {
      toast({
        title: "Sukces!",
        description: `Przedmiot "${data.name}" został zaktualizowany.`,
      });
      onItemUpdated();
    } else {
      toast({
        title: "Błąd",
        description: result.message,
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Edycja: {item.name}</DialogTitle>
          <DialogDescription>
            Zaktualizuj informacje o przedmiocie.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
             <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nazwa przedmiotu</FormLabel>
                  <FormControl>
                    <Input placeholder="Np. Kocyk dla dziecka" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Opis</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Opisz przedmiot..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="colors"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dostępne kolory</FormLabel>
                  <FormControl>
                    <Input placeholder="Np. Niebieski, Różowy, Zielony" {...field} />
                  </FormControl>
                   <FormDescription>
                    Wprowadź kolory oddzielone przecinkami.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL Obrazka</FormLabel>
                  <FormControl>
                    <Input placeholder="https://..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="imageHint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Podpowiedź do obrazka (AI)</FormLabel>
                  <FormControl>
                    <Input placeholder="Np. teddy bear" {...field} />
                  </FormControl>
                  <FormDescription>
                    Podaj 1-2 słowa po angielsku opisujące co jest na obrazku.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button variant="outline" onClick={onClose} type="button">Anuluj</Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Zapisywanie..." : "Zapisz zmiany"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
