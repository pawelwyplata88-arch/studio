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
  imageFile: z.custom<FileList>().optional(),
  imageHint: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface AddItemFormProps {
    ownerId: string;
    onFormSubmit: () => void;
}

export default function AddItemForm({ ownerId, onFormSubmit }: AddItemFormProps) {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      colors: "",
      imageFile: undefined,
      imageHint: "",
    },
  });

  const sendData = async (formData: globalThis.FormData) => {
      const result = await addItem(formData);

      if (result.success) {
        toast({
            title: "Sukces!",
            description: result.message,
        });
        form.reset();
        if(formRef.current) formRef.current.reset();
        onFormSubmit(); // Callback to refresh data in parent
    } else {
        toast({
            title: "Błąd",
            description: result.message,
            variant: "destructive",
        });
    }
  }

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    formData.append('colors', data.colors);
    formData.append('ownerId', ownerId); // Add ownerId
    
    if (data.imageHint) {
        formData.append('imageHint', data.imageHint);
    }

    if (data.imageFile && data.imageFile.length > 0) {
        const file = data.imageFile[0];
        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64String = reader.result as string;
            formData.append('imageUrl', base64String);
            await sendData(formData);
        };
        reader.readAsDataURL(file);
    } else {
        await sendData(formData);
    }
  };


  const fileRef = form.register("imageFile");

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
          name="imageFile"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Zdjęcie produktu</FormLabel>
              <FormControl>
                <Input type="file" accept="image/*" {...fileRef} />
              </FormControl>
              <FormDescription>
                Wybierz zdjęcie z komputera. Jeśli zostawisz puste, zostanie użyty obraz tymczasowy.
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
