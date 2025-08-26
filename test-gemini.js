import { geminiApi } from '../src/services/geminiApi.js';

console.log('Testing Gemini API integration...');

async function testGeminiApi() {
  try {
    // Test basic message sending
    console.log('\n1. Testing basic message sending...');
    const response = await geminiApi.sendMessage('Hello, can you help me with my career?');
    
    if (response.error) {
      console.error('❌ Error:', response.error);
    } else {
      console.log('✅ Success! Response:', response.response.substring(0, 100) + '...');
    }

    // Test career advice
    console.log('\n2. Testing career advice...');
    const careerResponse = await geminiApi.getCareerAdvice('I want to transition from marketing to software development');
    
    if (careerResponse.error) {
      console.error('❌ Error:', careerResponse.error);
    } else {
      console.log('✅ Success! Career advice received:', careerResponse.response.substring(0, 100) + '...');
    }

    // Test interview prep
    console.log('\n3. Testing interview preparation...');
    const interviewResponse = await geminiApi.getInterviewPrep('Software Engineer', 'Google');
    
    if (interviewResponse.error) {
      console.error('❌ Error:', interviewResponse.error);
    } else {
      console.log('✅ Success! Interview prep received:', interviewResponse.response.substring(0, 100) + '...');
    }

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
}

testGeminiApi();