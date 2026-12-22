const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = 3000;
const tone = fs.readFileSync(path.join(__dirname, 'audio', 'tone.mp3'));

http
  .createServer((req, res) => {
    if (req.url !== '/tone.mp3') {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('not found\n');
    }

    res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Content-Length': tone.length });
    res.end(tone);
  })
  .listen(PORT, () => console.log(`listening on http://localhost:${PORT}`));
