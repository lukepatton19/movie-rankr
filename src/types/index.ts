export interface Movie {
  id: number;
  title: string;
  year: number;
  director: string;
  cast?: string[];
  genre: string[];
  poster?: string;
  description: string;
}

export interface MovieRating {
  movieId: number;
  rating: number; // 1-10
  timestamp: number;
}

export interface MovieStatus {
  movieId: number;
  status: 'watched' | 'not-watched' | 'watchlist' | 'favorite';
  timestamp: number;
}

export interface UserMovieData {
  ratings: MovieRating[];
  watchlist: number[];
  favorites: number[];
  watched: number[];
  notWatched: number[];
  tiebreakers?: { [rating: number]: { [movieId: number]: number } };
}
