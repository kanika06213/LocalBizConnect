import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRegister } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
const registerSchema = z.object({
    name: z.string().min(2, "Name is required"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.enum(["user", "vendor"]).default("user"),
});
export default function Register() {
    const [, setLocation] = useLocation();
    const { setToken } = useAuth();
    const { toast } = useToast();
    const registerMutation = useRegister();
    const searchParams = new URLSearchParams(window.location.search);
    const redirectTo = searchParams.get("redirect");
    const form = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            role: "user",
        },
    });
    const onSubmit = (data) => {
        registerMutation.mutate({ data }, {
            onSuccess: (response) => {
                setToken(response.token);
                toast({
                    title: "Welcome to LocalBizConnect!",
                    description: "Your account has been created successfully.",
                });
                setLocation(redirectTo || (response.user.role === "vendor" ? "/vendor-dashboard" : "/"));
            },
            onError: (error) => {
                toast({
                    variant: "destructive",
                    title: "Registration failed",
                    description: error.message || "Please check your details and try again.",
                });
            },
        });
    };
    return (<div className="min-h-[80vh] flex items-center justify-center p-4 py-12">
      <Card className="w-full max-w-md border-none shadow-xl">
        <CardHeader className="space-y-2 text-center pb-8 pt-8">
          <CardTitle className="text-3xl font-bold tracking-tight">Create an account</CardTitle>
          <CardDescription className="text-base">
            Join the neighborhood super-app
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-8 px-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField control={form.control} name="name" render={({ field }) => (<FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" className="h-12" {...field}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>)}/>
              <FormField control={form.control} name="email" render={({ field }) => (<FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="you@example.com" type="email" className="h-12" {...field}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>)}/>
              <FormField control={form.control} name="password" render={({ field }) => (<FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input placeholder="••••••••" type="password" className="h-12" {...field}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>)}/>
              
              <FormField control={form.control} name="role" render={({ field }) => (<FormItem className="space-y-3">
                    <FormLabel>I want to...</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                        <FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 hover:bg-accent/50 cursor-pointer transition-colors">
                          <FormControl>
                            <RadioGroupItem value="user"/>
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="font-semibold cursor-pointer">
                              Book services & order products
                            </FormLabel>
                          </div>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 hover:bg-accent/50 cursor-pointer transition-colors">
                          <FormControl>
                            <RadioGroupItem value="vendor"/>
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="font-semibold cursor-pointer">
                              Sell products or offer services
                            </FormLabel>
                          </div>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>)}/>

              <Button type="submit" className="w-full h-12 text-base font-semibold mt-4" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? "Creating account..." : "Create account"}
              </Button>
            </form>
          </Form>
          
          <div className="mt-8 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>);
}
