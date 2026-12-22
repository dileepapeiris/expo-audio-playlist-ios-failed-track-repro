const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = 3000;
const tone = fs.readFileSync(path.join(__dirname, 'audio', 'tone.mp3'));

http
  .createServer((req, res) => {
    res.on('finish', () => {
      console.log(`${new Date().toISOString()} ${req.method} ${req.url} -> ${res.statusCode}`);
    });

    if (req.url !== '/tone.mp3') {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('not found\n');
    }

    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
    const start = range && range[1] ? Number(range[1]) : 0;
    const end = range && range[2] ? Math.min(Number(range[2]), tone.length - 1) : tone.length - 1;
    const headers = {
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
    };
    if (range) {
      headers['Content-Range'] = `bytes ${start}-${end}/${tone.length}`;
    }
    res.writeHead(range ? 206 : 200, headers);
    res.end(req.method === 'HEAD' ? undefined : tone.subarray(start, end + 1));
  })
  .listen(PORT, () => console.log(`listening on http://localhost:${PORT}`));
