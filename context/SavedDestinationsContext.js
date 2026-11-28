
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@wanderly/saved-destinations";

const SavedDestinationsContext = createContext(null);

export function SavedDestinationsProvider({ children }) {
  const [savedDestinations, setSavedDestinations] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadSavedDestinations = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setSavedDestinations(parsed);
          }
        }
      } catch (error) {
        console.error("Could not load saved destinations:", error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadSavedDestinations();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    const persistSavedDestinations = async () => {
      try {
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(savedDestinations)
        );
      } catch (error) {
        console.error("Could not save destinations:", error);
      }
    };

    persistSavedDestinations();
  }, [savedDestinations, isLoaded]);

  const isSaved = (name) =>
    savedDestinations.some((destination) => destination.name === name);

  const toggleSaved = (destination) => {
    setSavedDestinations((current) => {
      const alreadySaved = current.some(
        (item) => item.name === destination.name
      );

      if (alreadySaved) {
        return current.filter((item) => item.name !== destination.name);
      }

      return [...current, destination];
    });
  };

  const removeSaved = (name) => {
    setSavedDestinations((current) =>
      current.filter((item) => item.name !== name)
    );
  };

  return (
    <SavedDestinationsContext.Provider
      value={{
        savedDestinations,
        isLoaded,
        isSaved,
        toggleSaved,
        removeSaved,
      }}
    >
      {children}
    </SavedDestinationsContext.Provider>
  );
}

export function useSavedDestinations() {
  const context = useContext(SavedDestinationsContext);

  if (!context) {
    throw new Error(
      "useSavedDestinations must be used inside SavedDestinationsProvider"
    );
  }

  return context;
}
