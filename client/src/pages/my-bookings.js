import { useListMyBookings, getListMyBookingsQueryKey } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
const statusColors = {
    pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500",
    confirmed: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-500",
    in_progress: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-500",
    completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500",
    cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500",
};
export default function MyBookings() {
    const { isAuthenticated } = useAuth();
    const [, setLocation] = useLocation();
    useEffect(() => {
        if (!isAuthenticated) {
            setLocation("/login");
        }
    }, [isAuthenticated, setLocation]);
    const { data: bookings, isLoading } = useListMyBookings({
        query: { enabled: isAuthenticated, queryKey: getListMyBookingsQueryKey() }
    });
    if (!isAuthenticated)
        return null;
    return (<div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">My Bookings</h1>
        <p className="text-muted-foreground mt-2">Manage your service appointments</p>
      </div>

      {isLoading ? (<div className="space-y-4">
          {[1, 2, 3].map((i) => (<Skeleton key={i} className="h-40 w-full rounded-2xl"/>))}
        </div>) : bookings?.length === 0 ? (<div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed">
          <Calendar className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4"/>
          <h3 className="text-xl font-bold mb-2">No bookings yet</h3>
          <p className="text-muted-foreground mb-6">You haven't scheduled any services.</p>
          <Button asChild>
            <Link href="/">Explore Services</Link>
          </Button>
        </div>) : (<div className="space-y-4">
          {bookings?.map((booking) => (<Link key={booking.id} href={`/vendor/${booking.vendorId}`}>
              <Card className="hover-elevate cursor-pointer transition-all border-border/50">
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-lg">{booking.vendor?.name || `Vendor #${booking.vendorId}`}</h3>
                          <Badge variant="outline" className="mt-1 font-normal capitalize">
                            {booking.vendor?.category || 'Service'}
                          </Badge>
                        </div>
                        <Badge className={`${statusColors[booking.status]} border-none shadow-none capitalize px-2.5 py-0.5`}>
                          {booking.status.replace('_', ' ')}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {booking.description}
                      </p>

                      <div className="flex flex-wrap gap-4 text-sm font-medium bg-muted/50 p-3 rounded-lg w-fit">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-primary"/>
                          {booking.date}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-primary"/>
                          {booking.time}
                        </div>
                      </div>
                    </div>
                    <div className="hidden sm:flex text-muted-foreground/30 px-2">
                      <ChevronRight className="h-6 w-6"/>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>))}
        </div>)}
    </div>);
}
