import React, { createContext, useContext, useState } from 'react';

export type Meal = {
  id: string;
  name: string;
  barcodes: string[];
};

type MealsContextType = {
  meals: Meal[];
  addMeal: (name: string) => Meal;
  addBarcodeToMeal: (mealId: string, barcode: string) => void;
};

const MealsContext = createContext<MealsContextType | null>(null);

export function MealsProvider({ children }: { children: React.ReactNode }) {
  const [meals, setMeals] = useState<Meal[]>([
    { id: '1', name: 'Petit-déjeuner', barcodes: [] },
    { id: '2', name: 'Déjeuner', barcodes: [] },
    { id: '3', name: 'Dîner', barcodes: [] },
  ]);

  const addMeal = (name: string): Meal => {
    const newMeal: Meal = { id: Date.now().toString(), name, barcodes: [] };
    setMeals(prev => [...prev, newMeal]);
    return newMeal;
  };

  const addBarcodeToMeal = (mealId: string, barcode: string) => {
    setMeals(prev =>
      prev.map(meal =>
        meal.id === mealId
          ? { ...meal, barcodes: [...meal.barcodes, barcode] }
          : meal
      )
    );
  };

  return (
    <MealsContext.Provider value={{ meals, addMeal, addBarcodeToMeal }}>
      {children}
    </MealsContext.Provider>
  );
}

export function useMeals() {
  const context = useContext(MealsContext);
  if (!context) throw new Error('useMeals doit être utilisé dans un MealsProvider');
  return context;
}
