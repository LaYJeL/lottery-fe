import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface AdminRouteProps {
    children: ReactNode;
}

/** Cosmetic guard for admin pages; the backend enforces admin access (spec 4.4). */
export default function AdminRoute({ children }: AdminRouteProps) {
    const { isAdmin } = useAuth();
    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }
    return <>{children}</>;
}
