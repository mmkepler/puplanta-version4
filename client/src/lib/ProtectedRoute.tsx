import React from 'react';
import { userAuth } from './context/AuthContext.jsx';
import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';

type RouteChildren = {
  children: ReactNode;
}


export default function ProtectedRoute({children} : RouteChildren) {
  const {session, loading} = userAuth();

  if(loading) return <p>Loading</p>
  
  return (
    session ? children : <Navigate to="/signin" replace />
  )
};
