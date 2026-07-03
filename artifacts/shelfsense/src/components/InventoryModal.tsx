import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useCreateInventoryItem, useUpdateInventoryItem, getListInventoryQueryKey } from "@workspace/api-client-react";
import { InventoryItem } from "@workspace/api-client-react/src/generated/api.schemas";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface InventoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: InventoryItem;
}

export function InventoryModal({ open, onOpenChange, item }: InventoryModalProps) {
  const isEditing = !!item;
  const createItem = useCreateInventoryItem();
  const updateItem = useUpdateInventoryItem();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      name: formData.get("name") as string,
      category: formData.get("category") as string,
      brand: formData.get("brand") as string || undefined,
      batchNumber: formData.get("batchNumber") as string || undefined,
      quantity: Number(formData.get("quantity")),
      price: Number(formData.get("price")),
      expiryDate: formData.get("expiryDate") as string,
      purchaseDate: formData.get("purchaseDate") as string || undefined,
      manufactureDate: formData.get("manufactureDate") as string || undefined,
      storageLocation: formData.get("storageLocation") as string || undefined,
      supplierName: formData.get("supplierName") as string || undefined,
    };

    const onSuccess = () => {
      toast({ title: isEditing ? "Item updated" : "Item created" });
      queryClient.invalidateQueries({ queryKey: getListInventoryQueryKey() });
      onOpenChange(false);
    };

    const onError = (err: any) => {
      toast({ title: "Operation failed", description: err.message, variant: "destructive" });
    };

    if (isEditing) {
      updateItem.mutate({ id: item.id, data }, { onSuccess, onError });
    } else {
      createItem.mutate({ data }, { onSuccess, onError });
    }
  };

  const isPending = createItem.isPending || updateItem.isPending;

  // Function to format date for input type="date"
  const formatDateForInput = (dateString?: string | null) => {
    if (!dateString) return "";
    try {
      return new Date(dateString).toISOString().split('T')[0];
    } catch {
      return "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Inventory Item" : "Add Inventory Item"}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input id="name" name="name" defaultValue={item?.name} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Input id="category" name="category" defaultValue={item?.category} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input id="quantity" name="quantity" type="number" min="0" step="1" defaultValue={item?.quantity} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price *</Label>
              <Input id="price" name="price" type="number" min="0" step="0.01" defaultValue={item?.price} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiryDate">Expiry Date *</Label>
              <Input id="expiryDate" name="expiryDate" type="date" defaultValue={formatDateForInput(item?.expiryDate)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="batchNumber">Batch Number</Label>
              <Input id="batchNumber" name="batchNumber" defaultValue={item?.batchNumber || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brand">Brand</Label>
              <Input id="brand" name="brand" defaultValue={item?.brand || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplierName">Supplier Name</Label>
              <Input id="supplierName" name="supplierName" defaultValue={item?.supplierName || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="storageLocation">Storage Location</Label>
              <Input id="storageLocation" name="storageLocation" defaultValue={item?.storageLocation || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="purchaseDate">Purchase Date</Label>
              <Input id="purchaseDate" name="purchaseDate" type="date" defaultValue={formatDateForInput(item?.purchaseDate)} />
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Save Changes" : "Create Item"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
