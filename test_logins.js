const http = require('http');

const candidates = [
  { email: 'admin@smartevent.io', password: 'password123' },
  { email: 'organizer@smartevent.io', password: 'password123' },
  { email: 'judge@smartevent.io', password: 'password123' },
  { email: 'alex.dev@gmail.com', password: 'password123' },
  { email: 'priya.sharma@tech.io', password: 'password123' }
];

async function testCandidate(cand) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(cand);
    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (res.statusCode === 200) {
            resolve(`✅ [${cand.email}] -> ${parsed.user.name} (${parsed.user.role}) - Token OK`);
          } else {
            reject(`❌ [${cand.email}] failed: ${body}`);
          }
        } catch(e) {
          reject(`Error parsing: ${body}`);
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function run() {
  console.log('Testing Candidate Login endpoints...');
  for (const c of candidates) {
    try {
      const result = await testCandidate(c);
      console.log(result);
    } catch(err) {
      console.error(err);
    }
  }
}

run();
