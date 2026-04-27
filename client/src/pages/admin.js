import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { 
    Calendar, 
    ShoppingCart, 
    Users, 
    Trash2, 
    Plus, 
    Search, 
    Package,
    AlertTriangle,
    CheckCircle,
    Clock,
    XCircle
} from "lucide-react";
import { customFetch } from "@/lib/api/custom-fetch";

const bookingStatusConfig = {
    pending: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
    confirmed: { color: "bg-blue-100 text-blue-800", label: "Confirmed" },
    completed: { color: "bg-green-100 text-green-800", label: "Completed" },
    cancelled: { color: "bg-red-100 text-red-800", label: "Cancelled" },
};

const orderStatusConfig = {
    placed: { color: "bg-blue-100 text-blue-800", label: "Placed" },
    processing: { color: "bg-yellow-100 text-yellow-800", label: "Processing" },
    out_for_delivery: { color: "bg-purple-100 text-purple-800", label: "Out for Delivery" },
    delivered: { color: "bg-green-100 text-green-800", label: "Delivered" },
    cancelled: { color: "bg-red-100 text-red-800", label: "Cancelled" },
};

export default function Admin() {
    const { isAuthenticated, isAdmin, user } = useAuth();
    const [, setLocation] = useLocation();
    const [bookings, setBookings] = useState([]);
    const [orders, setOrders] = useState([]);
    const [users, setUsers] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Dialog states
    const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
    const [orderDialogOpen, setOrderDialogOpen] = useState(false);
    
    // Form states
    const [newBooking, setNewBooking] = useState({ userId: "", vendorId: "", date: "", time: "", description: "" });
    const [newOrder, setNewOrder] = useState({ userId: "", items: [], deliveryAddress: "", notes: "" });

    useEffect(() => {
        if (!isAuthenticated) {
            setLocation("/login");
        } else if (!isAdmin) {
            setLocation("/");
        }
    }, [isAuthenticated, isAdmin, setLocation]);

    useEffect(() => {
        if (isAdmin) {
            fetchData();
        }
    }, [isAdmin]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [bookingsRes, ordersRes, usersRes, vendorsRes] = await Promise.all([
                customFetch("/api/admin/bookings", { method: "GET" }),
                customFetch("/api/admin/orders", { method: "GET" }),
                customFetch("/api/admin/users", { method: "GET" }),
                customFetch("/api/vendors", { method: "GET" }),
            ]);
            
            if (bookingsRes.ok) setBookings(await bookingsRes.json());
            if (ordersRes.ok) setOrders(await ordersRes.json());
            if (usersRes.ok) setUsers(await usersRes.json());
            if (vendorsRes.ok) setVendors(await vendorsRes.json());
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const deleteBooking = async (id) => {
        if (!confirm("Are you sure you want to delete this booking?")) return;
        try {
            const res = await customFetch(`/api/admin/bookings/${id}`, { method: "DELETE" });
            if (res.ok) {
                setBookings(bookings.filter(b => b.id !== id));
            }
        } catch (err) {
            alert("Failed to delete booking");
        }
    };

    const deleteOrder = async (id) => {
        if (!confirm("Are you sure you want to delete this order?")) return;
        try {
            const res = await customFetch(`/api/admin/orders/${id}`, { method: "DELETE" });
            if (res.ok) {
                setOrders(orders.filter(o => o.id !== id));
            }
        } catch (err) {
            alert("Failed to delete order");
        }
    };

    const updateBookingStatus = async (id, status) => {
        try {
            const res = await customFetch(`/api/admin/bookings/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });
            if (res.ok) {
                const updated = await res.json();
                setBookings(bookings.map(b => b.id === id ? updated : b));
            }
        } catch (err) {
            alert("Failed to update booking");
        }
    };

    const updateOrderStatus = async (id, status) => {
        try {
            const res = await customFetch(`/api/admin/orders/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });
            if (res.ok) {
                const updated = await res.json();
                setOrders(orders.map(o => o.id === id ? updated : o));
            }
        } catch (err) {
            alert("Failed to update order");
        }
    };

    const createBooking = async () => {
        if (!newBooking.userId || !newBooking.vendorId || !newBooking.date || !newBooking.time || !newBooking.description) {
            alert("Please fill all fields");
            return;
        }
        try {
            const res = await customFetch("/api/admin/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newBooking),
            });
            if (res.ok) {
                const created = await res.json();
                setBookings([created, ...bookings]);
                setBookingDialogOpen(false);
                setNewBooking({ userId: "", vendorId: "", date: "", time: "", description: "" });
            }
        } catch (err) {
            alert("Failed to create booking");
        }
    };

    const createOrder = async () => {
        if (!newOrder.userId || !newOrder.deliveryAddress) {
            alert("Please fill required fields");
            return;
        }
        const items = newOrder.items.length > 0 ? newOrder.items : [{ productName: "Sample Item", quantity: 1, price: 0 }];
        const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        try {
            const res = await customFetch("/api/admin/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...newOrder, items, total }),
            });
            if (res.ok) {
                const created = await res.json();
                setOrders([created, ...orders]);
                setOrderDialogOpen(false);
                setNewOrder({ userId: "", items: [], deliveryAddress: "", notes: "" });
            }
        } catch (err) {
            alert("Failed to create order");
        }
    };

    if (!isAuthenticated || !isAdmin) {
        return null;
    }

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="text-center py-20">
                    <p className="text-muted-foreground">Loading admin panel...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold tracking-tight">Admin Dashboard</h1>
                <p className="text-muted-foreground mt-2">Manage bookings, orders, and users</p>
                <p className="text-sm text-muted-foreground mt-1">Logged in as: <span className="font-semibold">{user?.name}</span> (Admin)</p>
            </div>

            <Tabs defaultValue="bookings" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3 max-w-md">
                    <TabsTrigger value="bookings" className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Bookings
                        <Badge variant="secondary">{bookings.length}</Badge>
                    </TabsTrigger>
                    <TabsTrigger value="orders" className="flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        Orders
                        <Badge variant="secondary">{orders.length}</Badge>
                    </TabsTrigger>
                    <TabsTrigger value="users" className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Users
                        <Badge variant="secondary">{users.length}</Badge>
                    </TabsTrigger>
                </TabsList>

                {/* BOOKINGS TAB */}
                <TabsContent value="bookings" className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold">All Bookings</h2>
                        <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Booking
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Create New Booking</DialogTitle>
                                    <DialogDescription>Create a booking for any customer</DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label>Customer</Label>
                                        <Select value={newBooking.userId} onValueChange={(v) => setNewBooking({ ...newBooking, userId: v })}>
                                            <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
                                            <SelectContent>
                                                {users.filter(u => u.role !== 'admin').map(u => (
                                                    <SelectItem key={u.id} value={u.id}>{u.name} ({u.email})</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Vendor</Label>
                                        <Select value={newBooking.vendorId} onValueChange={(v) => setNewBooking({ ...newBooking, vendorId: v })}>
                                            <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
                                            <SelectContent>
                                                {vendors.map(v => (
                                                    <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Date</Label>
                                            <Input type="date" value={newBooking.date} onChange={(e) => setNewBooking({ ...newBooking, date: e.target.value })} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Time</Label>
                                            <Input type="time" value={newBooking.time} onChange={(e) => setNewBooking({ ...newBooking, time: e.target.value })} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Description</Label>
                                        <Input value={newBooking.description} onChange={(e) => setNewBooking({ ...newBooking, description: e.target.value })} placeholder="Booking description" />
                                    </div>
                                    <Button onClick={createBooking} className="w-full">Create Booking</Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {bookings.length === 0 ? (
                        <div className="text-center py-12 bg-muted/30 rounded-3xl border border-dashed">
                            <Calendar className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                            <p className="text-muted-foreground">No bookings found</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {bookings.map((booking) => {
                                const statusConfig = bookingStatusConfig[booking.status] || bookingStatusConfig.pending;
                                return (
                                    <Card key={booking.id} className="p-4">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="font-semibold">{booking.userName}</span>
                                                    <span className="text-muted-foreground text-sm">({booking.userEmail})</span>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    Vendor: <span className="font-medium">{booking.vendorName}</span>
                                                </p>
                                                <p className="text-sm mt-1">
                                                    {booking.date} at {booking.time}
                                                </p>
                                                <p className="text-sm text-muted-foreground mt-1">{booking.description}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Select value={booking.status} onValueChange={(status) => updateBookingStatus(booking.id, status)}>
                                                    <SelectTrigger className={`w-32 ${statusConfig.color}`}>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="pending">Pending</SelectItem>
                                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                                        <SelectItem value="completed">Completed</SelectItem>
                                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <Button variant="destructive" size="icon" onClick={() => deleteBooking(booking.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </TabsContent>

                {/* ORDERS TAB */}
                <TabsContent value="orders" className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold">All Orders</h2>
                        <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Order
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Create New Order</DialogTitle>
                                    <DialogDescription>Create an order for any customer</DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label>Customer</Label>
                                        <Select value={newOrder.userId} onValueChange={(v) => setNewOrder({ ...newOrder, userId: v })}>
                                            <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
                                            <SelectContent>
                                                {users.filter(u => u.role !== 'admin').map(u => (
                                                    <SelectItem key={u.id} value={u.id}>{u.name} ({u.email})</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Delivery Address</Label>
                                        <Input value={newOrder.deliveryAddress} onChange={(e) => setNewOrder({ ...newOrder, deliveryAddress: e.target.value })} placeholder="Delivery address" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Notes (optional)</Label>
                                        <Input value={newOrder.notes} onChange={(e) => setNewOrder({ ...newOrder, notes: e.target.value })} placeholder="Order notes" />
                                    </div>
                                    <Button onClick={createOrder} className="w-full">Create Order</Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {orders.length === 0 ? (
                        <div className="text-center py-12 bg-muted/30 rounded-3xl border border-dashed">
                            <Package className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                            <p className="text-muted-foreground">No orders found</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {orders.map((order) => {
                                const statusConfig = orderStatusConfig[order.status] || orderStatusConfig.placed;
                                return (
                                    <Card key={order.id} className="p-4">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="font-semibold">{order.userName}</span>
                                                    <span className="text-muted-foreground text-sm">({order.userEmail})</span>
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    {order.items?.map((item, idx) => (
                                                        <span key={idx} className="mr-3">{item.quantity}x {item.productName}</span>
                                                    ))}
                                                </div>
                                                <p className="text-sm mt-1">
                                                    <span className="font-semibold">Total: ${order.total?.toFixed(2)}</span>
                                                </p>
                                                <p className="text-sm text-muted-foreground">Address: {order.deliveryAddress}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Select value={order.status} onValueChange={(status) => updateOrderStatus(order.id, status)}>
                                                    <SelectTrigger className={`w-36 ${statusConfig.color}`}>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="placed">Placed</SelectItem>
                                                        <SelectItem value="processing">Processing</SelectItem>
                                                        <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
                                                        <SelectItem value="delivered">Delivered</SelectItem>
                                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <Button variant="destructive" size="icon" onClick={() => deleteOrder(order.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </TabsContent>

                {/* USERS TAB */}
                <TabsContent value="users" className="space-y-4">
                    <h2 className="text-xl font-semibold">All Users</h2>
                    {users.length === 0 ? (
                        <div className="text-center py-12 bg-muted/30 rounded-3xl border border-dashed">
                            <Users className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                            <p className="text-muted-foreground">No users found</p>
                        </div>
                    ) : (
                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                            {users.map((u) => (
                                <Card key={u.id} className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-semibold">{u.name}</p>
                                            <p className="text-sm text-muted-foreground">{u.email}</p>
                                        </div>
                                        <Badge variant={u.role === 'admin' ? 'default' : u.role === 'vendor' ? 'secondary' : 'outline'}>
                                            {u.role}
                                        </Badge>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}