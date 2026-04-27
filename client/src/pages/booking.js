import { useLocation, Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useGetVendor, getGetVendorQueryKey, useCreateBooking } from "@/lib/api";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CalendarIcon } from "lucide-react";
import { useEffect } from "react";
const bookingSchema = z.object({
    vendorId: z.string().min(1, "Vendor is required"),
    date: z.string().min(1, "Date is required"),
    time: z.string().min(1, "Time is required"),
    description: z.string().min(10, "Please provide more details about what you need"),
});
export default function Booking() {
    const [location, setLocation] = useLocation();
    const { isAuthenticated } = useAuth();
    const { toast } = useToast();
    const searchParams = new URLSearchParams(window.location.search);
    const vendorIdParam = searchParams.get("vendorId");
    const vendorId = vendorIdParam || "";
    useEffect(() => {
        if (!isAuthenticated) {
            toast({
                title: "Authentication required",
                description: "Please login to book a service.",
            });
            setLocation(`/login?redirect=/booking?vendorId=${encodeURIComponent(vendorId)}`);
        }
    }, [isAuthenticated, setLocation, toast, vendorId]);
    const { data: vendor, isLoading: isLoadingVendor } = useGetVendor(vendorId, {
        query: { enabled: !!vendorId && isAuthenticated, queryKey: getGetVendorQueryKey(vendorId) }
    });
    const createBooking = useCreateBooking();
    const form = useForm({
        resolver: zodResolver(bookingSchema),
        defaultValues: {
            vendorId: vendorId,
            date: "",
            time: "",
            description: "",
        },
    });
    const onSubmit = (data) => {
        createBooking.mutate({ data }, {
            onSuccess: () => {
                toast({
                    title: "Booking confirmed!",
                    description: "Your service request has been sent to the vendor.",
                });
                setLocation("/my-bookings");
            },
            onError: (error) => {
                toast({
                    variant: "destructive",
                    title: "Booking failed",
                    description: error.message || "Something went wrong. Please try again.",
                });
            }
        });
    };
    if (!isAuthenticated)
        return null;
    return (<div className="container mx-auto px-4 py-8 max-w-2xl">
      <Button variant="ghost" asChild className="mb-6 -ml-4">
        <Link href={vendorId ? `/vendor/${vendorId}` : "/"}>
          <ArrowLeft className="mr-2 h-4 w-4"/> Back
        </Link>
      </Button>

      <Card className="border-none shadow-xl">
        <CardHeader className="space-y-1 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
              <CalendarIcon className="h-6 w-6"/>
            </div>
            <div>
              <CardTitle className="text-2xl font-bold">Book Service</CardTitle>
              <CardDescription className="text-base">
                {vendor ? `Booking appointment with ${vendor.name}` : "Schedule your appointment"}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="date" render={({ field }) => (<FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input type="date" className="h-12" {...field}/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>)}/>
                <FormField control={form.control} name="time" render={({ field }) => (<FormItem>
                      <FormLabel>Time</FormLabel>
                      <FormControl>
                        <Input type="time" className="h-12" {...field}/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>)}/>
              </div>

              <FormField control={form.control} name="description" render={({ field }) => (<FormItem>
                    <FormLabel>Service Details</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Please describe the issue or what you need help with..." className="min-h-[120px] resize-y" {...field}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>)}/>

              <Button type="submit" size="lg" className="w-full h-14 text-base font-semibold" disabled={createBooking.isPending || !vendorId}>
                {createBooking.isPending ? "Confirming..." : "Confirm Booking"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>);
}
