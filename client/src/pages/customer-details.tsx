import { useRoute, useLocation } from "wouter";
import { useStore } from "@/lib/store";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AddPurchaseModal } from "@/components/add-purchase-modal";
import { PaymentModal } from "@/components/payment-modal";
import { InvoiceModal } from "@/components/invoice-modal";
import { format } from "date-fns";
import { ArrowLeft, Phone, StickyNote, Receipt, Trash2, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { Invoice } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function CustomerDetails() {
  const [, params] = useRoute("/customers/:id");
  const [, setLocation] = useLocation();
  const { customers, purchases, invoices, activeStoreId, deleteCustomer } = useStore();
  const { toast } = useToast();
  const id = params?.id;

  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  const customer = customers.find(c => c.id === id);

  if (!customer) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-xl font-bold">Customer not found</h2>
          <Button variant="link" asChild>
            <Link href="/customers">Go back</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const customerPurchases = purchases
    .filter(p => p.customerId === customer.id && p.storeId === activeStoreId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const activeDebts = customerPurchases.filter(p => p.status !== 'paid');
  const paidHistory = customerPurchases.filter(p => p.status === 'paid');
  
  const customerInvoices = invoices
    .filter(i => i.customerId === customer.id && i.storeId === activeStoreId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalDebt = activeDebts.reduce((sum, p) => sum + p.remainingAmount, 0);

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setInvoiceModalOpen(true);
  };

  const handleDeleteCustomer = () => {
    const result = deleteCustomer(customer.id);
    if (result.success) {
      toast({ title: "Customer Deleted", description: "Customer profile removed successfully." });
      setLocation("/customers");
    } else {
      toast({ 
        variant: "destructive", 
        title: "Cannot Delete Customer", 
        description: result.error 
      });
    }
  };

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <Button variant="ghost" className="pl-0 hover:bg-transparent hover:text-primary" asChild>
            <Link href="/customers">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Customers
            </Link>
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Customer
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the customer profile.
                  {totalDebt > 0 && (
                    <div className="flex items-center gap-2 mt-4 p-3 bg-destructive/10 text-destructive rounded-md font-medium">
                      <AlertTriangle className="w-4 h-4" />
                      Warning: This customer has outstanding debt of ${totalDebt.toFixed(2)}. You cannot delete them until this is cleared.
                    </div>
                  )}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteCustomer} className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={totalDebt > 0}>
                  Delete Customer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              {customer.name}
              <Badge variant="outline" className="text-base font-normal font-mono">
                {customer.customerCode}
              </Badge>
            </h1>
            <div className="flex items-center gap-4 text-muted-foreground mt-2">
              <span className="flex items-center gap-1 text-sm">
                <Phone className="w-4 h-4" /> {customer.phone}
              </span>
              {customer.notes && (
                <span className="flex items-center gap-1 text-sm">
                  <StickyNote className="w-4 h-4" /> {customer.notes}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right mr-4 hidden md:block">
              <div className="text-sm text-muted-foreground">Current Balance</div>
              <div className={`text-2xl font-bold ${totalDebt > 0 ? 'text-destructive' : 'text-emerald-600'}`}>
                ${totalDebt.toFixed(2)}
              </div>
            </div>
            <AddPurchaseModal customerId={customer.id} storeId={activeStoreId!} />
            <PaymentModal customerId={customer.id} storeId={activeStoreId!} />
          </div>
        </div>
      </div>

      {/* Content */}
      <Tabs defaultValue="debts" className="w-full">
        <TabsList className="grid w-full md:w-[400px] grid-cols-2">
          <TabsTrigger value="debts">Active Debts</TabsTrigger>
          <TabsTrigger value="history">Payment History</TabsTrigger>
        </TabsList>

        <TabsContent value="debts" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Outstanding Purchases</CardTitle>
              <CardDescription>List of unpaid or partially paid items.</CardDescription>
            </CardHeader>
            <CardContent>
              {activeDebts.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Receipt className="w-6 h-6" />
                  </div>
                  <p className="font-medium text-lg text-emerald-700">All settled up!</p>
                  <p>This customer has no outstanding debts.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeDebts.map(purchase => (
                    <div key={purchase.id} className="flex items-center justify-between border p-4 rounded-lg hover:bg-muted/30 transition-colors">
                      <div className="grid gap-1">
                        <p className="font-bold">{purchase.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(purchase.date), 'MMM d, yyyy')} • Original: ${purchase.amount.toFixed(2)}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">${purchase.remainingAmount.toFixed(2)}</div>
                        <Badge variant={purchase.status === 'partial' ? 'secondary' : 'destructive'}>
                          {purchase.status.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Invoices / Payments */}
             <Card>
              <CardHeader>
                <CardTitle>Payment Records (Invoices)</CardTitle>
                <CardDescription>Click on a card to view full invoice details.</CardDescription>
              </CardHeader>
              <CardContent>
                  {customerInvoices.length === 0 ? (
                     <p className="text-muted-foreground text-sm">No payments recorded yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {customerInvoices.map(invoice => (
                        <div 
                          key={invoice.id} 
                          onClick={() => handleViewInvoice(invoice)}
                          className="flex justify-between items-center p-4 border rounded-lg cursor-pointer hover:bg-muted hover:border-primary/50 transition-all group"
                        >
                          <div className="text-left">
                            <p className="font-medium group-hover:text-primary transition-colors">Payment</p>
                            <p className="text-xs text-muted-foreground">{format(new Date(invoice.date), 'MMM d, yyyy h:mm a')}</p>
                          </div>
                          <div className="flex items-center gap-3">
                             <div className="text-right">
                               <p className="font-bold text-emerald-600">+${invoice.paidAmount.toFixed(2)}</p>
                               <p className="text-[10px] text-muted-foreground">{invoice.items.length} items</p>
                             </div>
                             <Receipt className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
              </CardContent>
            </Card>

            {/* Paid Items History */}
            <Card>
              <CardHeader>
                <CardTitle>Fully Paid Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {paidHistory.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No fully paid items.</p>
                  ) : (
                    paidHistory.map(purchase => (
                      <div key={purchase.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                        <div>
                          <p className="font-medium text-sm line-through text-muted-foreground">{purchase.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(purchase.date), 'MMM d, yyyy')}
                          </p>
                        </div>
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">PAID</Badge>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <InvoiceModal 
        invoice={selectedInvoice} 
        open={invoiceModalOpen} 
        onOpenChange={setInvoiceModalOpen} 
      />
    </Layout>
  );
}
