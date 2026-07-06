'use client';

import Link from 'next/link';
import { useAuthStore } from '../../store/auth.store';
import { Button } from '../../components/ui/button';
import { ThemeToggle } from '../../components/common/ThemeToggle';
import { Shield, LogOut } from 'lucide-react';
import { useLogout } from '@/hooks/auth/useLogout';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentUser } = useAuthStore();
  const { logout } = useLogout();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-primary/5 px-4 lg:px-6">
        <Link className="flex items-center gap-2 font-semibold text-primary" href="/admin-dashboard">
          <Shield className="h-6 w-6" />
          <span>Admin Portal</span>
        </Link>
        <div className="ml-auto flex items-center gap-4">
          <span className="text-sm text-muted-foreground hidden sm:inline-block">
            {currentUser?.email}
          </span>
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-5 w-5" />
            <span className="sr-only">Log out</span>
          </Button>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
