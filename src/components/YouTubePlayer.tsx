import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { loadYouTubeIframeApi, type YTPlayerInstance } from '../utils/youtube';

export interface YouTubePlayerHandle {
  play: () => void;
  pause: () => void;
  seekTo: (seconds: number) => void;
  setRate: (rate: number) => void;
  setMuted: (muted: boolean) => void;
  getCurrentTime: () => number;
}

interface YouTubePlayerProps {
  videoId: string;
  onReady?: () => void;
  onTimeUpdate?: (seconds: number) => void;
  onStateChange?: (state: number) => void;
  onError?: (code: number) => void;
}

export const YouTubePlayer = forwardRef<YouTubePlayerHandle, YouTubePlayerProps>(
  function YouTubePlayer({ videoId, onReady, onTimeUpdate, onStateChange, onError }, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const playerRef = useRef<YTPlayerInstance | null>(null);
    const readyRef = useRef(false);

    const callbacksRef = useRef({ onReady, onTimeUpdate, onStateChange, onError });
    callbacksRef.current = { onReady, onTimeUpdate, onStateChange, onError };

    useImperativeHandle(ref, () => ({
      play: () => {
        if (readyRef.current && playerRef.current) {
          try {
            playerRef.current.playVideo();
          } catch {
            // Ignore
          }
        }
      },
      pause: () => {
        if (readyRef.current && playerRef.current) {
          try {
            playerRef.current.pauseVideo();
          } catch {
            // Ignore
          }
        }
      },
      seekTo: (seconds: number) => {
        if (readyRef.current && playerRef.current) {
          try {
            playerRef.current.seekTo(seconds, true);
          } catch {
            // Ignore
          }
        }
      },
      setRate: (rate: number) => {
        if (readyRef.current && playerRef.current) {
          try {
            playerRef.current.setPlaybackRate(rate);
          } catch {
            // Ignore
          }
        }
      },
      setMuted: (muted: boolean) => {
        if (readyRef.current && playerRef.current) {
          try {
            if (muted) playerRef.current.mute();
            else playerRef.current.unMute();
          } catch {
            // Ignore
          }
        }
      },
      getCurrentTime: () => {
        if (readyRef.current && playerRef.current) {
          try {
            return playerRef.current.getCurrentTime() || 0;
          } catch {
            return 0;
          }
        }
        return 0;
      },
    }));

    useEffect(() => {
      let cancelled = false;
      readyRef.current = false;

      const init = async () => {
        try {
          const YT = await loadYouTubeIframeApi();
          if (cancelled || !mountRef.current) return;

          mountRef.current.innerHTML = '';
          const playerHost = document.createElement('div');
          mountRef.current.appendChild(playerHost);

          playerRef.current = new YT.Player(playerHost, {
            videoId,
            width: '100%',
            height: '100%',
            playerVars: {
              rel: 0,
              modestbranding: 1,
              playsinline: 1,
              enablejsapi: 1,
              origin: window.location.origin,
            },
            events: {
              onReady: () => {
                if (cancelled) return;
                readyRef.current = true;
                callbacksRef.current.onReady?.();
              },
              onStateChange: (ev) => {
                if (cancelled) return;
                callbacksRef.current.onStateChange?.(ev.data);
              },
              onError: (ev) => {
                if (cancelled) return;
                callbacksRef.current.onError?.(ev.data);
              },
            },
          });
        } catch {
          if (!cancelled) {
            callbacksRef.current.onError?.(-1);
          }
        }
      };

      void init();

      const pollTimer = window.setInterval(() => {
        if (!readyRef.current || !playerRef.current) return;
        try {
          const state = playerRef.current.getPlayerState();
          if (state === 1) {
            const t = playerRef.current.getCurrentTime();
            callbacksRef.current.onTimeUpdate?.(t);
          }
        } catch {
          // Ignore
        }
      }, 100);

      return () => {
        cancelled = true;
        window.clearInterval(pollTimer);
        readyRef.current = false;
        try {
          playerRef.current?.destroy();
        } catch {
          // Ignore
        }
        playerRef.current = null;
      };
    }, [videoId]);

    return (
      <div className="yt-player-frame">
        <div ref={mountRef} className="yt-player-mount" />
      </div>
    );
  },
);
