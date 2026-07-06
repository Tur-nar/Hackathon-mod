import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { signUp } from '@/lib/api/auth.api';
import * as z from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type RegisterValues = z.infer<typeof registerSchema>;

export function useRegister() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const register = async (values: RegisterValues) => {
    setIsLoading(true);
    try {
      const { data, error } = await signUp.email({
        email: values.email,
        password: values.password,
        name: values.name,
      });

      if (error) {
        toast.error(error.message || 'Failed to create account');
        return;
      }

      toast.success('Account created successfully');
      router.push('/dashboard');
      router.refresh();
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return { register, isLoading };
}
