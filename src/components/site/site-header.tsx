"use client";

import Link from "next/link";
import { Search, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useState } from "react";

const navItems = [
  { label: "Technology", href: "#technology" },
  { label: "Education", href: "#education" },
  { label: "Business", href: "#business" },
  { label: "Lifestyle", href: "#lifestyle" },
  { label: "Home & Travel", href: "#travel" },
];

export function SiteHeader({
  onSearch,
  onNavigateCategory,
}: {
  onSearch: (q: string) => void;
  onNavigateCategory?: (slug: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  // Handle category nav click — prevents default browser hash scroll
  const handleCategoryClick = (e: React.MouseEvent, slug: string) => {
    e.preventDefault();
    if (onNavigateCategory) {
      onNavigateCategory(slug);
    }
    setOpen(false);
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(q);
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center gap-3 px-4 md:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground font-serif font-bold text-lg shadow-sm transition-transform group-hover:scale-105">
            R
          </span>
          <span className="font-serif text-xl font-bold tracking-tight hidden sm:block">
            Rony Hossain
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1 ml-4">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleCategoryClick(e, item.href.substring(1))}
              className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent/60 cursor-pointer"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Search */}
        <form onSubmit={submitSearch} className="ml-auto hidden md:flex items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search articles..."
              className="w-44 lg:w-64 pl-9 pr-10 h-9 bg-muted/50 border-transparent focus-visible:bg-background focus-visible:border-border"
              aria-label="Search articles"
            />
            <Button
              type="submit"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-1/2 size-8 -translate-y-1/2"
              aria-label="Submit search"
            >
              <Search className="size-4" />
            </Button>
          </div>
        </form>

        <div className="flex items-center gap-1 ml-auto md:ml-2">
          <ThemeToggle />

          {/* Mobile menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden size-9" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] sm:w-[320px] p-0">
              <div className="flex items-center justify-between p-4 border-b">
                <span className="font-serif font-bold text-lg">Menu</span>
                <SheetClose asChild>
                  <Button variant="ghost" size="icon" className="size-8">
                    <X className="size-4" />
                  </Button>
                </SheetClose>
              </div>
              <div className="p-4 space-y-4">
                <form onSubmit={submitSearch} className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search articles..."
                    className="pl-9 pr-10"
                    autoFocus
                  />
                  <Button
                    type="submit"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-1/2 size-8 -translate-y-1/2"
                    aria-label="Submit search"
                  >
                    <Search className="size-4" />
                  </Button>
                </form>
                <nav className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <SheetClose asChild key={item.href}>
                      <a
                        href={item.href}
                        onClick={(e) => handleCategoryClick(e, item.href.substring(1))}
                        className="px-3 py-2 text-sm font-medium rounded-md hover:bg-accent/60 cursor-pointer"
                      >
                        {item.label}
                      </a>
                    </SheetClose>
                  ))}
                </nav>
                <div className="pt-4 border-t space-y-1">
                  <SheetClose asChild>
                    <Link href="/about" className="block px-3 py-2 text-sm hover:bg-accent/60 rounded-md">About</Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link href="/contact" className="block px-3 py-2 text-sm hover:bg-accent/60 rounded-md">Contact</Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link href="/privacy" className="block px-3 py-2 text-sm hover:bg-accent/60 rounded-md">Privacy Policy</Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link href="/terms-of-use" className="block px-3 py-2 text-sm hover:bg-accent/60 rounded-md">Terms of Use</Link>
                  </SheetClose>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
