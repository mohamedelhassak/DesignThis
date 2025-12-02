import Layout from "@/components/layout";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { User, Store, Lock, Mail, Store as StoreIcon } from "lucide-react";
import { StoreModal } from "@/components/store-modal";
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

export default function Settings() {
  const { user, stores, activeStoreId, updateStore, deleteStore } = useStore();
  const { toast } = useToast();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: "Profile Updated", description: "Your changes have been saved successfully." });
  };

  const handleDeleteStore = (id: string) => {
    deleteStore(id);
    toast({ title: "Store Deleted", description: "Store has been removed." });
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your account and store preferences.</p>
      </div>

      <Tabs defaultValue="profile" className="w-full max-w-4xl">
        <TabsList className="mb-6">
          <TabsTrigger value="profile">Profile & Account</TabsTrigger>
          <TabsTrigger value="stores">Store Management</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your personal details.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid gap-2">
                    <Label>Full Name</Label>
                    <div className="relative">
                        <User className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input defaultValue={user?.name} className="pl-9" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label>Phone Number</Label>
                    <Input defaultValue={user?.phone} />
                  </div>
                  <Button type="submit">Save Changes</Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security</CardTitle>
                <CardDescription>Manage your password and email.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label>Email Address</Label>
                  <div className="flex gap-2">
                     <div className="relative flex-1">
                        <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input defaultValue={user?.email} className="pl-9" disabled />
                     </div>
                     <Button variant="outline">Change Email</Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Email verification will be required to change address.</p>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                    <Label>Password</Label>
                    <Button variant="outline" className="w-full justify-start">
                        <Lock className="w-4 h-4 mr-2" />
                        Change Password
                    </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="stores">
          <Card>
            <CardHeader>
                <CardTitle>My Stores</CardTitle>
                <CardDescription>Manage your store locations.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {stores.map(store => (
                        <div key={store.id} className="flex items-center justify-between border p-4 rounded-lg bg-card">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                                    <StoreIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-medium flex items-center gap-2">
                                      {store.name}
                                      {activeStoreId === store.id && (
                                          <Badge variant="secondary" className="text-[10px] h-5">Active</Badge>
                                      )}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">{store.address || "No address provided"}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <StoreModal storeId={store.id} />
                                
                                {stores.length > 1 && (
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">Delete</Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Delete Store?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          This will permanently delete "{store.name}" and all associated data. This action cannot be undone.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteStore(store.id)} className="bg-destructive text-destructive-foreground">
                                          Delete
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                )}
                            </div>
                        </div>
                    ))}
                    
                    <StoreModal />
                </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}
