import { useListVendors, useGetCategorySummary, getGetCategorySummaryQueryKey, getListVendorsQueryKey } from "@/lib/api";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Star, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
export default function Home() {
    const { data: categories, isLoading: isLoadingCategories } = useGetCategorySummary({
        query: { queryKey: getGetCategorySummaryQueryKey() }
    });
    const { data: popularVendors, isLoading: isLoadingVendors } = useListVendors(undefined, { query: { queryKey: getListVendorsQueryKey() } });
    return (<div className="flex flex-col gap-12 pb-12">
      {/* Hero Section */}
      <section className="bg-primary pt-20 pb-24 px-4 rounded-b-[3rem] text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=2070&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
        <div className="container mx-auto max-w-4xl relative z-10 text-center flex flex-col items-center gap-6">
          <Badge variant="secondary" className="bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground border-none">
            Your Neighborhood Super-App
          </Badge>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
            Everything you need,<br /> delivered locally.
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/80 max-w-2xl">
            Book trusted home services and order daily essentials from the best vendors in your community.
          </p>
          
          <div className="w-full max-w-2xl mt-8 relative text-foreground">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"/>
            <Input type="search" placeholder="Search for plumbers, groceries, electricians..." className="w-full pl-12 pr-4 py-6 text-lg rounded-full bg-background shadow-xl border-none focus-visible:ring-4 focus-visible:ring-primary-foreground/30 h-14"/>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Explore Categories</h2>
            <p className="text-muted-foreground mt-1">Find what you're looking for</p>
          </div>
        </div>

        {isLoadingCategories ? (<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (<Skeleton key={i} className="h-32 rounded-2xl"/>))}
          </div>) : (<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories?.map((cat) => (<Link key={cat.category} href={`/category/${cat.category}`}>
                <Card className="hover-elevate cursor-pointer border-none shadow-sm hover:shadow-md transition-all bg-card/50 hover:bg-card">
                  <CardContent className="p-6 flex flex-col items-center text-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl">
                      <div className="font-semibold text-2xl uppercase">{cat.category.charAt(0)}</div>
                    </div>
                    <div>
                      <h3 className="font-semibold capitalize text-sm">{cat.category}</h3>
                      <p className="text-xs text-muted-foreground">{cat.vendorCount} vendors</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>))}
          </div>)}
      </section>

      {/* Popular Vendors */}
      <section className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Popular Right Now</h2>
            <p className="text-muted-foreground mt-1">Top-rated vendors in your area</p>
          </div>
          <Button variant="ghost" className="hidden sm:flex gap-2">
            View all <ArrowRight className="h-4 w-4"/>
          </Button>
        </div>

        {isLoadingVendors ? (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (<Skeleton key={i} className="h-72 rounded-2xl"/>))}
          </div>) : (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularVendors?.slice(0, 6).map((vendor) => (<Link key={vendor.id} href={`/vendor/${vendor.id}`}>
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
                      <h3 className="font-bold text-lg leading-tight line-clamp-1">{vendor.name}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                      {vendor.description}
                    </p>
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/50">
                      <Badge variant="outline" className="capitalize text-xs font-normal">
                        {vendor.category}
                      </Badge>
                      {vendor.location && (<span className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3"/> {vendor.location}
                        </span>)}
                    </div>
                  </CardContent>
                </Card>
              </Link>))}
          </div>)}
      </section>
    </div>);
}
