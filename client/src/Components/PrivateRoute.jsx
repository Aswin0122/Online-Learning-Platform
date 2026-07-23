import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

export default function PrivateRoute(props) {
  const { currentUser } = useSelector((state) => state.user);
  const [isAuthenticated, setIsAuthenticated] = useState(!!currentUser);

  useEffect(() => {
    // Check localStorage as backup
    const user = localStorage.getItem('user');
    if (user && !currentUser) {
      setIsAuthenticated(true);
    } else if (currentUser) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, [currentUser]);

  return isAuthenticated ? props.children : <Navigate to='/signin' />;
}
