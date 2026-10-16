"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Lock, ArrowLeft, Mail, KeyRound } from "lucide-react";
import { toast } from "sonner";

export function AdminLogin({ onLoggedIn, onBack }: { onLoggedIn: () => void; onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Login failed");
      toast.success("Welcome back, " + data.admin.name);
      onLoggedIn();
    } catch (e: any) {
      toast.error(e.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary/40 via-background to-background p-4">
      <div className="w-full max-w-md">
        <Button variant="ghost" size="sm" onClick={onBack} className="mb-4 gap-2">
          <ArrowLeft className="size-4" /> Back to site
        </Button>
        <Card className="border-border/60 shadow-lg">
          <CardHeader className="text-center space-y-3">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10">
              <Lock className="size-5 text-primary" />
            </div>
            <CardTitle className="font-serif text-2xl">Admin sign in</CardTitle>
            <CardDescription>
              Sign in to manage articles, categories, and SEO settings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <Label htmlFor="email" className="mb-1.5">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9"
                    placeholder="admin@example.com"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="password" className="mb-1.5">Password</Label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9"
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="size-4 animate-spin" /> : "Sign in"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function useAdminSession(refreshKey: number = 0) {
  const [admin, setAdmin] = useState<{ id: string; email: string; name: string; role: string } | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/admin/session").then((r) => r.json()).then((d) => {
      setAdmin(d.admin || null);
      setChecking(false);
    });
  }, [refreshKey]);

  const refresh = () => {
    setChecking(true);
    fetch("/api/admin/session").then((r) => r.json()).then((d) => {
      setAdmin(d.admin || null);
      setChecking(false);
    });
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAdmin(null);
    toast.success("Signed out");
  };

  return { admin, setAdmin, checking, logout, refresh };
}
