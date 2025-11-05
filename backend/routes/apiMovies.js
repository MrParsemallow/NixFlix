import express from 'express';
import TorrentSearchApi from 'torrent-search-api';
import fsp from 'fs/promises';
import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import WebTorrent from 'webtorrent';

// Map to store download progress using torrent infoHash
const progressMap = new Map()

// Resolve __dirname and __filename in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create Express router and WebTorrent client
const router = express.Router();
const client = new WebTorrent();
const ONE_HOUR = 60 * 60 * 1000;   // 1 hour in milliseconds

// Path where torrent data will be stored
const DOWNLOAD_PATH = path.join(__dirname, '..', 'public', 'torrents');

// Enable public torrent providers like The Pirate Bay
TorrentSearchApi.enablePublicProviders();

router.get('/getBay', async (req, res) => {
    const query = req.query.q;

    // Validate query
    if (!query) {
        return res.status(400).json({ error: "Missing search query `q`" });
    }

    try {
        // Search torrents by query
        const torrents = await TorrentSearchApi.search(query, 'Movies', 20);

        // Sort by seeders and pick top
        const sorted = torrents.sort((a, b) => b.seeds - a.seeds);
        const top = sorted[0];

        // Get magnet link for top result
        const magnet = await TorrentSearchApi.getMagnet(torrents[0]);
        res.json(magnet);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch results." });
    }
});

router.get('/progress', (req, res) => {
    const magnet = req.query.magnet;

    // Helper to extract infoHash from magnet
    function getInfoHash(magnet) {
        const match = magnet.match(/btih:([a-fA-F0-9]{40})/);
        return match ? match[1].toLowerCase() : null;
    }

    const infoHash = getInfoHash(magnet);
    if (!infoHash) return res.status(400).json({ error: "Invalid magnet" });

    // Check if progress exists for infoHash
    const progress = progressMap.get(infoHash);
    if (progress == null) {
        return res.status(404).json({ error: "Progress not available yet" });
    }

    res.json({ progress });
});

