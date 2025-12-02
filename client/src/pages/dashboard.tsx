import Layout from "@/components/layout";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DollarSign, ShoppingCart, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { customers, purchases, invoices, activeStoreId } = useStore();
  
  // Filter data for active store
  const storeCustomers = customers.filter(c => c.storeIds.includes(activeStoreId || ''));
  const storePurchases = purchases.filter(p => p.storeId === activeStoreId);
  
  const totalDebt = storePurchases
    .filter(p => p.status !== 'paid')
    .reduce((sum, p) => sum + p.remainingAmount, 0);
    
  const totalRevenue = invoices
    .filter(i => i.storeId === activeStoreId)
    .reduce((sum, i) => sum + i.paidAmount, 0);

  const recentPurchases = [...storePurchases]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your store performance</p>
        </div>
        <Button>+ New Sale</Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{storeCustomers.length}</div>
            <p className="text-xs text-muted-foreground">+2 from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Debt</CardTitle>
            <TrendingUp className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">${totalDebt.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Needs attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Sales</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{storePurchases.length}</div>
            <p className="text-xs text-muted-foreground">Lifetime sales</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Purchases</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentPurchases.length === 0 ? (
                <p className="text-muted-foreground text-sm">No purchases yet.</p>
              ) : (
                recentPurchases.map(purchase => {
                  const customer = customers.find(c => c.id === purchase.customerId);
                  return (
                    <div key={purchase.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                      <div>
                        <p className="font-medium text-sm">{customer?.name || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground">{purchase.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-sm">${purchase.amount.toFixed(2)}</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                          purchase.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                          purchase.status === 'partial' ? 'bg-amber-100 text-amber-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {purchase.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card>
           <CardHeader>
             <CardTitle>Quick Actions</CardTitle>
           </CardHeader>
           <CardContent className="grid grid-cols-2 gap-4">
             <Button variant="outline" className="h-24 flex flex-col items-center justify-center gap-2 hover:border-primary hover:text-primary">
               <Users className="h-6 w-6" />
               Add Customer
             </Button>
             <Button variant="outline" className="h-24 flex flex-col items-center justify-center gap-2 hover:border-primary hover:text-primary">
               <ShoppingCart className="h-6 w-6" />
               New Purchase
             </Button>
             <Button variant="outline" className="h-24 flex flex-col items-center justify-center gap-2 hover:border-primary hover:text-primary">
               <DollarSign className="h-6 w-6" />
               Record Payment
             </Button>
             <Button variant="outline" className="h-24 flex flex-col items-center justify-center gap-2 hover:border-primary hover:text-primary">
               <TrendingUp className="h-6 w-6" />
               View Reports
             </Button>
           </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
