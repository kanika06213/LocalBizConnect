import { useListMyOrders, getListMyOrdersQueryKey } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, Clock, MapPin, CheckCircle2, ShoppingBag } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
const orderStatusConfig = {
    placed: { color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-500", icon: Clock, label: "Order Placed" },
    processing: { color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500", icon: Package, label: "Processing" },
    out_for_delivery: { color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-500", icon: MapPin, label: "Out for Delivery" },
    delivered: { color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500", icon: CheckCircle2, label: "Delivered" },
    cancelled: { color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500", icon: Clock, label: "Cancelled" },
};
export default function Orders() {
    const { isAuthenticated } = useAuth();
    const [, setLocation] = useLocation();
    useEffect(() => {
        if (!isAuthenticated) {
            setLocation("/login");
        }
    }, [isAuthenticated, setLocation]);
    const { data: orders, isLoading } = useListMyOrders({
        query: { enabled: isAuthenticated, queryKey: getListMyOrdersQueryKey() }
    });
    if (!isAuthenticated)
        return null;
    return (<div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Order History</h1>
        <p className="text-muted-foreground mt-2">Track and view your past product orders</p>
      </div>

      {isLoading ? (<div className="space-y-6">
          {[1, 2, 3].map((i) => (<Skeleton key={i} className="h-64 w-full rounded-2xl"/>))}
        </div>) : orders?.length === 0 ? (<div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed">
          <ShoppingBag className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4"/>
          <h3 className="text-xl font-bold mb-2">No orders yet</h3>
          <p className="text-muted-foreground mb-6">You haven't bought any products yet.</p>
          <Button asChild>
            <Link href="/">Start Shopping</Link>
          </Button>
        </div>) : (<div className="space-y-6">
          {orders?.map((order) => {
                const statusConfig = orderStatusConfig[order.status] || orderStatusConfig.placed;
                const StatusIcon = statusConfig.icon;
                return (<Card key={order.id} className="border-border/50 overflow-hidden">
                <div className="bg-muted/30 p-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${statusConfig.color}`}>
                      <StatusIcon className="h-5 w-5"/>
                    </div>
                    <div>
                      <h3 className="font-bold">Order #{order.id}</h3>
                      <p className="text-xs text-muted-foreground">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Recent'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={`${statusConfig.color} border-none shadow-none px-3 py-1 text-sm`}>
                      {statusConfig.label}
                    </Badge>
                  </div>
                </div>
                
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {order.items.map((item, idx) => (<div key={`${order.id}-${item.productId}-${idx}`} className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="h-6 w-6 rounded-full flex items-center justify-center p-0">
                            {item.quantity}
                          </Badge>
                          <span className="font-medium">{item.productName}</span>
                        </div>
                        <span className="text-muted-foreground">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>))}
                  </div>
                  
                  <Separator className="my-6"/>
                  
                  <div className="flex flex-col sm:flex-row justify-between gap-4 bg-primary/5 p-4 rounded-xl">
                    <div>
                      <span className="text-xs text-muted-foreground block mb-1 uppercase tracking-wider font-semibold">Delivery To</span>
                      <p className="text-sm font-medium">{order.deliveryAddress}</p>
                    </div>
                    <div className="sm:text-right">
                      <span className="text-xs text-muted-foreground block mb-1 uppercase tracking-wider font-semibold">Order Total</span>
                      <p className="text-2xl font-bold text-primary">${order.total.toFixed(2)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>);
            })}
        </div>)}
    </div>);
}