router.get('/stream', async (req, res) => {
    const magnet = req.query.magnet;
    let started = "";

    // Validate magnet format
    if (!magnet || !magnet.startsWith('magnet:?xt=urn:btih:')) {
        return res.status(400).send('❌ Invalid or missing magnet link');
    }

    function getInfoHash(magnet) {
        const match = magnet.match(/btih:([a-fA-F0-9]{40})/);
        return match ? match[1].toLowerCase() : null;
    }

    const infoHash = getInfoHash(magnet);
    if (!infoHash) return res.status(400).send("❌ Invalid magnet format");

    // Recursively find first video file in a folder
    async function findVideoFileRecursive(dir) {
        const entries = await fsp.readdir(dir, { withFileTypes: true });

        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);

            if (entry.isDirectory()) {
                const nested = await findVideoFileRecursive(fullPath);
                if (nested) return nested;
            }

            if (entry.isFile() && /\.(mp4|mkv|webm)$/i.test(entry.name)) {
                return fullPath;
            }
        }

        return null;
    }

    // Try to stream previously downloaded video from disk
    async function tryStreamLocal(magnet, req, res) {
        const infoHash = getInfoHash(magnet);
        if (!infoHash) return false;

        const folderPath = path.join(DOWNLOAD_PATH, infoHash);

        try {
            const stat = await fsp.stat(folderPath);

            if (!stat.isDirectory()) return false;

            const videoPath = await findVideoFileRecursive(folderPath);

            if (!videoPath) return false;

            console.log(`⚠️ Found cached video: ${videoPath}`);
            await streamFile(videoPath, req, res);
            return true;
        } catch (err) {
            console.warn(`❌ tryStreamLocal failed:`, err.message);
            return false;
        }
    }

    // Attempt to stream from local cache first
    const localStreamed = await tryStreamLocal(magnet, req, res);
    if (localStreamed || res.headersSent) {
        console.log("✅ Local stream succeeded, skipping torrent logic.");
        return;
    }

    console.log('🧲 Adding torrent…');

    client.add(magnet, { path: path.join(DOWNLOAD_PATH, infoHash) }, torrent => {
        // Find video file in torrent
        const file = torrent.files.find(f => f.name.match(/\.(mp4|mkv|webm)$/i));
        if (!file) return res.status(404).send('❌ No playable video file found');

        const dirPath = path.join(DOWNLOAD_PATH, infoHash);
        const filePath = path.join(dirPath, file.name);

        console.log(`🎥 Streaming: ${file.name}`);

        // Track download progress
        torrent.on('download', () => {
            started = file.name;
            const percent = +(torrent.progress * 100).toFixed(2);
            progressMap.set(infoHash, percent);
        });

        // When download completes, try local stream and cleanup
        torrent.on('done', () => {
            console.log('✅ Torrent download complete');
            tryStreamLocal(magnet, req, res);
            cleanup()
        });

        // Function to destroy torrent and delete files after timeout
        const cleanup = () => {
            console.log('🧹 Destroying torrent now…');
            torrent.destroy(() => {
                setTimeout(() => {
                    fs.rm(dirPath, { recursive: true, force: true }, (err) => {
                        if (err) {
                            console.error('❌ Directory delete failed:', err.message);
                        } else {
                            console.log('🗑️ Deleted directory:', dirPath);
                        }
                    });
                }, ONE_HOUR);
            });
        };
        // Optional: destroy torrent on connection close
        //res.on('close', cleanup);

        // Stream with HTTP range support (currently commented out)
        /* const total = file.length;
         const range = req.headers.range;

         if (range) {
             const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
             const start = parseInt(startStr, 10);
             const end = endStr ? parseInt(endStr, 10) : total - 1;

             res.writeHead(206, {
                 'Content-Range': `bytes ${start}-${end}/${total}`,
                 'Accept-Ranges': 'bytes',
                 'Content-Length': end - start + 1,
                 'Content-Type': 'video/mp4'
             });

             const MIN_READY_BYTES = 512 * 1024; // 1 MB or just try with 0

             const waitAndStream = () => {
                 if (torrent.downloaded > MIN_READY_BYTES) {
                     console.log(`🔁 Enough data buffered: ${torrent.downloaded} bytes`);
                     const stream = file.createReadStream({ start, end });
                     pipeline(stream, res, err => {
                         if (err && err.code !== 'ERR_STREAM_PREMATURE_CLOSE') {
                             console.error(`❌ Streaming error: ${err.message}`);
                         } else {
                             console.log('✅ Streaming finished or closed');
                         }
                     });
                 } else {
                     console.log(`⏳ Waiting for more data... (${torrent.downloaded} bytes)`);
                     setTimeout(waitAndStream, 500); // Retry every 500ms
                 }
             };

             waitAndStream();

         } else {
             res.writeHead(200, {
                 'Content-Length': total,
                 'Content-Type': 'video/mp4',
                 'Accept-Ranges': 'bytes'
             });

             // Stream entire file (not using range)
             //pipeline(file.createReadStream(), res, err => {
             //    console.log(err ? `❌ Error: ${err.message}` : '✅ Full stream done');
             //    cleanup();
             //});
         } */
    });
});

// Streaming local file
async function streamFile(filePath, req, res) {
    try {
        const stat = await fsp.stat(filePath);
        const total = stat.size;
        const range = req.headers.range;

        if (range) {
            // Parse range and send partial content
            const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
            const start = parseInt(startStr, 10);
            const end = endStr ? parseInt(endStr, 10) : total - 1;

            res.writeHead(206, {
                'Content-Range': `bytes ${start}-${end}/${total}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': end - start + 1,
                'Content-Type': 'video/mp4'
            });

            const pump = promisify(pipeline);
            await pump(fs.createReadStream(filePath, { start, end }), res);
        } else {
            // No range: stream full file
            res.writeHead(200, {
                'Content-Length': total,
                'Content-Type': 'video/mp4',
                'Accept-Ranges': 'bytes'
            });

            const pump = promisify(pipeline);
            await pump(fs.createReadStream(filePath), res);
        }

        return true;
    } catch (err) {
        console.error('❌ Error in async streamFile:', err.message);
        res.status(500).send('❌ Could not stream file');
        return false;
    }
}

export default router;
