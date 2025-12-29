# Movie Rankr 🎬

A React Native Expo app for ranking and organizing your movie collection. Swipe through random movies, rate them, and build your all-time favorites list!

## Features

- **Random Movie Selection**: Get a random movie one at a time
- **Rate Movies**: Rank movies from 1-10
- **Add to Watchlist**: Save movies you want to watch later
- **Mark as Favorite**: Create your all-time favorites list
- **Track Watched Status**: Mark movies as watched or not watched
- **View Your Lists**: See your ranked movies, favorites, and watchlist organized in tabs

## Getting Started

### Prerequisites

- Node.js installed
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your phone (optional, for mobile testing)

### Installation

1. Navigate to the project directory:
   ```bash
   cd /Users/lukepatton/Code/movie-rankr
   ```

2. Install dependencies (already done):
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Run on your preferred platform:
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Press `w` for web browser
   - Scan QR code with Expo Go app on your phone

## Usage

### Ranking Movies

1. Open the app to see a random movie
2. Choose an action:
   - **Rate 1-10**: Tap to expand rating buttons, select your rating
   - **Add to Watchlist**: Save for later viewing
   - **All Time Favorite**: Mark as one of your favorites
   - **Watched**: Mark that you've seen it
   - **Have Not Watched**: Mark that you haven't seen it yet
   - **Skip to Next**: Get another random movie

### Viewing Your Lists

1. Tap the "My Lists" tab at the bottom
2. Switch between tabs:
   - **Ranked**: See all your rated movies sorted by score
   - **Favorites**: View your all-time favorite movies
   - **Watchlist**: Movies you want to watch

## Project Structure

```
movie-rankr/
├── App.tsx                 # Main app entry point
├── src/
│   ├── screens/
│   │   ├── RankingScreen.tsx    # Main ranking interface
│   │   └── MyListsScreen.tsx    # View your lists
│   ├── context/
│   │   └── MovieContext.tsx     # State management
│   ├── navigation/
│   │   └── AppNavigator.tsx     # Tab navigation
│   ├── data/
│   │   └── movies.ts            # Movie database
│   └── types/
│       └── index.ts             # TypeScript types
```

## Data Persistence

All your ratings, watchlist, favorites, and watched status are automatically saved to your device using AsyncStorage. Your data persists between app sessions!

## Technologies Used

- **React Native** - Mobile framework
- **Expo** - Development platform
- **TypeScript** - Type safety
- **React Navigation** - Navigation
- **AsyncStorage** - Data persistence

## Future Enhancements

- Add movie posters/images
- Integrate with TMDB API for real movie data
- Add search functionality
- Share your lists with friends
- Import/export your data
- Statistics and insights about your movie preferences

## License

MIT

---

Built with ❤️ for movie lovers
