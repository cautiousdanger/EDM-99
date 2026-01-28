// Test script to check what URL the backend is actually generating
import axios from 'axios';

const BACKEND_URL = 'http://192.168.0.107:5000/api';

async function testLinkGeneration() {
  try {
    console.log('Testing link generation...\n');
    console.log('Backend URL:', BACKEND_URL);
    console.log('Making request to:', `${BACKEND_URL}/generate-link`);
    console.log('');

    const response = await axios.post(`${BACKEND_URL}/generate-link`, {
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileName: 'test.pdf'
    });

    console.log('✅ Response received:');
    console.log('');
    console.log('Generated Link:', response.data.downloadLink);
    console.log('File ID:', response.data.fileId);
    console.log('');
    
    // Check what port is being used
    const url = new URL(response.data.downloadLink);
    console.log('Link Port:', url.port);
    console.log('Link Host:', url.host);
    console.log('');
    
    if (url.port === '5173') {
      console.log('❌ PROBLEM: Backend is still using port 5173!');
      console.log('   → Backend server needs to be restarted');
    } else if (url.port === '3000') {
      console.log('✅ GOOD: Backend is using port 3000');
    } else {
      console.log('⚠️  Unexpected port:', url.port);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

testLinkGeneration();

