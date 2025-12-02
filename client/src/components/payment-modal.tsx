import { useState, useMemo } from "react";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { DollarSign } from "lucide-react";

interface PaymentModalProps {
  customerId: string;
  storeId: string;
  trigger?: React.ReactNode;
}

export function PaymentModal({ customerId, storeId, trigger }: PaymentModalProps) {
  const [open, setOpen] = useState(false);
  const { purchases, makePayment } = useStore();
  const { toast } = useToast();
  
  const [amount, setAmount] = useState<string>("");
  const [selectedPurchaseIds, setSelectedPurchaseIds] = useState<string[]>([]);

  // Filter unpaid/partial purchases
  const unpaidPurchases = useMemo(() => 
    purchases
      .filter(p => p.customerId === customerId && p.storeId === storeId && p.status !== 'paid')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
  [purchases, customerId, storeId]);

  const totalDebt = unpaidPurchases.reduce((sum, p) => sum + p.remainingAmount, 0);

  const handleSelectPurchase = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedPurchaseIds([...selectedPurchaseIds, id]);
    } else {
      setSelectedPurchaseIds(selectedPurchaseIds.filter(pid => pid !== id));
    }
  };

  // Auto-calculate amount based on selection if amount is empty or user wants to match selection
  const selectedTotal = useMemo(() => {
    return unpaidPurchases
      .filter(p => selectedPurchaseIds.includes(p.id))
      .reduce((sum, p) => sum + p.remainingAmount, 0);
  }, [selectedPurchaseIds, unpaidPurchases]);

  const handleSetAmountToSelected = () => {
    setAmount(selectedTotal.toFixed(2));
  };

  const handlePayment = () => {
    const payAmount = parseFloat(amount);
    if (isNaN(payAmount) || payAmount <= 0) return;

    makePayment(customerId, payAmount, selectedPurchaseIds.length > 0 ? selectedPurchaseIds : undefined);

    toast({
      title: "Payment Recorded",
      description: `Successfully processed payment of $${payAmount.toFixed(2)}`,
    });

    setOpen(false);
    setAmount("");
    setSelectedPurchaseIds([]);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="default">
            <DollarSign className="w-4 h-4 mr-2" />
            Record Payment
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Record Payment</DialogTitle>
          <DialogDescription>
            Process a payment for this customer. Select specific purchases to pay off or make a general payment.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="flex items-center justify-between bg-muted p-4 rounded-lg">
            <span className="text-sm font-medium">Total Outstanding</span>
            <span className="text-2xl font-bold text-destructive">${totalDebt.toFixed(2)}</span>
          </div>

          <div className="grid gap-2">
            <Label>Payment Amount</Label>
            <div className="flex gap-2">
              <Input 
                type="number" 
                step="0.01" 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00" 
                className="text-lg font-bold"
              />
              {selectedPurchaseIds.length > 0 && (
                <Button variant="outline" onClick={handleSetAmountToSelected}>
                  Set to Selected (${selectedTotal.toFixed(2)})
                </Button>
              )}
            </div>
          </div>

          <div className="border rounded-md">
            <div className="p-3 bg-muted/50 border-b text-sm font-medium flex justify-between">
              <span>Select Purchases to Pay (Optional)</span>
              <span className="text-xs text-muted-foreground">
                {selectedPurchaseIds.length} selected
              </span>
            </div>
            <ScrollArea className="h-[200px] p-2">
              {unpaidPurchases.length === 0 ? (
                <div className="text-center text-muted-foreground py-8 text-sm">
                  No unpaid purchases.
                </div>
              ) : (
                <div className="space-y-2">
                  {unpaidPurchases.map(purchase => (
                    <div key={purchase.id} className="flex items-start space-x-3 p-2 hover:bg-accent rounded-md transition-colors">
                      <Checkbox 
                        id={purchase.id} 
                        checked={selectedPurchaseIds.includes(purchase.id)}
                        onCheckedChange={(checked) => handleSelectPurchase(purchase.id, checked as boolean)}
                      />
                      <div className="grid gap-1.5 leading-none flex-1">
                        <label
                          htmlFor={purchase.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex justify-between w-full"
                        >
                          <span>{purchase.description}</span>
                          <span className="font-bold">${purchase.remainingAmount.toFixed(2)}</span>
                        </label>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(purchase.date), 'MMM d, yyyy')} • Original: ${purchase.amount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handlePayment} disabled={!amount || parseFloat(amount) <= 0}>
            Confirm Payment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
