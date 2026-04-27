import { useListProducts, getListProductsQueryKey, useGetVendor, getGetVendorQueryKey, useAddToCart } from "@/lib/api";
import { useParams, Link, useLocation } from "wouter";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ShoppingCart, Plus } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
export default function Shop() {
    const { vendorId: idParam } = useParams();
    const vendorId = idParam || "";
    const { toast } = useToast();
    const { isAuthenticated } = useAuth();
    const [, setLocation] = useLocation();
    const { data: vendor, isLoading: isLoadingVendor } = useGetVendor(vendorId, {
        query: { enabled: !!vendorId, queryKey: getGetVendorQueryKey(vendorId) }
    });
    const { data: products, isLoading: isLoadingProducts } = useListProducts({ vendorId }, { query: { enabled: !!vendorId, queryKey: getListProductsQueryKey({ vendorId }) } });
    const addToCartMutation = useAddToCart();
    const handleAddToCart = (productId) => {
        if (!isAuthenticated) {
            toast({
                title: "Login required",
                description: "Please login to add items to your cart.",
            });
            setLocation(`/login?redirect=/shop/${encodeURIComponent(vendorId)}`);
            return;
        }
        addToCartMutation.mutate({ data: { productId, quantity: 1 } }, {
            onSuccess: () => {
                toast({
                    title: "Added to cart",
                    description: "Item has been added to your cart successfully.",
                });
            },
            onError: (error) => {
                toast({
                    variant: "destructive",
                    title: "Failed to add item",
                    description: error.message || "Something went wrong.",
                });
            }
        });
    };
    if (isLoadingVendor) {
        return <div className="container mx-auto p-8"><Skeleton className="h-40 w-full"/></div>;
    }
    return (<div className="pb-24">
      {/* Shop Header */}
      <div className="bg-primary/5 py-12 border-b">
        <div className="container mx-auto px-4 max-w-6xl">
          <Button variant="ghost" asChild className="mb-6 -ml-4">
            <Link href={`/vendor/${vendorId}`}>
              <ArrowLeft className="mr-2 h-4 w-4"/> Back to Vendor
            </Link>
          </Button>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <Badge className="mb-3 capitalize bg-primary/10 text-primary hover:bg-primary/20 border-none">
                {vendor?.category || 'Shop'}
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight">{vendor?.name} Shop</h1>
              <p className="text-muted-foreground mt-2 max-w-2xl">{vendor?.description}</p>
            </div>
            <Button size="lg" asChild className="gap-2">
              <Link href="/cart">
                <ShoppingCart className="h-5 w-5"/> View Cart
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <h2 className="text-2xl font-bold mb-8">All Products</h2>

        {isLoadingProducts ? (<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (<Skeleton key={i} className="h-80 rounded-xl"/>))}
          </div>) : products?.length === 0 ? (<div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed">
            <ShoppingCart className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4"/>
            <h3 className="text-xl font-bold mb-2">No products found</h3>
            <p className="text-muted-foreground">This vendor hasn't added any products yet.</p>
          </div>) : (<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products?.map((product) => (<Card key={product.id} className="flex flex-col h-full overflow-hidden border-border/50 hover:shadow-md transition-shadow">
                <div className="aspect-square bg-muted p-4 flex items-center justify-center relative">
                  {product.imageUrl ? (<img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain mix-blend-multiply"/>) : (<div className="w-32 h-32 rounded-full bg-secondary/10 flex items-center justify-center">
                      <ShoppingCart className="h-12 w-12 text-secondary/30"/>
                    </div>)}
                  {!product.inStock && (<div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] flex items-center justify-center">
                      <Badge variant="destructive" className="font-bold uppercase tracking-wider">Out of Stock</Badge>
                    </div>)}
                </div>
                <CardContent className="p-4 flex-1 flex flex-col">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h3 className="font-semibold leading-tight">{product.name}</h3>
                    <span className="font-bold whitespace-nowrap">${product.price.toFixed(2)}</span>
                  </div>
                  {product.description && (<p className="text-sm text-muted-foreground line-clamp-2 mt-1">{product.description}</p>)}
                  {product.unit && (<span className="text-xs text-muted-foreground mt-auto pt-2">{product.unit}</span>)}
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button className="w-full gap-2" disabled={!product.inStock || addToCartMutation.isPending} onClick={() => handleAddToCart(product.id)}>
                    <Plus className="h-4 w-4"/> Add to Cart
                  </Button>
                </CardFooter>
              </Card>))}
          </div>)}
      </div>
    </div>);
}
