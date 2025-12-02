import { useRoute, Link } from "wouter";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  LogOut, 
  ShoppingBag, 
  CreditCard, 
  Calendar, 
  Store,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function CustomerPortal() {
  const [, params] = useRoute("/portal/:id");
  const { customers, purchases, invoices, stores } = useStore();
  const id = params?.id;

  const customer = customers.find(c => c.id === id);

  if (!customer) {
    return <div className="p-8 text-center">Access Denied. Customer not found.</div>;
  }

  // Get all purchases across all stores for this customer
  const allPurchases = purchases
    .filter(p => p.customerId === customer.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const allInvoices = invoices
    .filter(i => i.customerId === customer.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalDebt = allPurchases
    .filter(p => p.status !== 'paid')
    .reduce((sum, p) => sum + p.remainingAmount, 0);

  return (
    <div className="min-h-screen bg-muted/10">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-bold text-lg">
            <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center">
              C
            </div>
            Portal
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium hidden sm:inline-block">Hello, {customer.name}</span>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/portal-login">
                <LogOut className="w-4 h-4 mr-2" />
                Exit
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
        {/* Overview Card */}
        <Card className="bg-primary text-primary-foreground border-none shadow-xl overflow-hidden relative">
           {/* Decorative elements */}
           <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
           
           <CardContent className="pt-6 relative z-10">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
               <div>
                 <p className="text-primary-foreground/80 text-sm font-medium mb-1">Total Outstanding Balance</p>
                 <h2 className="text-4xl font-display font-bold tracking-tight">
                   ${totalDebt.toFixed(2)}
                 </h2>
                 {totalDebt > 0 ? (
                   <div className="flex items-center gap-2 mt-2 text-primary-foreground/90 bg-white/10 px-3 py-1 rounded-full w-fit text-sm">
                     <AlertCircle className="w-4 h-4" />
                     <span>You have unpaid items</span>
                   </div>
                 ) : (
                   <div className="flex items-center gap-2 mt-2 text-emerald-200 bg-emerald-900/20 px-3 py-1 rounded-full w-fit text-sm border border-emerald-500/30">
                     <CheckCircle2 className="w-4 h-4" />
                     <span>All caught up! Great job.</span>
                   </div>
                 )}
               </div>
               
               <div className="flex gap-3">
                  <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                    <div className="text-xs text-primary-foreground/70 uppercase tracking-wider mb-1">Active Stores</div>
                    <div className="font-bold text-xl flex items-center gap-2">
                      <Store className="w-5 h-5" />
                      {customer.storeIds.length}
                    </div>
                  </div>
                  <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                    <div className="text-xs text-primary-foreground/70 uppercase tracking-wider mb-1">Purchases</div>
                    <div className="font-bold text-xl flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5" />
                      {allPurchases.length}
                    </div>
                  </div>
               </div>
             </div>
           </CardContent>
        </Card>

        {/* Main Content */}
        <Tabs defaultValue="purchases" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="purchases">Purchase History</TabsTrigger>
            <TabsTrigger value="payments">Payment Records</TabsTrigger>
          </TabsList>
          
          <TabsContent value="purchases">
            <div className="space-y-4">
              {allPurchases.map((purchase) => {
                const store = stores.find(s => s.id === purchase.storeId);
                return (
                  <Card key={purchase.id} className="overflow-hidden">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 gap-4">
                      <div className="flex items-start gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                          purchase.status === 'paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                          <ShoppingBag className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-base">{purchase.description}</h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <Store className="w-3 h-3" /> {store?.name} • {format(new Date(purchase.date), 'MMM d, yyyy')}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-left sm:text-right w-full sm:w-auto flex flex-row sm:flex-col justify-between items-center sm:items-end">
                        <div>
                          <div className="font-bold text-lg">${purchase.amount.toFixed(2)}</div>
                          {purchase.remainingAmount > 0 && (
                            <p className="text-xs text-destructive font-medium">
                              ${purchase.remainingAmount.toFixed(2)} remaining
                            </p>
                          )}
                        </div>
                        <Badge variant={purchase.status === 'paid' ? 'default' : purchase.status === 'partial' ? 'secondary' : 'destructive'} className={purchase.status === 'paid' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}>
                          {purchase.status.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
          
          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <CardTitle>Payment Receipts</CardTitle>
                <CardDescription>Record of all your payments across stores.</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {allInvoices.map(invoice => {
                    const store = stores.find(s => s.id === invoice.storeId);
                    return (
                      <AccordionItem key={invoice.id} value={invoice.id}>
                        <AccordionTrigger className="hover:no-underline px-2">
                          <div className="flex justify-between w-full pr-4 items-center">
                            <div className="flex items-center gap-3 text-left">
                              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                <CheckCircle2 className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="font-medium">${invoice.paidAmount.toFixed(2)} Paid</p>
                                <p className="text-xs text-muted-foreground">{store?.name} • {format(new Date(invoice.date), 'MMM d, yyyy')}</p>
                              </div>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-4 pb-4">
                          <div className="bg-muted/50 p-4 rounded-lg mt-2 text-sm space-y-3 border">
                            <div className="flex justify-between items-center pb-2 border-b">
                                <span className="font-medium">Receipt ID</span>
                                <span className="font-mono text-xs">{invoice.id}</span>
                            </div>
                            <div>
                                <p className="font-medium mb-2 text-muted-foreground text-xs uppercase tracking-wider">Items Paid</p>
                                <div className="space-y-2">
                                    {invoice.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between">
                                            <span>{item.description}</span>
                                            <span className="font-medium">${item.paidAmount.toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="pt-2 border-t flex justify-between font-bold text-base">
                                <span>Total Paid</span>
                                <span>${invoice.paidAmount.toFixed(2)}</span>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
