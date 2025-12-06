"use client";

import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { addItem } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { useRef } from "react";

const formSchema = z.object({
  name: z.string().min(3, { message: "Nazwa musi mieć co najmniej 3 znaki." }),
  description: z.string().min(10, { message: "Opis musi mieć co najmniej 10 znaków." }),
  colors: z.string().min(3, { message: "Podaj co najmniej jeden kolor." }),
  imageUrl: z.string().url({ message: "Podaj prawidłowy adres URL obrazka." }).optional().or(z.literal('')),
  imageHint: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function AddItemForm() {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      colors: "",
      imageUrl: "",
      imageHint: "",
    },
  });

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    formData.append('colors', data.colors);
    if (data.imageUrl) {
        formData.append('imageUrl', data.imageUrl);
    }
    if (data.imageHint) {
        formData.append('imageHint', data.imageHint);
    }

    const result = await addItem(formData);

    if (result.success) {
      toast({
        title: "Sukces!",
        description: result.message,
      });
      form.reset();
      formRef.current?.reset();
    } else {
      toast({
        title: "Błąd",
        description: result.message,
        variant: "destructive",
      });
    }
  };

  return (
    <Form {...form}>
      <form ref={formRef} onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-2">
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
              <FormDescription>
                Wklej adres URL do obrazka. Jeśli zostawisz puste, zostanie użyty obraz tymczasowy.
              </FormDescription>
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
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Dodawanie..." : "Dodaj przedmiot"}
        </Button>
      </form>
    </Form>
  );
}
