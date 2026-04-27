import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLogin } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});
export default function Login() {
    const [, setLocation] = useLocation();
    const { setToken } = useAuth();
    const { toast } = useToast();
    const loginMutation = useLogin();
    const searchParams = new URLSearchParams(window.location.search);
    const redirectTo = searchParams.get("redirect");
    const form = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });
    const onSubmit = (data) => {
        loginMutation.mutate({ data }, {
            onSuccess: (response) => {
                setToken(response.token, response.user);
                toast({
                    title: "Welcome back!",
                    description: "You have successfully logged in.",
                });
                setLocation(redirectTo || (response.user.role === "vendor" ? "/vendor-dashboard" : response.user.role === "admin" ? "/admin" : "/"));
            },
            onError: (error) => {
                toast({
                    variant: "destructive",
                    title: "Login failed",
                    description: error.message || "Please check your credentials and try again.",
                });
            },
        });
    };
    return (<div className="min-h-[80vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-none shadow-xl">
        <CardHeader className="space-y-2 text-center pb-8 pt-8">
          <CardTitle className="text-3xl font-bold tracking-tight">Welcome back</CardTitle>
          <CardDescription className="text-base">
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-8 px-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField control={form.control} name="email" render={({ field }) => (<FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="you@example.com" type="email" className="h-12" {...field}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>)}/>
              <FormField control={form.control} name="password" render={({ field }) => (<FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Password</FormLabel>
                    </div>
                    <FormControl>
                      <Input placeholder="••••••••" type="password" className="h-12" {...field}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>)}/>
              <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </Form>
          
          <div className="mt-8 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Create one
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>);
}
