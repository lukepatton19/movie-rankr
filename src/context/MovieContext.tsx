import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserMovieData, MovieRating, Movie } from '../types';
import { movies } from '../data/movies';

interface MovieContextType {
  currentMovie: Movie | null;
  userData: UserMovieData;
  getRandomMovie: () => void;
  setCurrentMovie: (movie: Movie | null) => void;
  rateMovie: (movieId: number, rating: number) => void;
  addToWatchlist: (movieId: number) => void;
  markAsFavorite: (movieId: number) => void;
  markAsWatched: (movieId: number) => void;
  markAsNotWatched: (movieId: number) => void;
  getAllRankedMovies: () => { movie: Movie; rating: number }[];
  updateTiebreaker: (rating: number, winnerId: number, loserId: number) => void;
  deleteRating: (movieId: number) => void;
  removeFromWatchlist: (movieId: number) => void;
  removeFromFavorites: (movieId: number) => void;
}

const MovieContext = createContext<MovieContextType | undefined>(undefined);

const STORAGE_KEY = '@movie_rankr_data';

export const MovieProvider = ({ children }: { children: ReactNode }) => {
  const [currentMovie, setCurrentMovie] = useState<Movie | null>(null);
  const [userData, setUserData] = useState<UserMovieData>({
    ratings: [],
    watchlist: [],
    favorites: [],
    watched: [],
    notWatched: [],
    tiebreakers: {},
  });

  // Load user data from storage on mount
  useEffect(() => {
    loadUserData();
  }, []);

  // Save user data whenever it changes
  useEffect(() => {
    saveUserData();
  }, [userData]);

  const loadUserData = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        setUserData(JSON.parse(data));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const saveUserData = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  };

  const getRandomMovie = () => {
    // Filter out movies that are already rated, in favorites, or in watchlist
    const ratedMovieIds = userData.ratings.map((r) => r.movieId);
    const excludedIds = [...ratedMovieIds, ...userData.favorites, ...userData.watchlist];
    const availableMovies = movies.filter((m) => !excludedIds.includes(m.id));
    
    if (availableMovies.length === 0) {
      // All movies have been rated or added to lists
      setCurrentMovie(null);
      return;
    }
    
    const randomIndex = Math.floor(Math.random() * availableMovies.length);
    setCurrentMovie(availableMovies[randomIndex]);
  };

  const rateMovie = (movieId: number, rating: number) => {
    setUserData((prev) => {
      const existingRatingIndex = prev.ratings.findIndex((r) => r.movieId === movieId);
      const newRatings = [...prev.ratings];

      if (existingRatingIndex >= 0) {
        newRatings[existingRatingIndex] = {
          movieId,
          rating,
          timestamp: Date.now(),
        };
      } else {
        newRatings.push({
          movieId,
          rating,
          timestamp: Date.now(),
        });
      }

      // Automatically mark as watched when rated
      const watched = prev.watched.includes(movieId)
        ? prev.watched
        : [...prev.watched, movieId];

      return {
        ...prev,
        ratings: newRatings,
        watched,
        notWatched: prev.notWatched.filter((id) => id !== movieId),
      };
    });
  };

  const addToWatchlist = (movieId: number) => {
    setUserData((prev) => ({
      ...prev,
      watchlist: prev.watchlist.includes(movieId)
        ? prev.watchlist
        : [...prev.watchlist, movieId],
    }));
  };

  const markAsFavorite = (movieId: number) => {
    setUserData((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(movieId)
        ? prev.favorites.filter((id) => id !== movieId)
        : [...prev.favorites, movieId],
    }));
  };

  const markAsWatched = (movieId: number) => {
    setUserData((prev) => ({
      ...prev,
      watched: prev.watched.includes(movieId)
        ? prev.watched
        : [...prev.watched, movieId],
      notWatched: prev.notWatched.filter((id) => id !== movieId),
    }));
  };

  const markAsNotWatched = (movieId: number) => {
    setUserData((prev) => ({
      ...prev,
      notWatched: prev.notWatched.includes(movieId)
        ? prev.notWatched
        : [...prev.notWatched, movieId],
      watched: prev.watched.filter((id) => id !== movieId),
    }));
  };

  const getAllRankedMovies = () => {
    return userData.ratings
      .map((rating) => {
        const movie = movies.find((m) => m.id === rating.movieId);
        return movie ? { movie, rating: rating.rating } : null;
      })
      .filter((item): item is { movie: Movie; rating: number } => item !== null)
      .sort((a, b) => {
        // First sort by rating
        if (b.rating !== a.rating) {
          return b.rating - a.rating;
        }
        // Then use tiebreaker scores
        const aTiebreaker = userData.tiebreakers?.[b.rating]?.[a.movie.id] || 0;
        const bTiebreaker = userData.tiebreakers?.[b.rating]?.[b.movie.id] || 0;
        return bTiebreaker - aTiebreaker;
      });
  };

  const updateTiebreaker = (rating: number, winnerId: number, loserId: number) => {
    setUserData((prev) => {
      const tiebreakers = { ...prev.tiebreakers };
      if (!tiebreakers[rating]) {
        tiebreakers[rating] = {};
      }
      // Winner gets +1, loser gets -1
      tiebreakers[rating][winnerId] = (tiebreakers[rating][winnerId] || 0) + 1;
      tiebreakers[rating][loserId] = (tiebreakers[rating][loserId] || 0) - 1;
      return { ...prev, tiebreakers };
    });
  };

  const deleteRating = (movieId: number) => {
    setUserData((prev) => ({
      ...prev,
      ratings: prev.ratings.filter((r) => r.movieId !== movieId),
    }));
  };

  const removeFromWatchlist = (movieId: number) => {
    setUserData((prev) => ({
      ...prev,
      watchlist: prev.watchlist.filter((id) => id !== movieId),
    }));
  };

  const removeFromFavorites = (movieId: number) => {
    setUserData((prev) => ({
      ...prev,
      favorites: prev.favorites.filter((id) => id !== movieId),
    }));
  };

  return (
    <MovieContext.Provider
      value={{
        currentMovie,
        userData,
        getRandomMovie,
        setCurrentMovie,
        rateMovie,
        addToWatchlist,
        markAsFavorite,
        markAsWatched,
        markAsNotWatched,
        getAllRankedMovies,
        updateTiebreaker,
        deleteRating,
        removeFromWatchlist,
        removeFromFavorites,
      }}
    >
      {children}
    </MovieContext.Provider>
  );
};

export const useMovies = () => {
  const context = useContext(MovieContext);
  if (!context) {
    throw new Error('useMovies must be used within a MovieProvider');
  }
  return context;
};
