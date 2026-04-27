import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetCategorySummaryQueryKey,
  getGetVendorQueryKey,
  getGetVendorsByCategoryQueryKey,
  getListProductsQueryKey,
  getListVendorsQueryKey,
  useCreateVendorProduct,
  useGetCategorySummary,
  useGetMe,
  useGetMyProducts,
  useGetMyVendor,
  useUpsertMyVendor,
  getGetMyProductsQueryKey,
  getGetMyVendorQueryKey,
} from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, ExternalLink, PackagePlus, Store, Wrench } from "lucide-react";

const emptyListingForm = {
  name: "",
  category: "",
  description: "",
  imageUrl: "",
  location: "",
  priceRange: "",
  tags: "",
  isAvailable: true,
};

const emptyProductForm = {
  name: "",
  price: "",
  description: "",
  imageUrl: "",
  unit: "",
  inStock: true,
};

function buildListingForm(vendor) {
  return {
    name: vendor?.name || "",
    category: vendor?.category || "",
    description: vendor?.description || "",
    imageUrl: vendor?.imageUrl || "",
    location: vendor?.location || "",
    priceRange: vendor?.priceRange || "",
    tags: vendor?.tags?.join(", ") || "",
    isAvailable: vendor?.isAvailable ?? true,
  };
}

