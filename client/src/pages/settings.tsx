import Layout from "@/components/layout";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge"; // Added import
import { useToast } from "@/hooks/use-toast";
import { User, Store, Lock, Mail } from "lucide-react";

export default function Settings() {
  const { user, stores, activeStoreId, addStore } = useStore();
  const { toast } = useToast();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: "Profile Updated", description: "Your changes have been saved successfully." });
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
                        <div key={store.id} className="flex items-center justify-between border p-4 rounded-lg">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                                    <Store className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-medium">{store.name}</h3>
                                    <p className="text-sm text-muted-foreground">{store.address}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm">Edit</Button>
                                {activeStoreId === store.id && (
                                    <Badge>Active</Badge>
                                )}
                            </div>
                        </div>
                    ))}
                    
                    <Button className="w-full border-dashed border-2" variant="ghost">
                        + Add New Store
                    </Button>
                </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}
