'use client';

import { useEffect, useState } from 'react';
import { useSession } from '../lib/api/auth.api';
import { useAuthStore } from '../store/auth.store';
import { User } from '../types/auth.types';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();
  const { setIsLoggedIn, setCurrentUser } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!isPending) {
      if (session) {
        setIsLoggedIn(true);
        setCurrentUser(session.user as User);
      } else {
        setIsLoggedIn(false);
        setCurrentUser(null);
      }
      setMounted(true);
    }
  }, [session, isPending, setIsLoggedIn, setCurrentUser]);

  // Optionally, you can return a loading spinner here while `isPending` is true
  // But returning children directly allows the app to render and handle loading states in specific pages
  return <>{children}</>;
}
