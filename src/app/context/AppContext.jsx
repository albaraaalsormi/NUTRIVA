import React, { createContext, useContext, useState, useEffect } from "react";

const defaultProfile = {
  name: "Guest",
  email: "ahmed@example.com",
  phone: "",
  age: 25,
  gender: "male",
  weight: 80,
  height: 175,
  activityLevel: "moderate",
  goal: "fat_loss",
  allergies: [],
  customAllergy: "",
  chronicDiseases: [],
  favoriteFoods: "",
  calories: 2000,
  protein: 150,
  carbs: 200,
  fats: 65,
  subscription: "free",
};

const AppContext = createContext(undefined);

export function AppProvider({ children }) {
  const [currentPage, setCurrentPage] = useState("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  const loadProfile = () => {
    try {
      if (typeof window === "undefined") return defaultProfile;
      const raw = localStorage.getItem("userProfile");
      if (!raw) return defaultProfile;
      return JSON.parse(raw);
    } catch (e) {
      return defaultProfile;
    }
  };

  const [userProfile, setUserProfile] = useState(loadProfile);
  const [cart, setCart] = useState([]);
  const [consumedCalories, setConsumedCalories] = useState(870);
  const [loggedMeals, setLoggedMeals] = useState([0, 2]);

  useEffect(() => {
    try {
      localStorage.setItem("userProfile", JSON.stringify(userProfile));
    } catch (e) {
      // ignore
    }
  }, [userProfile]);

  const addToCart = (item) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.id === item.id);
      if (exists)
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id) =>
    setCart((prev) => prev.filter((i) => i.id !== id));

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        isLoggedIn,
        setIsLoggedIn,
        onboardingComplete,
        setOnboardingComplete,
        userProfile,
        setUserProfile,
        cart,
        setCart,
        addToCart,
        removeFromCart,
        consumedCalories,
        setConsumedCalories,
        loggedMeals,
        setLoggedMeals,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
