import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  ReactNode,
  useRef,
} from 'react';
import { Audio, AVPlaybackStatus } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { songsAPI } from '../services/api';
import type { Song } from '../types';

interface PlayerContextData {
  currentSong: Song | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  queue: Song[];
  currentIndex: number;
  shuffle: boolean;
  repeat: 'off' | 'one' | 'all';
  isLoading: boolean;
  playSound: (song: Song, playlistQueue?: Song[]) => Promise<void>;
  pauseSound: () => Promise<void>;
  resumeSound: () => Promise<void>;
  stopSound: () => Promise<void>;
  seekTo: (position: number) => Promise<void>;
  nextSong: () => Promise<void>;
  previousSong: () => Promise<void>;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
}

const PlayerContext = createContext<PlayerContextData>({} as PlayerContextData);

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [queue, setQueue] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<'off' | 'one' | 'all'>('off');
  const [isLoading, setIsLoading] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    void setupAudio();
    void loadLastPlayed();
    return () => {
      void cleanupSound();
    };
  }, []);

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
      });
    } catch (error) {
      console.error('Error setting up audio:', error);
    }
  };

  const loadLastPlayed = async () => {
    try {
      const lastSongData = await AsyncStorage.getItem('last_song');
      const lastPosition = await AsyncStorage.getItem('last_position');
      if (lastSongData) {
        const song = JSON.parse(lastSongData) as Song;
        setCurrentSong(song ?? null);
        if (lastPosition) {
          setPosition(parseInt(lastPosition) ?? 0);
        }
      }
    } catch (error) {
      console.error('Error loading last played:', error);
    }
  };

  const saveCurrentState = async (song: Song, pos: number) => {
    try {
      await AsyncStorage.setItem('last_song', JSON.stringify(song));
      await AsyncStorage.setItem('last_position', pos.toString());
    } catch (error) {
      console.error('Error saving state:', error);
    }
  };

  const cleanupSound = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
    } catch (error) {
      console.error('Error cleaning up sound:', error);
    }
  };

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setPosition(status?.positionMillis ?? 0);
      setDuration(status?.durationMillis ?? 0);
      setIsPlaying(status?.isPlaying ?? false);

      if (status?.didJustFinish && !status?.isLooping) {
        void handleSongFinish();
      }
    }
  };

  const handleSongFinish = async () => {
    if (repeat === 'one') {
      await seekTo(0);
      await resumeSound();
    } else if (repeat === 'all' || currentIndex < queue.length - 1) {
      await nextSong();
    } else {
      setIsPlaying(false);
      await seekTo(0);
    }
  };

  const playSound = async (song: Song, playlistQueue?: Song[]) => {
    try {
      setIsLoading(true);
      await cleanupSound();

      setCurrentSong(song);

      if (!song?.youtube_url) {
        const { sound } = await Audio.Sound.createAsync(
          { uri: song?.audio_url ?? '' },
          { shouldPlay: true },
          onPlaybackStatusUpdate,
        );
        soundRef.current = sound;
      }

      setIsPlaying(true);

      if (playlistQueue && playlistQueue.length > 0) {
        setQueue(playlistQueue);
        const index = playlistQueue.findIndex((s) => s?.id === song?.id);
        setCurrentIndex(index >= 0 ? index : 0);
      } else {
        setQueue([song]);
        setCurrentIndex(0);
      }

      await saveCurrentState(song, 0);
      await songsAPI.registerPlay(song?.id ?? '');
    } catch (error) {
      console.error('Error playing sound:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const pauseSound = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.pauseAsync();
        setIsPlaying(false);
      }
    } catch (error) {
      console.error('Error pausing sound:', error);
    }
  };

  const resumeSound = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.playAsync();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error resuming sound:', error);
    }
  };

  const stopSound = async () => {
    try {
      await cleanupSound();
      setCurrentSong(null);
      setIsPlaying(false);
      setPosition(0);
      setDuration(0);
    } catch (error) {
      console.error('Error stopping sound:', error);
    }
  };

  const seekTo = async (positionMs: number) => {
    try {
      if (soundRef.current) {
        await soundRef.current.setPositionAsync(positionMs);
        setPosition(positionMs);
        if (currentSong) {
          await saveCurrentState(currentSong, positionMs);
        }
      }
    } catch (error) {
      console.error('Error seeking:', error);
    }
  };

  const nextSong = async () => {
    try {
      if (queue.length === 0) return;

      let nextIndex = currentIndex + 1;
      if (nextIndex >= queue.length) {
        if (repeat === 'all') {
          nextIndex = 0;
        } else {
          return;
        }
      }

      const nextSong = queue[nextIndex];
      if (nextSong) {
        setCurrentIndex(nextIndex);
        await playSound(nextSong, queue);
      }
    } catch (error) {
      console.error('Error playing next song:', error);
    }
  };

  const previousSong = async () => {
    try {
      if (queue.length === 0) return;

      if (position > 3000) {
        await seekTo(0);
        return;
      }

      let prevIndex = currentIndex - 1;
      if (prevIndex < 0) {
        if (repeat === 'all') {
          prevIndex = queue.length - 1;
        } else {
          return;
        }
      }

      const prevSong = queue[prevIndex];
      if (prevSong) {
        setCurrentIndex(prevIndex);
        await playSound(prevSong, queue);
      }
    } catch (error) {
      console.error('Error playing previous song:', error);
    }
  };

  const toggleShuffle = () => {
    setShuffle((prev) => !prev);
  };

  const toggleRepeat = () => {
    setRepeat((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  };

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        position,
        duration,
        queue,
        currentIndex,
        shuffle,
        repeat,
        isLoading,
        playSound,
        pauseSound,
        resumeSound,
        stopSound,
        seekTo,
        nextSong,
        previousSong,
        toggleShuffle,
        toggleRepeat,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within PlayerProvider');
  }
  return context;
};
