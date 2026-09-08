const keys = [
  'ak_tensor_3gbpsJaTl1e7_dB7c43CDiTS8WBpbfyZRN2chH1Dcu8',
];

async function test() {
  console.log('Retrying task creation...\n');
  for (let attempt = 1; attempt <= 3; attempt++) {
    console.log('Attempt ' + attempt + '...');
    try {
      const r = await fetch('https://openapi.tensor.art/openworks/v1/task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Echo-Access-Key': keys[0] },
        body: JSON.stringify({
          toolName: 'smart_edit_wan27',
          inputs: [
            { type: 'STRING', value: 'test portrait style' },
            { type: 'STRING', value: '1:1' },
            { type: 'STRING', value: '1K' },
            { type: 'ARRAY', value: [{ url: 'https://tensor-sf-sig.7022ae40757f8d53295a57619de9b364.r2.cloudflarestorage.com/workspace/generation/1038905144814608850/014ca41c-95b8-54e7-8914-2c0bec59140a.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=0bef8a003dc93fc4d7030c9da79271ff%2F20260907%2Fauto%2Fs3%2Faws4_request&X-Amz-Date=20260907T061251Z&X-Amz-Expires=3600&X-Amz-SignedHeaders=host&x-id=GetObject&X-Amz-Signature=3ea0d77ae6397a4b36007d71352bfb64d975fd34afd7f61da15a1000dd9e1b87', mimeType: 'image/png' }] }
          ],
          width: 512,
          height: 512,
        }),
        signal: AbortSignal.timeout(60000),
      });
      const j = await r.json();
      if (j.code === '0') {
        console.log('SUCCESS! Task ID:', j.data?.task?.id);
        return;
      }
      console.log('FAIL:', j.message?.substring(0, 100));
    } catch (e) {
      console.log('ERROR:', e.message.substring(0, 100));
    }
    await new Promise(r => setTimeout(r, 3000));
  }
  console.log('\nAll attempts failed. Tensor.art CDN might be having issues.');
}
test();
