import { useGetVendorsByCategory, getGetVendorsByCategoryQueryKey } from "@/lib/api";
import { Link, useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
export default function Category() {
    const { category } = useParams();
    const { data: vendors, isLoading } = useGetVendorsByCategory(category || "", { query: { enabled: !!category, queryKey: getGetVendorsByCategoryQueryKey(category || "") } });
    return (<div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4 -ml-4 text-muted-foreground hover:text-foreground">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4"/> Back to Home
          </Link>
        </Button>
        <h1 className="text-4xl font-extrabold capitalize tracking-tight">{category}</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Find the best {category} vendors in your neighborhood
        </p>
      </div>

      {isLoading ? (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (<Skeleton key={i} className="h-72 rounded-2xl"/>))}
        </div>) : vendors?.length === 0 ? (<div className="text-center py-24 bg-muted/30 rounded-3xl border border-dashed">
          <h3 className="text-2xl font-bold mb-2">No vendors found</h3>
          <p className="text-muted-foreground">We couldn't find any {category} vendors in your area right now.</p>
        </div>) : (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors?.map((vendor) => (<Link key={vendor.id} href={`/vendor/${vendor.id}`}>
              <Card className="overflow-hidden hover-elevate cursor-pointer border-border/50 h-full flex flex-col group">
                <div className="h-48 bg-muted relative overflow-hidden">
                  {vendor.imageUrl ? (<img src={vendor.imageUrl} alt={vendor.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"/>) : (<div className="w-full h-full flex items-center justify-center bg-secondary/5 text-secondary/40 transition-transform duration-500 group-hover:scale-105">
                      <span className="font-bold text-4xl uppercase">{vendor.name.charAt(0)}</span>
                    </div>)}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"/>
                  <Badge className="absolute top-4 right-4 bg-background/80 backdrop-blur text-foreground border-none shadow-sm">
                    <Star className="h-3 w-3 fill-primary text-primary mr-1"/>
                    {vendor.rating.toFixed(1)} ({vendor.reviewCount})
                  </Badge>
                </div>
                <CardContent className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-xl leading-tight line-clamp-1">{vendor.name}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                    {vendor.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-auto pt-4 border-t border-border/50">
                    {vendor.tags?.slice(0, 3).map((tag) => (<Badge key={tag} variant="secondary" className="bg-secondary/10 text-xs font-normal">
                        {tag}
                      </Badge>))}
                    {vendor.location && (<span className="text-xs text-muted-foreground flex items-center gap-1 ml-auto">
                        <MapPin className="h-3 w-3"/> {vendor.location}
                      </span>)}
                  </div>
                </CardContent>
              </Card>
            </Link>))}
        </div>)}
    </div>);
}
