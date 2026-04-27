import { useGetCart, getGetCartQueryKey, useRemoveFromCart, useClearCart, useCreateOrder } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
const checkoutSchema = z.object({
    deliveryAddress: z.string().min(5, "Please provide a complete delivery address"),
    notes: z.string().optional(),
});
export default function Cart() {
    const { isAuthenticated } = useAuth();
    const [location, setLocation] = useLocation();
    const { toast } = useToast();
    const queryClient = useQueryClient();
    useEffect(() => {
        if (!isAuthenticated) {
            setLocation("/login");
        }
    }, [isAuthenticated, setLocation]);
    const { data: cart, isLoading } = useGetCart({
        query: { enabled: isAuthenticated, queryKey: getGetCartQueryKey() }
    });
    const removeFromCart = useRemoveFromCart();
    const clearCart = useClearCart();
    const createOrder = useCreateOrder();
    const form = useForm({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            deliveryAddress: "",
            notes: "",
        },
    });
    const handleRemove = (productId) => {
        removeFromCart.mutate({ productId }, {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
                toast({ description: "Item removed from cart." });
            }
        });
    };
    const handleClear = () => {
        clearCart.mutate(undefined, {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
                toast({ description: "Cart cleared." });
            }
        });
    };
    const onCheckout = (data) => {
        if (!cart || cart.items.length === 0)
            return;
        createOrder.mutate({ data }, {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
                toast({
                    title: "Order placed successfully!",
                    description: "You can track your order in the Orders section.",
                });
                setLocation("/orders");
            },
            onError: (error) => {
                toast({
                    variant: "destructive",
                    title: "Checkout failed",
                    description: error.message || "Please try again.",
                });
            }
        });
    };
    if (!isAuthenticated)
        return null;
    if (isLoading) {
        return (<div className="container mx-auto px-4 py-8 max-w-5xl">
        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-32 w-full"/>
            <Skeleton className="h-32 w-full"/>
          </div>
          <div className="lg:col-span-1">
            <Skeleton className="h-64 w-full"/>
          </div>
        </div>
      </div>);
    }
    const isEmpty = !cart || cart.items.length === 0;
    return (<div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-end justify-between mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Shopping Cart</h1>
        {!isEmpty && (<Button variant="ghost" className="text-muted-foreground" onClick={handleClear} disabled={clearCart.isPending}>
            Clear Cart
          </Button>)}
      </div>

      {isEmpty ? (<div className="text-center py-24 bg-muted/30 rounded-3xl border border-dashed flex flex-col items-center">
          <ShoppingCart className="h-16 w-16 text-muted-foreground/30 mb-6"/>
          <h3 className="text-2xl font-bold mb-2">Your cart is empty</h3>
          <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your cart yet.</p>
          <Button size="lg" asChild>
            <Link href="/">Start Shopping</Link>
          </Button>
        </div>) : (<div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => (<Card key={item.product.id} className="border-border/50">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-20 w-20 bg-muted rounded-md flex-shrink-0 flex items-center justify-center p-2">
                    {item.product.imageUrl ? (<img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-contain mix-blend-multiply"/>) : (<ShoppingCart className="h-8 w-8 text-muted-foreground/30"/>)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-lg truncate">{item.product.name}</h4>
                    <p className="text-sm text-muted-foreground">${item.product.price.toFixed(2)} each</p>
                    <div className="mt-2 font-medium">Qty: {item.quantity}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg mb-2">${(item.product.price * item.quantity).toFixed(2)}</div>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleRemove(item.product.id)} disabled={removeFromCart.isPending}>
                      <Trash2 className="h-4 w-4"/>
                    </Button>
                  </div>
                </CardContent>
              </Card>))}
          </div>

          <div className="lg:col-span-1 sticky top-24">
            <Card className="border-border/50 shadow-xl bg-primary/5">
              <CardContent className="p-6">
                <h3 className="font-bold text-xl mb-4">Order Summary</h3>
                <div className="space-y-3 mb-6 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Items ({cart.itemCount})</span>
                    <span className="font-medium">${cart.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery Fee</span>
                    <span className="font-medium text-green-600">Free</span>
                  </div>
                  <Separator className="my-4"/>
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary">${cart.total.toFixed(2)}</span>
                  </div>
                </div>

                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onCheckout)} className="space-y-4">
                    <FormField control={form.control} name="deliveryAddress" render={({ field }) => (<FormItem>
                          <FormLabel>Delivery Address</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Full street address..." className="resize-none" {...field}/>
                          </FormControl>
                          <FormMessage />
                        </FormItem>)}/>
                    <FormField control={form.control} name="notes" render={({ field }) => (<FormItem>
                          <FormLabel>Delivery Notes <span className="text-muted-foreground font-normal">(Optional)</span></FormLabel>
                          <FormControl>
                            <Textarea placeholder="Gate code, drop-off instructions..." className="resize-none h-16" {...field}/>
                          </FormControl>
                          <FormMessage />
                        </FormItem>)}/>
                    <Button type="submit" size="lg" className="w-full mt-6 gap-2 h-14 text-base" disabled={createOrder.isPending}>
                      Place Order <ArrowRight className="h-5 w-5"/>
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>)}
    </div>);
}
