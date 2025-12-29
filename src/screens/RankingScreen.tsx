import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Image,
  Alert,
  PanResponder,
} from 'react-native';
import { useMovies } from '../context/MovieContext';
import { Movie } from '../types';

const { width } = Dimensions.get('window');

const getRatingColor = (rating: number): string => {
  const colors: { [key: number]: string } = {
    10: '#FFFFFF', // White
    9: '#059669',  // Green
    8: '#34D399',  // Light green
    7: '#84CC16',  // Lime
    6: '#A3E635',  // Yellow-green
    5: '#F9A825',  // Yellow
    4: '#F59E0B',  // Orange
    3: '#F97316',  // Orange-red
    2: '#EF4444',  // Red-orange
    1: '#DC2626',  // Red
  };
  return colors[rating] || '#8b5cf6';
};

export default function RankingScreen() {
  const {
    currentMovie,
    getRandomMovie,
    setCurrentMovie,
    rateMovie,
    addToWatchlist,
    markAsFavorite,
    markAsWatched,
    markAsNotWatched,
  } = useMovies();

  const [showRatingButtons, setShowRatingButtons] = useState(false);
  const [movieHistory, setMovieHistory] = useState<Movie[]>([]);
  
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onStartShouldSetPanResponderCapture: () => false,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Detect strong RIGHT swipe (positive dx)
        const isRightSwipe = gestureState.dx > 20;
        const isHorizontal = Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
        return isRightSwipe && isHorizontal;
      },
      onMoveShouldSetPanResponderCapture: () => false,
      onPanResponderGrant: () => {
        console.log('Gesture started');
      },
      onPanResponderMove: (evt, gestureState) => {
        console.log('Moving:', gestureState.dx);
      },
      onPanResponderRelease: (evt, gestureState) => {
        console.log('Released:', gestureState.dx, 'History length:', movieHistory.length);
        // Swipe RIGHT significantly to go back (positive dx)
        if (gestureState.dx > 80 && movieHistory.length > 0) {
          console.log('Going back!');
          handleGoBack();
        }
      },
    })
  ).current;

  useEffect(() => {
    getRandomMovie();
  }, []);

  const loadNextMovie = () => {
    // Save current movie to history before loading next
    if (currentMovie) {
      console.log('Saving to history:', currentMovie.title);
      setMovieHistory(prev => {
        const newHistory = [...prev, currentMovie];
        console.log('New history length:', newHistory.length);
        return newHistory;
      });
    }
    getRandomMovie();
  };

  const handleGoBack = () => {
    console.log('handleGoBack called, history length:', movieHistory.length);
    if (movieHistory.length > 0) {
      const previousMovie = movieHistory[movieHistory.length - 1];
      console.log('Going back to:', previousMovie.title);
      console.log('Current movie before:', currentMovie?.title);
      
      // Remove from history and set as current
      setMovieHistory(prev => prev.slice(0, -1));
      setCurrentMovie(previousMovie);
      
      // Force a small delay to ensure state updates
      setTimeout(() => {
        console.log('Movie should now be:', previousMovie.title);
        console.log('Current movie after:', currentMovie?.title);
      }, 100);
    } else {
      console.log('No history to go back to');
    }
  };

  const handleRating = (rating: number) => {
    if (currentMovie) {
      rateMovie(currentMovie.id, rating);
      setShowRatingButtons(false);
      // Auto-load next movie after rating
      setTimeout(() => loadNextMovie(), 500);
    }
  };

  const handleWatchlist = () => {
    if (currentMovie) {
      addToWatchlist(currentMovie.id);
      loadNextMovie();
    }
  };

  const handleFavorite = () => {
    if (currentMovie) {
      markAsFavorite(currentMovie.id);
      loadNextMovie();
    }
  };

  const handleWatched = () => {
    if (currentMovie) {
      markAsWatched(currentMovie.id);
      loadNextMovie();
    }
  };

  const handleNotWatched = () => {
    if (currentMovie) {
      markAsNotWatched(currentMovie.id);
      loadNextMovie();
    }
  };

  if (!currentMovie) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>🎉 All done!</Text>
          <Text style={styles.subText}>You've rated, favorited, or added</Text>
          <Text style={styles.subText}>all available movies to your watchlist.</Text>
          <Text style={styles.subText}>Check out your lists to review them!</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.swipeableArea} {...panResponder.panHandlers}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.movieCard}>
            {currentMovie.poster && (
              <Image
                source={{ uri: currentMovie.poster }}
                style={styles.poster}
                resizeMode="contain"
              />
            )}
            <Text style={styles.title}>{currentMovie.title}</Text>
            <Text style={styles.year}>{currentMovie.year}</Text>
            <Text style={styles.director}>Directed by {currentMovie.director}</Text>
          {currentMovie.cast && currentMovie.cast.length > 0 && (
            <Text style={styles.cast}>Starring {currentMovie.cast.join(', ')}</Text>
          )}
          <View style={styles.genreContainer}>
            {currentMovie.genre.map((g, idx) => (
              <View key={idx} style={styles.genreBadge}>
                <Text style={styles.genreText}>{g}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity 
            style={styles.bioButton}
            onPress={() => Alert.alert(currentMovie.title, currentMovie.description)}
          >
            <Text style={styles.bioButtonText}>Bio</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionsContainer}>
          {showRatingButtons && (
            <View style={styles.ratingGrid}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                <TouchableOpacity
                  key={rating}
                  style={[styles.ratingButton, { backgroundColor: getRatingColor(rating) }]}
                  onPress={() => handleRating(rating)}
                >
                  <Text style={[styles.ratingButtonText, 
                    rating === 10 && { color: '#1a1625', fontWeight: 'bold' }
                  ]}>{rating}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.buttonGrid}>
            <TouchableOpacity
              style={[styles.gridButton, styles.rateButton]}
              onPress={() => setShowRatingButtons(!showRatingButtons)}
            >
              <Text style={styles.gridButtonText}>⭐ Rate</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.gridButton, styles.watchlistButton]}
              onPress={handleWatchlist}
            >
              <Text style={styles.gridButtonText}>📋 Watchlist</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.gridButton, styles.favoriteButton]}
              onPress={handleFavorite}
            >
              <Text style={styles.gridButtonText}>❤️ Favorite</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.gridButton, styles.skipButton]}
              onPress={loadNextMovie}
            >
              <Text style={styles.gridButtonText}>⏭️ Skip</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1625',
  },
  swipeableArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 20,
  },
  subText: {
    fontSize: 16,
    color: '#c4b5fd',
    marginBottom: 10,
    textAlign: 'center',
  },
  movieCard: {
    backgroundColor: '#2a2440',
    borderRadius: 18,
    padding: 6,
    marginBottom: 1,
    borderWidth: 3,
    borderColor: '#a78bfa',
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  poster: {
    width: '95%',
    aspectRatio: 0.67,
    borderRadius: 12,
    marginBottom: 1,
    borderWidth: 2,
    borderColor: '#c4b5fd',
    alignSelf: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#f0e7ff',
    marginBottom: 1,
    textAlign: 'center',
  },
  year: {
    fontSize: 12,
    color: '#c4b5fd',
    marginBottom: 1,
  },
  director: {
    fontSize: 11,
    color: '#a78bfa',
    marginBottom: 1,
  },
  cast: {
    fontSize: 11,
    color: '#c4b5fd',
    marginBottom: 1,
    fontStyle: 'italic',
  },
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  bioButton: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: '#6d28d9',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#a78bfa',
  },
  bioButtonText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#f0e7ff',
  },
  genreBadge: {
    backgroundColor: '#6d28d9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#a78bfa',
  },
  genreText: {
    color: '#f0e7ff',
    fontSize: 11,
    fontWeight: '600',
  },
  actionsContainer: {
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridButton: {
    width: (width - 40 - 8) / 2,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 3,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  gridButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  fullWidthButton: {
    width: '100%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 3,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  rateButton: {
    backgroundColor: '#f59e0b',
    borderColor: '#fbbf24',
  },
  watchlistButton: {
    backgroundColor: '#3b82f6',
    borderColor: '#60a5fa',
  },
  favoriteButton: {
    backgroundColor: '#ec4899',
    borderColor: '#f472b6',
  },
  watchedButton: {
    backgroundColor: '#059669',
    borderColor: '#34d399',
  },
  notWatchedButton: {
    backgroundColor: '#6366f1',
    borderColor: '#818cf8',
  },
  skipButton: {
    backgroundColor: '#8b5cf6',
    borderColor: '#a78bfa',
  },
  ratingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginBottom: 8,
  },
  ratingButton: {
    width: (width - 40 - 32) / 5 - 8,
    aspectRatio: 1,
    backgroundColor: '#7c3aed',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#c4b5fd',
    marginRight: 8,
    marginBottom: 8,
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 5,
  },
  ratingButtonText: {
    color: '#f0e7ff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#007aff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
