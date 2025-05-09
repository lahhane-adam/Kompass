import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isGuest, setIsGuest] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [chatHistory, setChatHistory] = useState([
    { from: 'bot', text: 'Hi! Want help building your schedule?' }
  ]);

  useEffect(() => {
    if (token) {
      setIsGuest(false);
      // Optional: fetch user profile here if needed
    }
  }, [token]);

  const login = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setIsGuest(false);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setIsGuest(false);
    setChatHistory([{ from: 'bot', text: 'Hi! Want help building your schedule?' }]);
  };

  const continueAsGuest = () => {
    setIsGuest(true);
    setToken(null);
    setUser(null);
    setChatHistory([{ from: 'bot', text: 'Hi! Want help building your schedule?' }]);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        isGuest,
        token,
        login,
        logout,
        continueAsGuest,
        chatHistory,
        setChatHistory
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
