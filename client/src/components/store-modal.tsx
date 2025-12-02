import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Store as StoreIcon } from "lucide-react";

const storeSchema = z.object({
  name: z.string().min(2, "Store name is required"),
  address: z.string().optional(),
});

interface StoreModalProps {
  storeId?: string; // If provided, edit mode
  trigger?: React.ReactNode;
}

export function StoreModal({ storeId, trigger }: StoreModalProps) {
  const [open, setOpen] = useState(false);
  const { stores, addStore, updateStore } = useStore();
  const { toast } = useToast();
  
  const isEdit = !!storeId;
  const existingStore = stores.find(s => s.id === storeId);

  const form = useForm<z.infer<typeof storeSchema>>({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      name: existingStore?.name || "",
      address: existingStore?.address || "",
    },
  });

  const onSubmit = (data: z.infer<typeof storeSchema>) => {
    if (isEdit && storeId) {
      updateStore(storeId, data);
      toast({ title: "Store Updated", description: "Store details have been saved." });
    } else {
      addStore(data);
      toast({ title: "Store Created", description: "New store has been added to your account." });
    }
    
    setOpen(false);
    if (!isEdit) form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant={isEdit ? "outline" : "default"}>
             {isEdit ? "Edit Store" : "+ Add New Store"}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <StoreIcon className="w-5 h-5" />
            {isEdit ? "Edit Store" : "Create New Store"}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? "Update your store details below." : "Enter details for your new store location."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Store Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Downtown Branch" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Main St" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">{isEdit ? "Save Changes" : "Create Store"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
