import fs from 'fs';

async function test() {
  const formData = new FormData();
  const blob = new Blob(['dummy content'], { type: 'text/plain' });
  formData.append('document', blob, 'test.txt');

  try {
    const res = await fetch('http://localhost:3000/api/analyze', {
      method: 'POST',
      body: formData
    });
    const text = await res.text();
    console.log('Status:', res.status);
    console.log('Response:', text);
  } catch (e) {
    console.error('Error:', e);
  }
}
test();
