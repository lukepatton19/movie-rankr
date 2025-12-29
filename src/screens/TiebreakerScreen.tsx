import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useMovies } from '../context/MovieContext';
import { movies } from '../data/movies';

export default function TiebreakerScreen() {
  const { getAllRankedMovies, updateTiebreaker } = useMovies();
  const [currentRating, setCurrentRating] = useState<number | null>(null);
  const [tiedMovies, setTiedMovies] = useState<any[]>([]);
  const [currentPair, setCurrentPair] = useState<[any, any] | null>(null);
  const [comparisons, setComparisons] = useState<any[]>([]);

  useEffect(() => {
    findTiedMovies();
  }, []);

  const findTiedMovies = () => {
    const rankedMovies = getAllRankedMovies();
    const ratingGroups: { [key: number]: any[] } = {};

    rankedMovies.forEach((item) => {
      if (!ratingGroups[item.rating]) {
        ratingGroups[item.rating] = [];
      }
      ratingGroups[item.rating].push(item.movie);
    });

    // Find first rating with multiple movies, starting from highest rating (10 down to 1)
    for (let rating = 10; rating >= 1; rating--) {
      if (ratingGroups[rating] && ratingGroups[rating].length > 1) {
        setCurrentRating(rating);
        setTiedMovies(ratingGroups[rating]);
        startComparisons(ratingGroups[rating]);
        return;
      }
    }

    setCurrentRating(null);
    setTiedMovies([]);
  };

  const startComparisons = (movies: any[]) => {
    if (movies.length >= 2) {
      setCurrentPair([movies[0], movies[1]]);
    }
  };

  const handleChoice = (winner: any, loser: any) => {
    if (!currentPair || !currentRating) return;

    // Record the comparison
    const newComparisons = [...comparisons, { winner: winner.id, loser: loser.id }];
    setComparisons(newComparisons);

    // Update tiebreaker rankings
    updateTiebreaker(currentRating, winner.id, loser.id);

    // Clear current pair to make movies disappear
    setCurrentPair(null);

    // Find next pair after a brief delay
    setTimeout(() => {
      const remainingMovies = tiedMovies.filter(
        (m) => m.id !== currentPair[0].id && m.id !== currentPair[1].id
      );

      if (remainingMovies.length > 0) {
        // More movies to compare
        if (remainingMovies.length === 1) {
          // Compare with winner
          setCurrentPair([winner, remainingMovies[0]]);
        } else {
          setCurrentPair([remainingMovies[0], remainingMovies[1]]);
        }
      } else {
        // Done with this rating group, find next
        findTiedMovies();
      }
    }, 300);
  };

  if (!currentRating || !currentPair) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.centerContent}>
          <Text style={styles.title}>🏆 Tiebreaker</Text>
          <Text style={styles.message}>
            {tiedMovies.length === 0
              ? "No tied movies! All your ratings are unique."
              : "Great! You've ranked all tied movies."}
          </Text>
          <TouchableOpacity style={styles.refreshButton} onPress={findTiedMovies}>
            <Text style={styles.refreshButtonText}>Check Again</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>🏆 Tiebreaker: Rating {currentRating}/10</Text>
        <Text style={styles.subtitle}>Which movie is better?</Text>

        <View style={styles.comparisonContainer}>
          <TouchableOpacity
            style={styles.movieCard}
            onPress={() => handleChoice(currentPair[0], currentPair[1])}
          >
            {currentPair[0].poster && (
              <Image
                source={{ uri: currentPair[0].poster }}
                style={styles.poster}
                resizeMode="cover"
              />
            )}
            <Text style={styles.movieTitle}>{currentPair[0].title}</Text>
            <Text style={styles.movieYear}>{currentPair[0].year}</Text>
            <Text style={styles.movieDirector}>{currentPair[0].director}</Text>
            <View style={styles.genreContainer}>
              {currentPair[0].genre.map((g: string, idx: number) => (
                <View key={idx} style={styles.genreBadge}>
                  <Text style={styles.genreText}>{g}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>

          <Text style={styles.vsText}>VS</Text>

          <TouchableOpacity
            style={styles.movieCard}
            onPress={() => handleChoice(currentPair[1], currentPair[0])}
          >
            {currentPair[1].poster && (
              <Image
                source={{ uri: currentPair[1].poster }}
                style={styles.poster}
                resizeMode="cover"
              />
            )}
            <Text style={styles.movieTitle}>{currentPair[1].title}</Text>
            <Text style={styles.movieYear}>{currentPair[1].year}</Text>
            <Text style={styles.movieDirector}>{currentPair[1].director}</Text>
            <View style={styles.genreContainer}>
              {currentPair[1].genre.map((g: string, idx: number) => (
                <View key={idx} style={styles.genreBadge}>
                  <Text style={styles.genreText}>{g}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1625',
  },
  scrollContent: {
    padding: 12,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f0e7ff',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#c4b5fd',
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '600',
  },
  message: {
    fontSize: 18,
    color: '#c4b5fd',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  comparisonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
  },
  movieCard: {
    backgroundColor: '#2a2440',
    borderRadius: 12,
    padding: 4,
    flex: 1,
    borderWidth: 2,
    borderColor: '#a78bfa',
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  poster: {
    width: '100%',
    aspectRatio: 0.75,
    borderRadius: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#8b5cf6',
  },
  movieTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#f0e7ff',
    marginBottom: 1,
    textAlign: 'center',
  },
  movieYear: {
    fontSize: 9,
    color: '#c4b5fd',
    marginBottom: 1,
    textAlign: 'center',
  },
  movieDirector: {
    fontSize: 8,
    color: '#a78bfa',
    marginBottom: 2,
    textAlign: 'center',
  },
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 2,
  },
  genreBadge: {
    backgroundColor: '#6d28d9',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: 2,
    marginBottom: 2,
    borderWidth: 1,
    borderColor: '#a78bfa',
  },
  genreText: {
    color: '#f0e7ff',
    fontSize: 8,
    fontWeight: '600',
  },
  vsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fde047',
    textAlign: 'center',
    paddingHorizontal: 2,
    textShadowColor: '#8b5cf6',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  refreshButton: {
    backgroundColor: '#8b5cf6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#a78bfa',
  },
  refreshButtonText: {
    color: '#f0e7ff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
