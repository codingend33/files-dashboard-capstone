import { useIsAuthenticated } from '@azure/msal-react';
import { ReactNode } from 'react';
import { Navigate, RouteProps } from 'react-router-dom';

export default function PrivateRoute({
  children,
}: RouteProps): ReactNode {
  const isAuthenticated = useIsAuthenticated();

  return isAuthenticated ? (
    children
  ) : (
    <Navigate to="/" />
  );
}
