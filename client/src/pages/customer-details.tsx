import { useRoute } from "wouter";
import { useStore } from "@/lib/store";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AddPurchaseModal } from "@/components/add-purchase-modal";
import { PaymentModal } from "@/components/payment-modal";
import { format } from "date-fns";
import { ArrowLeft, Phone, StickyNote, Receipt } from "lucide-react";
import { Link } from "wouter";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function CustomerDetails() {
  const [, params] = useRoute("/customers/:id");
  const { customers, purchases, invoices, activeStoreId } = useStore();
  const id = params?.id;

  const customer = customers.find(c => c.id === id);

  if (!customer) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-xl font-bold">Customer not found</h2>
          <Link href="/customers"><Button variant="link">Go back</Button></Link>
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

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <Link href="/customers">
          <Button variant="ghost" className="mb-4 pl-0 hover:bg-transparent hover:text-primary">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Customers
          </Button>
        </Link>
        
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
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {customerInvoices.length === 0 ? (
                     <p className="text-muted-foreground text-sm">No payments recorded yet.</p>
                  ) : (
                    customerInvoices.map(invoice => (
                      <AccordionItem key={invoice.id} value={invoice.id}>
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex justify-between w-full pr-4">
                            <div className="text-left">
                              <p className="font-medium">Payment</p>
                              <p className="text-xs text-muted-foreground">{format(new Date(invoice.date), 'MMM d, yyyy h:mm a')}</p>
                            </div>
                            <span className="font-bold text-emerald-600">+${invoice.paidAmount.toFixed(2)}</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="bg-muted/30 p-3 rounded-md text-sm space-y-2">
                            <p className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">Applied To:</p>
                            {invoice.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between border-b last:border-0 pb-1 last:pb-0">
                                <span>{item.description}</span>
                                <span>${item.paidAmount.toFixed(2)}</span>
                              </div>
                            ))}
                            <div className="flex justify-between font-bold pt-2 border-t">
                              <span>Total Paid</span>
                              <span>${invoice.paidAmount.toFixed(2)}</span>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))
                  )}
                </Accordion>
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
    </Layout>
  );
}
