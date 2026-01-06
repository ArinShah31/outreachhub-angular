const http = require('http');
const PORT = 3000;

function sendJson(res, status, obj) {
  const payload = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(payload);
}

function base64(str) {
  return Buffer.from(str).toString('base64');
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  if (req.url === '/auth/login' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => (body += chunk.toString()));
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        const { username, password } = data;
        if (username === 'editor' && password === 'arin2025') {
          const header = base64(JSON.stringify({ alg: 'none', typ: 'JWT' }));
          const payload = base64(JSON.stringify({ username: 'editor', role: 'editor' }));
          const token = `${header}.${payload}.`;
          return sendJson(res, 200, { access_token: token, user: { username: 'editor', role: 'editor' } });
        }
        return sendJson(res, 401, { message: 'Invalid credentials' });
      } catch (err) {
        return sendJson(res, 400, { message: 'Bad request' });
      }
    });
    return;
  }

  if (req.url === '/health' && req.method === 'GET') {
    return sendJson(res, 200, { status: 'ok' });
  }

  sendJson(res, 404, { message: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Mock auth server listening on http://localhost:${PORT}`);
});
