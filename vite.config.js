import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const AUDIO_EXTS = new Set(['.mp3', '.m4a', '.wav', '.ogg', '.flac']);

function autoMusicPlaylistPlugin() {
  const virtualModuleId = 'virtual:music-playlist';
  const resolvedVirtualModuleId = '\0' + virtualModuleId;

  function scanMusicDir(rootDir) {
    const musicDir = path.resolve(rootDir, 'public/music');
    if (!fs.existsSync(musicDir)) return [];

    return fs
      .readdirSync(musicDir)
      .filter((file) => AUDIO_EXTS.has(path.extname(file).toLowerCase()))
      .sort()
      .map((file, idx) => {
        const baseName = file.replace(/\.[^/.]+$/, '');
        // Support "Artist - Song Title.mp3" or just "Song Title.mp3"
        const parts = baseName.split(' - ');
        const artist = parts.length >= 2 ? parts[0].trim() : 'Nhạc của 2 đứa';
        const title = parts.length >= 2 ? parts.slice(1).join(' - ').trim() : baseName;
        return {
          id: `public-mp3-${idx}-${file}`,
          title,
          artist,
          type: 'audio',
          src: `./music/${encodeURIComponent(file)}`,
        };
      });
  }

  let rootDir = process.cwd();

  return {
    name: 'auto-music-playlist',
    configResolved(config) {
      rootDir = config.root;
    },
    resolveId(id) {
      if (id === virtualModuleId) return resolvedVirtualModuleId;
    },
    load(id) {
      if (id === resolvedVirtualModuleId) {
        const tracks = scanMusicDir(rootDir);
        return `export default ${JSON.stringify(tracks)};`;
      }
    },
    configureServer(server) {
      const musicDir = path.resolve(rootDir, 'public/music');
      if (fs.existsSync(musicDir)) {
        server.watcher.add(musicDir);
        const reload = (changedPath) => {
          if (changedPath.startsWith(musicDir)) {
            const mod = server.moduleGraph.getModuleById(resolvedVirtualModuleId);
            if (mod) server.moduleGraph.invalidateModule(mod);
            server.ws.send({ type: 'full-reload' });
          }
        };
        server.watcher.on('add', reload);
        server.watcher.on('unlink', reload);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), autoMusicPlaylistPlugin()],
  base: './',
});
