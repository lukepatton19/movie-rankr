import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Modal,
  Alert,
} from 'react-native';
import { useMovies } from '../context/MovieContext';
import { movies } from '../data/movies';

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

export default function MyListsScreen() {
  const { userData, getAllRankedMovies, removeFromWatchlist, removeFromFavorites, deleteRating, rateMovie } = useMovies();

  const rankedMovies = getAllRankedMovies();
  const favoriteMovies = movies.filter((m) => userData.favorites.includes(m.id));
  const watchlistMovies = movies.filter((m) => userData.watchlist.includes(m.id));

  const [selectedTab, setSelectedTab] = React.useState<'ranked' | 'favorites' | 'watchlist'>(
    'ranked'
  );
  const [editModalVisible, setEditModalVisible] = React.useState(false);
  const [selectedMovie, setSelectedMovie] = React.useState<any>(null);
  const [selectedRating, setSelectedRating] = React.useState<number | null>(null);

  const handleDeleteRanked = (movieId: number, movieTitle: string) => {
    Alert.alert(
      'Delete Movie',
      `Remove "${movieTitle}" from your ranked list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteRating(movieId),
        },
      ]
    );
  };

  const handleDeleteFromList = (movieId: number, movieTitle: string, listType: 'watchlist' | 'favorites') => {
    Alert.alert(
      `Remove from ${listType === 'watchlist' ? 'Watchlist' : 'Favorites'}`,
      `Remove "${movieTitle}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            if (listType === 'watchlist') {
              removeFromWatchlist(movieId);
            } else {
              removeFromFavorites(movieId);
            }
          },
        },
      ]
    );
  };

  const handleEditRating = (movie: any, currentRating: number) => {
    setSelectedMovie(movie);
    setSelectedRating(currentRating);
    setEditModalVisible(true);
  };

  const handleSaveRating = (newRating: number) => {
    if (selectedMovie) {
      rateMovie(selectedMovie.id, newRating);
      setEditModalVisible(false);
      setSelectedMovie(null);
      setSelectedRating(null);
    }
  };

  const renderRankedMovie = ({ item }: { item: { movie: any; rating: number } }) => (
    <View style={styles.movieItem}>
      {item.movie.poster && (
        <Image
          source={{ uri: item.movie.poster }}
          style={styles.moviePoster}
          resizeMode="cover"
        />
      )}
      <View style={styles.movieContent}>
        <View style={[styles.ratingBadge, { backgroundColor: getRatingColor(item.rating) }]}>
          <Text style={[styles.ratingText, 
            item.rating === 10 && { color: '#1a1625', fontWeight: 'bold' }
          ]}>{item.rating}</Text>
        </View>
        <View style={styles.movieInfo}>
          <Text style={styles.movieTitle}>{item.movie.title}</Text>
          <Text style={styles.movieYear}>{item.movie.year}</Text>
        </View>
      </View>
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEditRating(item.movie, item.rating)}
        >
          <Text style={styles.buttonIcon}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteRanked(item.movie.id, item.movie.title)}
        >
          <Text style={styles.buttonIcon}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderMovie = ({ item }: { item: any }) => (
    <View style={styles.movieItem}>
      {item.poster && (
        <Image
          source={{ uri: item.poster }}
          style={styles.moviePoster}
          resizeMode="cover"
        />
      )}
      <View style={styles.movieInfo}>
        <Text style={styles.movieTitle}>{item.title}</Text>
        <Text style={styles.movieYear}>
          {item.year} • {item.director}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteFromList(item.id, item.title, selectedTab as 'watchlist' | 'favorites')}
      >
        <Text style={styles.buttonIcon}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>My Lists</Text>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'ranked' && styles.activeTab]}
          onPress={() => setSelectedTab('ranked')}
        >
          <Text style={[styles.tabText, selectedTab === 'ranked' && styles.activeTabText]}>
            Ranked ({rankedMovies.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, selectedTab === 'favorites' && styles.activeTab]}
          onPress={() => setSelectedTab('favorites')}
        >
          <Text style={[styles.tabText, selectedTab === 'favorites' && styles.activeTabText]}>
            Favorites ({favoriteMovies.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, selectedTab === 'watchlist' && styles.activeTab]}
          onPress={() => setSelectedTab('watchlist')}
        >
          <Text style={[styles.tabText, selectedTab === 'watchlist' && styles.activeTabText]}>
            Watchlist ({watchlistMovies.length})
          </Text>
        </TouchableOpacity>
      </View>

      {selectedTab === 'ranked' && (
        <FlatList
          data={rankedMovies}
          renderItem={renderRankedMovie}
          keyExtractor={(item) => item.movie.id.toString()}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No rated movies yet. Start ranking!</Text>
          }
        />
      )}

      {selectedTab === 'favorites' && (
        <FlatList
          data={favoriteMovies}
          renderItem={renderMovie}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No favorite movies yet.</Text>
          }
        />
      )}

      {selectedTab === 'watchlist' && (
        <FlatList
          data={watchlistMovies}
          renderItem={renderMovie}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Your watchlist is empty.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1625',
  },
  header: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#f0e7ff',
    padding: 20,
    paddingBottom: 20,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#2a2440',
    alignItems: 'center',
    marginRight: 8,
    borderWidth: 3,
    borderColor: '#6d28d9',
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  activeTab: {
    backgroundColor: '#7c3aed',
    borderColor: '#c4b5fd',
    transform: [{ scale: 1.05 }],
  },
  tabText: {
    color: '#a78bfa',
    fontSize: 15,
    fontWeight: 'bold',
  },
  activeTabText: {
    color: '#fff',
    fontSize: 16,
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
  },
  movieItem: {
    flexDirection: 'row',
    backgroundColor: '#2a2440',
    padding: 18,
    borderRadius: 20,
    marginBottom: 14,
    borderWidth: 3,
    borderColor: '#7c3aed',
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  moviePoster: {
    width: 70,
    height: 105,
    borderRadius: 12,
    marginRight: 14,
    borderWidth: 3,
    borderColor: '#a78bfa',
  },
  movieContent: {
    flex: 1,
    flexDirection: 'row',
  },
  ratingBadge: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#f59e0b',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 3,
    borderColor: '#fde047',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 6,
  },
  ratingText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  movieInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  movieTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#f0e7ff',
    marginBottom: 6,
  },
  movieYear: {
    fontSize: 14,
    color: '#c4b5fd',
  },
  emptyText: {
    color: '#a78bfa',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 40,
  },
  actionButtons: {
    flexDirection: 'column',
    gap: 8,
  },
  editButton: {
    backgroundColor: '#3b82f6',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#60a5fa',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#f87171',
  },
  buttonIcon: {
    fontSize: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#2a2440',
    borderRadius: 28,
    padding: 28,
    width: '100%',
    maxWidth: 400,
    borderWidth: 4,
    borderColor: '#a78bfa',
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f0e7ff',
    textAlign: 'center',
    marginBottom: 12,
  },
  modalMovieTitle: {
    fontSize: 18,
    color: '#c4b5fd',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#a78bfa',
    textAlign: 'center',
    marginBottom: 20,
  },
  ratingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 24,
    gap: 10,
  },
  modalRatingButton: {
    width: 60,
    height: 60,
    backgroundColor: '#7c3aed',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#c4b5fd',
  },
  currentRating: {
    backgroundColor: '#f59e0b',
    borderColor: '#fde047',
  },
  modalRatingText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f0e7ff',
  },
  cancelButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#818cf8',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
