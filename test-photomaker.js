const https = require('https');
const dns = require('dns/promises');

const SPACE_HOST = 'tencentarc-photomaker.hf.space';
const dnsR = new dns.Resolver();
dnsR.setServers(['8.8.8.8']);

function resolveHost(h) { return dnsR.resolve4(h).then(a => a[0]); }

function httpsReq(ip, host, method, path, headers, body, timeout = 120000) {
  return new Promise((resolve, reject) => {
    const req = https.request({ hostname: ip, port: 443, path, method, headers: { ...headers, Host: host }, timeout }, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString() }));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

function httpsSSE(ip, host, path, timeout) {
  return new Promise((resolve, reject) => {
    const req = https.request({ hostname: ip, port: 443, path, method: 'GET', headers: { Host: host }, timeout }, res => {
      let buf = '';
      res.on('data', c => {
        buf += c.toString();
        const lines = buf.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const evt = JSON.parse(line.slice(6));
            if (evt.msg === 'process_completed') { resolve(evt); req.destroy(); return; }
          } catch {}
        }
      });
      res.on('end', () => reject(new Error('SSE ended without result')));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('SSE timeout')); });
    req.end();
  });
}

async function test() {
  const ip = await resolveHost(SPACE_HOST);
  console.log('1. DNS OK:', ip);

  // Download test face
  console.log('2. Downloading face...');
  const imgResp = await fetch('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=512&h=512&fit=crop');
  const imgBuf = Buffer.from(await imgResp.arrayBuffer());
  console.log('   Image:', imgBuf.length, 'bytes');

  // Upload
  console.log('3. Uploading...');
  const boundary = '----B' + Date.now();
  const header = '--' + boundary + '\r\nContent-Disposition: form-data; name="files"; filename="face.jpg"\r\nContent-Type: image/jpeg\r\n\r\n';
  const footer = '\r\n--' + boundary + '--\r\n';
  const body = Buffer.concat([Buffer.from(header), imgBuf, Buffer.from(footer)]);
  const upRes = await httpsReq(ip, SPACE_HOST, 'POST', '/upload', {
    'Content-Type': 'multipart/form-data; boundary=' + boundary,
    'Content-Length': body.length,
  }, body);
  const paths = JSON.parse(upRes.body);
  console.log('   Uploaded:', paths);

  // Call /call/generate_image endpoint (Gradio 4.x+)
  console.log('4. Calling generate_image...');
  const payload = JSON.stringify({
    data: [paths, 'a photo of a person in 3d pixar animation style', 'nsfw, lowres, bad anatomy', 'Disney Charactor', 50, 20, 1, 5, 12345],
  });
  const joinRes = await httpsReq(ip, SPACE_HOST, 'POST', '/call/generate_image', {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
  }, payload);
  const joinData = JSON.parse(joinRes.body);
  console.log('   Event ID:', joinData.event_id);

  // SSE poll
  console.log('5. Waiting for result...');
  const result = await httpsSSE(ip, SPACE_HOST, '/call/generate_image/' + joinData.event_id, 120000);
  
  const outputData = result.output?.data;
  let imageData = null;
  if (outputData && outputData[0]) {
    const gallery = Array.isArray(outputData[0]) ? outputData[0] : outputData;
    if (gallery[0]?.image) imageData = gallery[0].image;
    else if (gallery[0]?.url) imageData = gallery[0];
  }
  
  if (imageData && imageData.url) {
    console.log('6. SUCCESS! Image URL:', imageData.url);
  } else {
    console.log('6. Output:', JSON.stringify(result.output || result).slice(0, 500));
  }
}

test().catch(e => console.error('FATAL:', e.message));
