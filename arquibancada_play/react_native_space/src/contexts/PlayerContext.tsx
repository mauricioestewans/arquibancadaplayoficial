import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useRef,
  ReactNode,
} from 'react';
import { Audio, AVPlaybackStatus } from 'expo-av';
import YoutubePlayer, { YoutubeIframeRef } from 'react-native-youtube-iframe';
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

const getYoutubeId = (url?: string | null): string | null => {
  if (!url) return null;
  const match = url.match(
    /(?:v=|youtu\.be\/|music\.youtube\.com\/watch\?v=)([^&?/]+)/,
  );
  return match ? match[1] : null;
};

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
  const [ytVideoId, setYtVideoId] = useState<string | null>(null);
  const [ytPlaying, setYtPlaying] = useState(false);

  const soundRef = useRef<Audio.Sound | null>(null);
  const ytRef = useRef<YoutubeIframeRef>(null);
  const ytPollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const repeatRef = useRef(repeat);
  const currentIndexRef = useRef(currentIndex);
  const queueRef = useRef(queue);

  useEffect(() => {
    repeatRef.current = repeat;
  }, [repeat]);
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);
  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    void setupAudio();
    void loadLastPlayed();
    return () => {
      void cleanupSound();
      stopYtPoll();
    };
  }, []);

  useEffect(() => {
    if (ytVideoId && ytPlaying) {
      startYtPoll();
    } else {
      stopYtPoll();
    }
  }, [ytVideoId, ytPlaying]);

  const startYtPoll = () => {
    stopYtPoll();
    ytPollRef.current = setInterval(() => {
      if (!ytRef.current) {
        return;
      }
      const ref = ytRef.current;
      void ref.getCurrentTime().then((currentTime) => {
        setPosition(Math.floor(currentTime * 1000));
        void ref.getDuration().then((dur) => {
          if (dur > 0) {
            setDuration(Math.floor(dur * 1000));
          }
        });
      });
    }, 500);
  };

  const stopYtPoll = () => {
    if (ytPollRef.current) {
      clearInterval(ytPollRef.current);
      ytPollRef.current = null;
    }
  };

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
    if (repeatRef.current === 'one') {
      await seekTo(0);
      await resumeSound();
    } else if (
      repeatRef.current === 'all' ||
      currentIndexRef.current < queueRef.current.length - 1
    ) {
      await nextSong();
    } else {
      setIsPlaying(false);
      await seekTo(0);
    }
  };

  const handleYTStateChange = async (state: string) => {
    if (state === 'playing') {
      setIsPlaying(true);
      setYtPlaying(true);
    } else if (state === 'paused') {
      setIsPlaying(false);
    } else if (state === 'ended') {
      setYtPlaying(false);
      setIsPlaying(false);
      await handleSongFinish();
    }
  };

  const playSound = async (song: Song, playlistQueue?: Song[]) => {
    try {
      setIsLoading(true);
      await cleanupSound();
      stopYtPoll();

      setCurrentSong(song);
      setPosition(0);
      setDuration(0);

      const ytId = getYoutubeId(song?.youtube_url);

      if (ytId) {
        setYtVideoId(ytId);
        setYtPlaying(true);
      } else {
        setYtVideoId(null);
        setYtPlaying(false);
        const { sound } = await Audio.Sound.createAsync(
          { uri: song?.audio_url ?? '' },
          { shouldPlay: true },
          onPlaybackStatusUpdate,
        );
        soundRef.current = sound;
      }

      setIsPlaying(true);

      const newQueue =
        playlistQueue && playlistQueue.length > 0 ? playlistQueue : [song];
      const index = newQueue.findIndex((s) => s?.id === song?.id);
      setQueue(newQueue);
      setCurrentIndex(index >= 0 ? index : 0);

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
      if (ytVideoId) {
        setYtPlaying(false);
        setIsPlaying(false);
      } else if (soundRef.current) {
        await soundRef.current.pauseAsync();
        setIsPlaying(false);
      }
    } catch (error) {
      console.error('Error pausing sound:', error);
    }
  };

  const resumeSound = async () => {
    try {
      if (ytVideoId) {
        setYtPlaying(true);
        setIsPlaying(true);
      } else if (soundRef.current) {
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
      setYtVideoId(null);
      setYtPlaying(false);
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
      if (ytVideoId && ytRef.current) {
        ytRef.current.seekTo(positionMs / 1000, true);
        setPosition(positionMs);
      } else if (soundRef.current) {
        await soundRef.current.setPositionAsync(positionMs);
        setPosition(positionMs);
      }
      if (currentSong) {
        await saveCurrentState(currentSong, positionMs);
      }
    } catch (error) {
      console.error('Error seeking:', error);
    }
  };

  const nextSong = async () => {
    try {
      const q = queueRef.current;
      if (q.length === 0) return;

      let nextIndex = currentIndexRef.current + 1;
      if (nextIndex >= q.length) {
        if (repeatRef.current === 'all') {
          nextIndex = 0;
        } else {
          return;
        }
      }

      const next = q[nextIndex];
      if (next) {
        setCurrentIndex(nextIndex);
        await playSound(next, q);
      }
    } catch (error) {
      console.error('Error playing next song:', error);
    }
  };

  const previousSong = async () => {
    try {
      const q = queueRef.current;
      if (q.length === 0) return;

      if (position > 3000) {
        await seekTo(0);
        return;
      }

      let prevIndex = currentIndexRef.current - 1;
      if (prevIndex < 0) {
        if (repeatRef.current === 'all') {
          prevIndex = q.length - 1;
        } else {
          return;
        }
      }

      const prev = q[prevIndex];
      if (prev) {
        setCurrentIndex(prevIndex);
        await playSound(prev, q);
      }
    } catch (error) {
      console.error('Error playing previous song:', error);
    }
  };

  const toggleShuffle = () => {
    setShuffle((prev) => {
      const next = !prev;
      if (next && queueRef.current.length > 1) {
        const currentSongItem = queueRef.current[currentIndexRef.current];
        const rest = queueRef.current.filter(
          (_, i) => i !== currentIndexRef.current,
        );
        for (let i = rest.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [rest[i], rest[j]] = [rest[j], rest[i]];
        }
        const shuffled = currentSongItem ? [currentSongItem, ...rest] : rest;
        setQueue(shuffled);
        setCurrentIndex(0);
      }
      return next;
    });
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
      {ytVideoId ? (
        <YoutubePlayer
          ref={ytRef}
          height={0}
          width={0}
          videoId={ytVideoId}
          play={ytPlaying}
          onChangeState={handleYTStateChange}
          webViewProps={{
            style: { height: 0, width: 0, opacity: 0 },
          }}
        />
      ) : null}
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