export default function VendorDashboard() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: user, isLoading: isLoadingUser } = useGetMe({
    query: { enabled: isAuthenticated },
  });
  const { data: categories, isLoading: isLoadingCategories } = useGetCategorySummary({
    query: {
      enabled: isAuthenticated,
      queryKey: getGetCategorySummaryQueryKey(),
    },
  });
  const { data: myVendor, isLoading: isLoadingVendor } = useGetMyVendor({
    query: {
      enabled: isAuthenticated && user?.role === "vendor",
      queryKey: getGetMyVendorQueryKey(),
    },
  });
  const { data: myProducts, isLoading: isLoadingProducts } = useGetMyProducts({
    query: {
      enabled: isAuthenticated && user?.role === "vendor",
      queryKey: getGetMyProductsQueryKey(),
    },
  });
  const upsertMyVendor = useUpsertMyVendor();
  const createVendorProduct = useCreateVendorProduct();
  const [listingForm, setListingForm] = useState(emptyListingForm);
  const [productForm, setProductForm] = useState(emptyProductForm);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login?redirect=/vendor-dashboard");
    }
  }, [isAuthenticated, setLocation]);

  useEffect(() => {
    if (myVendor) {
      setListingForm(buildListingForm(myVendor));
    }
  }, [myVendor]);

  const selectedCategoryMeta = useMemo(() => {
    const selectedCategory = listingForm.category || myVendor?.category || "";
    return categories?.find((category) => category.category === selectedCategory) || null;
  }, [categories, listingForm.category, myVendor?.category]);

  const canAddProducts = myVendor?.categoryType === "product";

  if (!isAuthenticated) {
    return null;
  }

  if (isLoadingUser || isLoadingCategories || isLoadingVendor) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-8 space-y-6">
        <Skeleton className="h-24 w-full rounded-3xl" />
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Skeleton className="h-[32rem] w-full rounded-3xl" />
          <Skeleton className="h-[24rem] w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (user?.role !== "vendor") {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-12">
        <Card className="border-none shadow-xl">
          <CardContent className="flex flex-col items-center gap-4 px-8 py-12 text-center">
            <AlertCircle className="h-12 w-12 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">Vendor access only</h1>
            <p className="max-w-xl text-muted-foreground">
              This area is for accounts registered as vendors. Create or log into a vendor account to add services or products.
            </p>
            <Button asChild>
              <Link href="/register">Create Vendor Account</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleListingChange = (field, value) => {
    setListingForm((current) => ({ ...current, [field]: value }));
  };

  const handleProductChange = (field, value) => {
    setProductForm((current) => ({ ...current, [field]: value }));
  };

  const handleListingSubmit = (event) => {
    event.preventDefault();

    const previousCategory = myVendor?.category || null;
    const wasExistingVendor = Boolean(myVendor);
    const payload = {
      ...listingForm,
      name: listingForm.name.trim(),
      category: listingForm.category.trim().toLowerCase(),
      description: listingForm.description.trim(),
      imageUrl: listingForm.imageUrl.trim(),
      location: listingForm.location.trim(),
      priceRange: listingForm.priceRange.trim(),
      tags: listingForm.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };

    upsertMyVendor.mutate(
      { data: payload },
      {
        onSuccess: (savedVendor) => {
          setListingForm(buildListingForm(savedVendor));
          queryClient.invalidateQueries({ queryKey: getGetMyVendorQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListVendorsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetVendorQueryKey(savedVendor.id) });
          queryClient.invalidateQueries({ queryKey: getGetCategorySummaryQueryKey() });

          const categoriesToRefresh = [previousCategory, savedVendor.category].filter(Boolean);
          for (const category of new Set(categoriesToRefresh)) {
            queryClient.invalidateQueries({
              queryKey: getGetVendorsByCategoryQueryKey(category),
            });
          }

          toast({
            title: wasExistingVendor ? "Listing updated" : "Listing created",
            description:
              savedVendor.categoryType === "service"
                ? "Your service listing is live and ready for bookings."
                : "Your vendor listing is live. You can add products below.",
          });
        },
        onError: (error) => {
          toast({
            variant: "destructive",
            title: "Could not save listing",
            description: error.message || "Please review the form and try again.",
          });
        },
      },
    );
  };

  const handleProductSubmit = (event) => {
    event.preventDefault();

    if (!myVendor) {
      toast({
        variant: "destructive",
        title: "Save your listing first",
        description: "Create your vendor listing before adding products.",
      });
      return;
    }

    createVendorProduct.mutate(
      {
        data: {
          ...productForm,
          name: productForm.name.trim(),
          description: productForm.description.trim(),
          imageUrl: productForm.imageUrl.trim(),
          unit: productForm.unit.trim(),
          price: Number(productForm.price),
        },
      },
      {
        onSuccess: (createdProduct) => {
          setProductForm(emptyProductForm);
          queryClient.invalidateQueries({ queryKey: getGetMyProductsQueryKey() });
          queryClient.invalidateQueries({
            queryKey: getListProductsQueryKey({ vendorId: createdProduct.vendorId }),
          });
          toast({
            title: "Product added",
            description: "Your product is now available in your public shop.",
          });
        },
        onError: (error) => {
          toast({
            variant: "destructive",
            title: "Could not add product",
            description: error.message || "Please check the product details and try again.",
          });
        },
      },
    );
  };

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 space-y-8">
      <section className="rounded-[2rem] border bg-gradient-to-br from-primary/10 via-background to-secondary/5 p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <Badge className="w-fit border-none bg-primary/15 text-primary hover:bg-primary/20">
              Vendor Workspace
            </Badge>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                Manage your business listing
              </h1>
              <p className="mt-2 max-w-3xl text-muted-foreground">
                Add your service or products here. As soon as you save, the data is stored in MongoDB and the public marketplace pages pick it up automatically.
              </p>
            </div>
          </div>

          {myVendor ? (
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline" className="gap-2">
                <Link href={`/vendor/${myVendor.id}`}>
                  <ExternalLink className="h-4 w-4" />
                  Preview Listing
                </Link>
              </Button>
              {canAddProducts ? (
                <Button asChild className="gap-2">
                  <Link href={`/shop/${myVendor.id}`}>
                    <Store className="h-4 w-4" />
                    Open Shop
                  </Link>
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle>Vendor Listing</CardTitle>
            <CardDescription>
              Service vendors appear in booking flows. Product vendors appear in category pages and can add sellable items below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-5" onSubmit={handleListingSubmit}>
              <div className="grid gap-5 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-medium">Business Name</span>
                  <Input
                    value={listingForm.name}
                    onChange={(event) => handleListingChange("name", event.target.value)}
                    placeholder="Lakshya Repairs"
                    required
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium">Category</span>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={listingForm.category}
                    onChange={(event) => handleListingChange("category", event.target.value)}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories?.map((category) => (
                      <option key={category.category} value={category.category}>
                        {category.category} ({category.type})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium">Location</span>
                  <Input
                    value={listingForm.location}
                    onChange={(event) => handleListingChange("location", event.target.value)}
                    placeholder="Model Town, Delhi"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium">Price Range or Starting Price</span>
                  <Input
                    value={listingForm.priceRange}
                    onChange={(event) => handleListingChange("priceRange", event.target.value)}
                    placeholder="From Rs 399 or Premium pricing"
                  />
                </label>
              </div>

              <label className="space-y-2">
                <span className="text-sm font-medium">Description</span>
                <Textarea
                  value={listingForm.description}
                  onChange={(event) => handleListingChange("description", event.target.value)}
                  placeholder="Describe what you offer, your strengths, and why people should choose you."
                  className="min-h-32"
                  required
                />
              </label>

              <div className="grid gap-5 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-medium">Image URL</span>
                  <Input
                    value={listingForm.imageUrl}
                    onChange={(event) => handleListingChange("imageUrl", event.target.value)}
                    placeholder="https://..."
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium">Tags</span>
                  <Input
                    value={listingForm.tags}
                    onChange={(event) => handleListingChange("tags", event.target.value)}
                    placeholder="fast, trusted, same-day"
                  />
                </label>
              </div>

              <label className="flex items-center gap-3 rounded-xl border bg-muted/30 px-4 py-3">
                <input
                  type="checkbox"
                  checked={listingForm.isAvailable}
                  onChange={(event) => handleListingChange("isAvailable", event.target.checked)}
                />
                <div>
                  <p className="text-sm font-medium">Currently accepting customers</p>
                  <p className="text-xs text-muted-foreground">
                    Turn this off when you want your listing visible but temporarily unavailable.
                  </p>
                </div>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted/40 px-4 py-3">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Listing mode</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="capitalize">
                      {selectedCategoryMeta?.category || "No category selected"}
                    </Badge>
                    {selectedCategoryMeta ? (
                      <Badge className="border-none bg-primary/10 text-primary capitalize">
                        {selectedCategoryMeta.type}
                      </Badge>
                    ) : null}
                  </div>
                </div>

                <Button type="submit" disabled={upsertMyVendor.isPending}>
                  {upsertMyVendor.isPending ? "Saving..." : myVendor ? "Update Listing" : "Create Listing"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle>Live Status</CardTitle>
              <CardDescription>
                This is how your current vendor setup behaves in the marketplace.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {myVendor ? (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-semibold">{myVendor.name}</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {myVendor.category} {myVendor.categoryType === "service" ? "service" : "shop"}
                      </p>
                    </div>
                    <Badge
                      className={`border-none ${
                        myVendor.isAvailable
                          ? "bg-green-100 text-green-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {myVendor.isAvailable ? "Available" : "Paused"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{myVendor.description}</p>
                  <Separator />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-muted/40 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Marketplace placement
                      </p>
                      <p className="mt-2 text-sm">
                        Home page, category cards, and your public vendor profile.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-muted/40 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Customer action
                      </p>
                      <p className="mt-2 text-sm">
                        {myVendor.categoryType === "service"
                          ? "Customers can book your service directly."
                          : "Customers can browse and buy your products."}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-2xl border border-dashed px-5 py-8 text-center">
                  <Wrench className="mx-auto mb-3 h-10 w-10 text-primary/60" />
                  <p className="font-medium">No vendor listing yet</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Fill out the form to publish your service or store.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle>Products</CardTitle>
              <CardDescription>
                Add items only for product-based categories like grocery, medicine, or food.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {!myVendor ? (
                <p className="text-sm text-muted-foreground">
                  Save your vendor listing first to unlock product management.
                </p>
              ) : !canAddProducts ? (
                <div className="rounded-2xl border border-dashed px-5 py-6 text-sm text-muted-foreground">
                  This listing is currently set up as a service. Service vendors become bookable as soon as the listing is saved, so no separate product entry is needed.
                </div>
              ) : (
                <>
                  <form className="space-y-4" onSubmit={handleProductSubmit}>
                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="space-y-2">
                        <span className="text-sm font-medium">Product Name</span>
                        <Input
                          value={productForm.name}
                          onChange={(event) => handleProductChange("name", event.target.value)}
                          placeholder="Fresh Paneer"
                          required
                        />
                      </label>
                      <label className="space-y-2">
                        <span className="text-sm font-medium">Price</span>
                        <Input
                          value={productForm.price}
                          onChange={(event) => handleProductChange("price", event.target.value)}
                          placeholder="120"
                          type="number"
                          min="0"
                          step="0.01"
                          inputMode="decimal"
                          required
                        />
                      </label>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="space-y-2">
                        <span className="text-sm font-medium">Unit</span>
                        <Input
                          value={productForm.unit}
                          onChange={(event) => handleProductChange("unit", event.target.value)}
                          placeholder="500 g pack"
                        />
                      </label>
                      <label className="space-y-2">
                        <span className="text-sm font-medium">Image URL</span>
                        <Input
                          value={productForm.imageUrl}
                          onChange={(event) => handleProductChange("imageUrl", event.target.value)}
                          placeholder="https://..."
                        />
                      </label>
                    </div>

                    <label className="space-y-2">
                      <span className="text-sm font-medium">Description</span>
                      <Textarea
                        value={productForm.description}
                        onChange={(event) => handleProductChange("description", event.target.value)}
                        placeholder="Short product description for shoppers."
                        className="min-h-24"
                      />
                    </label>

                    <label className="flex items-center gap-3 rounded-xl border bg-muted/30 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={productForm.inStock}
                        onChange={(event) => handleProductChange("inStock", event.target.checked)}
                      />
                      <span className="text-sm font-medium">In stock and ready to sell</span>
                    </label>

                    <Button
                      type="submit"
                      className="w-full gap-2"
                      disabled={createVendorProduct.isPending}
                    >
                      <PackagePlus className="h-4 w-4" />
                      {createVendorProduct.isPending ? "Adding Product..." : "Add Product"}
                    </Button>
                  </form>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">Current Products</p>
                      <Badge variant="outline">{myProducts?.length || 0}</Badge>
                    </div>

                    {isLoadingProducts ? (
                      <div className="space-y-3">
                        <Skeleton className="h-20 w-full rounded-2xl" />
                        <Skeleton className="h-20 w-full rounded-2xl" />
                      </div>
                    ) : myProducts?.length ? (
                      myProducts.map((product) => (
                        <div
                          key={product.id}
                          className="rounded-2xl border bg-background px-4 py-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {product.description || product.unit || "No extra details added yet."}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">Rs {Number(product.price).toFixed(2)}</p>
                              <Badge
                                variant="outline"
                                className={product.inStock ? "text-green-700" : "text-slate-500"}
                              >
                                {product.inStock ? "In Stock" : "Out of Stock"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No products added yet. The first one you add will appear in your public shop immediately.
                      </p>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
