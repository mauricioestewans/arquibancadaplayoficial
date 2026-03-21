export interface User {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  favorite_team_id?: string;
  favoriteTeam?: Team;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  name: string;
  city: string;
  state: string;
  shield_url: string;
  description: string;
  history: string;
  mission: string;
  foundation_year: number;
  members_count: number;
  created_at: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  composer: string;
  team_id: string;
  team?: Team;
  duration: number;
  audio_url: string;
  cover_url: string;
  youtube_url?: string;
  plays_count: number;
  created_at: string;
}

export interface Playlist {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  cover_url?: string;
  songs?: PlaylistSong[];
  created_at: string;
  updated_at: string;
}

export interface PlaylistSong {
  id: string;
  playlist_id: string;
  song_id: string;
  song: Song;
  position: number;
  added_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  song_id: string;
  song: Song;
  created_at: string;
}

export interface PlayHistory {
  id: string;
  user_id: string;
  song_id: string;
  song: Song;
  played_at: string;
}

export interface Director {
  id: string;
  team_id: string;
  name: string;
  position: string;
  order: number;
}

export interface Banner {
  id: string;
  image_url: string;
  title?: string;
  link?: string;
  order: number;
  active: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface HomeData {
  banners: Banner[];
  topSongs: Song[];
  featuredSongs: Song[];
}

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  Library: undefined;
  Profile: undefined;
};

export type HomeStackParamList = {
  HomeScreen: undefined;
  Player: { song: Song };
  TeamDetail: { teamId: string };
};

export type LibraryStackParamList = {
  LibraryScreen: undefined;
  PlaylistDetail: { playlistId: string };
  CreatePlaylist: undefined;
  EditPlaylist: { playlistId: string };
};

export type ProfileStackParamList = {
  ProfileScreen: undefined;
  EditProfile: undefined;
};
