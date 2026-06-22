'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import GlobeScene from '@/components/GlobeScene';

interface Track {
  title: string;
  artist: string;
  listeners: number;
  cover?: string;
  preview?: string;
  enriched?: boolean;
}

interface CountryData {
  code: string;
  name: string;
  nameCN: string;
  flag: string;
  lat: number;
  lng: number;
  itunes: string;
  tracks: Track[];
}

interface ApiResponse {
  countries: Record<string, CountryData>;
  updated_at: number;
  total_countries: number;
  cached?: boolean;
}

export default function Home() {
  const [countryData, setCountryData] = useState<Record<string, CountryData>>({});
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<number>(0);
  const [totalCountries, setTotalCountries] = useState(0);

  // 播放器状态
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const selectedCodeRef = useRef(selectedCode);
  useEffect(() => { selectedCodeRef.current = selectedCode; }, [selectedCode]);

  // ═══════ 数据获取 + 自动刷新 ═══════
  const fetchData = useCallback(async () => {
    try {
      const resp = await fetch('/api/now-playing');
      const data: ApiResponse = await resp.json();
      setCountryData(data.countries || {});
      setLastUpdated(data.updated_at || Date.now());
      setTotalCountries(data.total_countries || 0);

      // 如果已选国家，更新曲目
      if (selectedCodeRef.current && data.countries[selectedCodeRef.current]) {
        setTracks(data.countries[selectedCodeRef.current].tracks || []);
      }
    } catch (e) {
      console.error('Failed to fetch now-playing:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // 每 10 分钟自动刷新
    const interval = setInterval(fetchData, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchData]);

  // ═══════ iTunes 富化：补封面 + 试听 URL ═══════
  const enrichTracks = useCallback(async (countryCode: string, baseTracks: Track[]) => {
    const country = countryData[countryCode];
    if (!country) return;

    // 先展示原始数据（即时反馈）
    setTracks(baseTracks.map(t => ({ ...t, enriched: false })));

    // 并行搜索每首歌的封面和试听
    const enriched = await Promise.all(
      baseTracks.map(async (track) => {
        try {
          const q = encodeURIComponent(`${track.artist} ${track.title}`.replace(/[·×/()（）]/g, ' ').replace(/\s+/g, '+'));
          const resp = await fetch(`https://itunes.apple.com/search?term=${q}&country=${country.itunes}&limit=1&media=music`);
          const data = await resp.json();
          const result = data.results?.[0];
          if (result) {
            return {
              ...track,
              cover: result.artworkUrl100 ? result.artworkUrl100.replace('100x100', '300x300') : undefined,
              preview: result.previewUrl || undefined,
              enriched: true,
            };
          }
        } catch { /* skip */ }
        return { ...track, enriched: true };
      })
    );

    // 只在用户还在看这个国家时更新
    if (selectedCodeRef.current === countryCode) {
      setTracks(enriched);
    }
  }, [countryData]);

  // ═══════ 选中国家 ═══════
  const handleSelect = useCallback((code: string) => {
    setSelectedCode(code);
    const country = countryData[code];
    if (country) {
      enrichTracks(code, country.tracks);
    }
  }, [countryData, enrichTracks]);

  // ═══════ 关闭面板 ═══════
  const handleClose = useCallback(() => {
    setSelectedCode(null);
    setTracks([]);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setCurrentTrack(null);
    setIsPlaying(false);
  }, []);

  // ═══════ 播放控制 ═══════
  const playTrack = useCallback((track: Track) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setCurrentTrack(track);
    setIsPlaying(false);

    if (track.preview) {
      const audio = new Audio(track.preview);
      audio.volume = 0.7;
      audio.onended = () => setIsPlaying(false);
      audio.oncanplay = () => {
        audio.play();
        setIsPlaying(true);
      };
      audioRef.current = audio;
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const setVolume = useCallback((v: string) => {
    if (audioRef.current) audioRef.current.volume = parseInt(v) / 100;
  }, []);

  // ═══════ ESC 关闭 ═══════
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedCode) handleClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [selectedCode, handleClose]);

  // ═══════ 光点数据 ═══════
  const globePoints = Object.values(countryData).map(c => ({
    code: c.code,
    nameCN: c.nameCN,
    name: c.name,
    flag: c.flag,
    lat: c.lat,
    lng: c.lng,
    tracks: c.tracks,
  }));

  const selectedCountry = selectedCode ? countryData[selectedCode] : null;

  return (
    <>
      {/* 地球 */}
      <GlobeScene
        countries={globePoints}
        selectedCode={selectedCode}
        onSelect={handleSelect}
      />

      {/* 顶部标题 */}
      <div className="title-bar">
        <h1>🌍 HERE THERE</h1>
        <p>看看世界上的人都在听什么歌</p>
      </div>

      {/* 加载遮罩 */}
      {loading && (
        <div className="loading-overlay">
          <div style={{ fontSize: 48 }}>🌍</div>
          <div className="loading-dots">
            <span></span><span></span><span></span>
          </div>
          <div className="loading-text">正在收集全球音乐数据...</div>
        </div>
      )}

      {/* 提示 */}
      {!loading && !selectedCode && (
        <div className="hint-badge">🌍 旋转地球 · 点击国家光点</div>
      )}

      {/* 右侧面板 */}
      <div id="music-panel" className={selectedCode ? 'open' : ''}>
        {selectedCountry && (
          <>
            <div className="panel-header">
              <div className="panel-title-group">
                <span className="panel-flag">{selectedCountry.flag}</span>
                <div>
                  <div className="panel-city">{selectedCountry.nameCN}</div>
                  <div className="panel-country">{selectedCountry.name}</div>
                </div>
              </div>
              <button className="panel-close-btn" onClick={handleClose}>✕</button>
            </div>
            <div className="track-list-wrapper">
              {tracks.map((track, i) => (
                <div
                  key={i}
                  className={`track-item ${currentTrack?.title === track.title && currentTrack?.artist === track.artist ? 'playing' : ''}`}
                  onClick={() => playTrack(track)}
                >
                  <div className={`track-rank ${i < 3 ? 'top3' : ''}`}>{i + 1}</div>
                  <div className="track-info">
                    <div className="track-name">{track.title}</div>
                    <div className="track-artist">{track.artist}</div>
                    {track.listeners > 0 && (
                      <div className="track-listeners">{track.listeners.toLocaleString()} 听众</div>
                    )}
                  </div>
                  <div className="track-play-icon">
                    {track.enriched === false ? '⏳' : track.preview ? '▶' : '🔇'}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* 底部播放器 */}
      <div id="player-bar" className={currentTrack ? 'active' : ''}>
        <div className="player-info">
          <div
            className="player-cover"
            style={currentTrack?.cover ? { backgroundImage: `url(${currentTrack.cover})` } : undefined}
          >
            {!currentTrack?.cover && '🎵'}
          </div>
          <div>
            <div className="player-track-title">{currentTrack?.title || '选择一首歌'}</div>
            <div className="player-track-artist">{currentTrack?.artist || ''}</div>
          </div>
        </div>
        <div className="player-controls">
          <button className="player-btn play-btn" onClick={togglePlay}>
            {isPlaying ? '⏸' : '▶'}
          </button>
          <input
            type="range"
            className="player-volume-slider"
            min="0"
            max="100"
            defaultValue="70"
            onChange={(e) => setVolume(e.target.value)}
          />
        </div>
      </div>

      {/* 底部状态栏 */}
      <div className="status-bar">
        <span>🌐 {totalCountries} 个国家</span>
        <span>
          {lastUpdated > 0 && `更新于 ${new Date(lastUpdated).toLocaleTimeString('zh-CN')} · `}
          每 10 分钟刷新
        </span>
      </div>
    </>
  );
}
