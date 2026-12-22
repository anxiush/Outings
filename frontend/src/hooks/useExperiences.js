import { createContext, useContext } from "react";

export const ExperiencesContext = createContext(null);

export function useExperiences() {
  const context = useContext(ExperiencesContext);

  if (!context) {
    throw new Error(
      "useExperiences must be used within an ExperiencesProvider"
    );
  }

  return context;
}