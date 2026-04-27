import { useGetVendor, getGetVendorQueryKey } from "@/lib/api";
import { useParams, Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, ArrowLeft, Clock, Calendar, ShoppingBag } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
export default function VendorDetail() {
    const { id } = useParams();
    const vendorId = id || "";
    const { data: vendor, isLoading } = useGetVendor(vendorId, {
        query: { enabled: !!vendorId, queryKey: getGetVendorQueryKey(vendorId) }
    });
    if (isLoading) {
        return (<div className="container mx-auto px-4 py-8 max-w-4xl">
        <Skeleton className="h-64 w-full rounded-3xl mb-8"/>
        <div className="space-y-4">
          <Skeleton className="h-10 w-1/2"/>
          <Skeleton className="h-6 w-1/4"/>
          <Skeleton className="h-24 w-full"/>
        </div>
      </div>);
    }
    if (!vendor) {
        return (<div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold">Vendor not found</h2>
        <Button asChild className="mt-4">
          <Link href="/">Return Home</Link>
        </Button>
      </div>);
    }
    const isService = vendor.categoryType === "service";
    return (<div className="pb-24">
      {/* Hero Header */}
      <div className="relative h-64 md:h-80 w-full bg-muted">
        {vendor.imageUrl ? (<img src={vendor.imageUrl} alt={vendor.name} className="w-full h-full object-cover"/>) : (<div className="w-full h-full flex items-center justify-center bg-secondary/10">
            <span className="text-6xl font-bold text-secondary/30 uppercase">{vendor.name.charAt(0)}</span>
          </div>)}
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent"/>
        <Button variant="outline" size="icon" asChild className="absolute top-4 left-4 bg-background/50 backdrop-blur border-none hover:bg-background/80">
          <Link href={`/category/${vendor.category}`}>
            <ArrowLeft className="h-5 w-5"/>
          </Link>
        </Button>
      </div>

      <div className="container mx-auto px-4 max-w-4xl -mt-16 relative z-10">
        <Card className="border-none shadow-xl">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="space-y-4 flex-1">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <Badge variant="secondary" className="capitalize px-3 py-1 bg-primary/10 text-primary">
                      {vendor.category}
                    </Badge>
                    <div className="flex items-center text-sm font-medium">
                      <Star className="h-4 w-4 fill-primary text-primary mr-1"/>
                      {vendor.rating.toFixed(1)} ({vendor.reviewCount} reviews)
                    </div>
                  </div>
                  <h1 className="text-4xl font-extrabold tracking-tight">{vendor.name}</h1>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {vendor.location && (<div className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4"/> {vendor.location}
                    </div>)}
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4"/>
                    <span className={vendor.isAvailable ? "text-green-600 font-medium" : "text-destructive font-medium"}>
                      {vendor.isAvailable ? "Available Now" : "Currently Unavailable"}
                    </span>
                  </div>
                </div>

                <p className="text-lg leading-relaxed pt-2">
                  {vendor.description}
                </p>

                {vendor.tags && vendor.tags.length > 0 && (<div className="flex flex-wrap gap-2 pt-2">
                    {vendor.tags.map(tag => (<Badge key={tag} variant="outline" className="text-xs font-normal bg-muted/50">
                        {tag}
                      </Badge>))}
                  </div>)}
              </div>

              <div className="w-full md:w-auto flex flex-col gap-3 min-w-[200px]">
                {isService ? (<Button size="lg" className="w-full text-base h-14" asChild disabled={!vendor.isAvailable}>
                    <Link href={`/booking?vendorId=${vendor.id}`}>
                      <Calendar className="mr-2 h-5 w-5"/> Book Service
                    </Link>
                  </Button>) : (<Button size="lg" className="w-full text-base h-14" asChild disabled={!vendor.isAvailable}>
                    <Link href={`/shop/${vendor.id}`}>
                      <ShoppingBag className="mr-2 h-5 w-5"/> Shop Products
                    </Link>
                  </Button>)}
                {!vendor.isAvailable && (<p className="text-xs text-center text-muted-foreground">
                    This vendor is not accepting new orders right now.
                  </p>)}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>);
}
