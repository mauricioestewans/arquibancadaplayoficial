import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { favoritesAPI } from '../services/api';
import type { Favorite } from '../types';

interface FavoritesContextData {
  favorites: Favorite[];
  isLoading: boolean;
  isFavorite: (songId: string) => boolean;
  toggleFavorite: (songId: string) => Promise<void>;
  refreshFavorites: () => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextData>({} as FavoritesContextData);

export const FavoritesProvider = ({ children }: { children: ReactNode }) => {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      setIsLoading(true);
      const data = await favoritesAPI.getAll();
      setFavorites(data ?? []);
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isFavorite = (songId: string): boolean => {
    return favorites?.some?.((fav) => fav?.song_id === songId) ?? false;
  };

  const toggleFavorite = async (songId: string) => {
    try {
      const isCurrentlyFavorite = isFavorite(songId);

      if (isCurrentlyFavorite) {
        await favoritesAPI.remove(songId);
        setFavorites((prev) => prev?.filter?.((fav) => fav?.song_id !== songId) ?? []);
      } else {
        await favoritesAPI.add(songId);
        await loadFavorites();
      }
    } catch (error: any) {
      console.error('Error toggling favorite:', error);
      throw new Error(error?.response?.data?.message ?? 'Erro ao atualizar favoritos');
    }
  };

  const refreshFavorites = async () => {
    await loadFavorites();
  };

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        isLoading,
        isFavorite,
        toggleFavorite,
        refreshFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }
  return context;
};
