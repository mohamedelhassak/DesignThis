import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Invoice } from "@/lib/types";
import { Receipt, CheckCircle2 } from "lucide-react";

interface InvoiceModalProps {
  invoice: Invoice | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvoiceModal({ invoice, open, onOpenChange }: InvoiceModalProps) {
  if (!invoice) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            Payment Invoice
          </DialogTitle>
          <DialogDescription>
            Receipt ID: <span className="font-mono text-xs text-foreground">{invoice.id}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Header Stats */}
          <div className="bg-muted/30 p-4 rounded-lg border flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">Payment Date</p>
              <p className="font-medium">{format(new Date(invoice.date), "MMMM d, yyyy")}</p>
              <p className="text-xs text-muted-foreground">{format(new Date(invoice.date), "h:mm a")}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total Paid</p>
              <p className="text-2xl font-bold text-emerald-600">${invoice.paidAmount.toFixed(2)}</p>
            </div>
          </div>

          {/* Items List */}
          <div>
            <h4 className="text-sm font-medium mb-3 uppercase tracking-wider text-muted-foreground">Payment Breakdown</h4>
            <div className="space-y-3">
              {invoice.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center border-b pb-3 last:border-0 last:pb-0">
                  <div className="grid gap-0.5">
                    <span className="font-medium text-sm">{item.description}</span>
                    <span className="text-xs text-muted-foreground">
                      Purchase ID: {item.purchaseId}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm">${item.paidAmount.toFixed(2)}</span>
                    <div className="flex justify-end mt-1">
                      <Badge variant="secondary" className="text-[10px] h-4 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                        PAID
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Summary */}
          <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100 flex items-center gap-3 text-emerald-800">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <p className="text-sm">
              This payment of <strong>${invoice.paidAmount.toFixed(2)}</strong> has been successfully processed and applied to {invoice.items.length} item{invoice.items.length !== 1 ? 's' : ''}.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
