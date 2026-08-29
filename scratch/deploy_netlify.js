const fs = require('fs');
const path = require('path');
const https = require('https');

const zipPath = path.resolve(__dirname, '../frontend-dist.zip');
console.log(`Reading ZIP from: ${zipPath}`);

if (!fs.existsSync(zipPath)) {
  console.error('frontend-dist.zip does not exist!');
  process.exit(1);
}

const fileBuffer = fs.readFileSync(zipPath);
console.log(`ZIP size: ${fileBuffer.length} bytes`);

const options = {
  hostname: 'api.netlify.com',
  port: 443,
  path: '/api/v1/sites',
  method: 'POST',
  headers: {
    'Content-Type': 'application/zip',
    'Content-Length': fileBuffer.length,
  },
};

const req = https.request(options, (res) => {
  let body = '';
  console.log(`Status Code: ${res.statusCode}`);

  res.on('data', (chunk) => {
    body += chunk;
  });

  res.on('end', () => {
    try {
      const data = JSON.parse(body);
      console.log('--- Netlify Deployment Response ---');
      console.log('Site ID:', data.id);
      console.log('Site Name:', data.name);
      console.log('Live Website URL:', data.url || data.ssl_url || `https://${data.name}.netlify.app`);
      console.log('Admin Dashboard URL:', data.admin_url);
      console.log('Claim URL:', `https://app.netlify.com/sites/${data.name || data.id}/claim`);
      console.log('Deploy State:', data.state);
      console.log('-----------------------------------');
    } catch (e) {
      console.log('Response body:', body);
    }
  });
});

req.on('error', (e) => {
  console.error('Deployment error:', e);
});

req.write(fileBuffer);
req.end();
