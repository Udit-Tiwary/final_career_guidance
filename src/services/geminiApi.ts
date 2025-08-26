export interface GeminiMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface GeminiResponse {
  response: string;
  error?: string;
}

class GeminiApiService {
  private readonly apiKey = '33c0938dc2msh665bb746b399103p1d173cjsnb00063072255';
  private readonly apiHost = 'gemini-pro-ai.p.rapidapi.com';
  private readonly baseUrl = `https://${this.apiHost}`;

  async sendMessage(message: string, conversationHistory: GeminiMessage[] = []): Promise<GeminiResponse> {
    try {
      // Prepare the conversation context
      const context = conversationHistory
        .map(msg => `${msg.role}: ${msg.content}`)
        .join('\n');
      
      const prompt = context ? `${context}\nuser: ${message}` : message;
      
      console.log('🚀 Sending request to Gemini API...');
      console.log('📝 Prompt:', prompt.substring(0, 100) + '...');

      // Try the root endpoint first (most common for Gemini Pro AI on RapidAPI)
      const requestBody = {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000,
        }
      };
      
      console.log('📤 Request body:', JSON.stringify(requestBody, null, 2));
      
      const response = await fetch(`${this.baseUrl}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-rapidapi-key': this.apiKey,
          'x-rapidapi-host': this.apiHost,
        },
        body: JSON.stringify(requestBody),
      });

      console.log('📥 Response status:', response.status, response.statusText);
      console.log('📥 Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error response body:', errorText);
        
        // If root endpoint fails, try alternative endpoints
        if (response.status === 404) {
          console.log('🔄 Trying alternative endpoints...');
          return await this.tryAlternativeEndpoints(prompt);
        }
        throw new Error(`API request failed with status ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ API Response:', JSON.stringify(data, null, 2));
      
      // Handle the Gemini API response format
      let responseText = '';
      if (data.candidates && data.candidates.length > 0) {
        const candidate = data.candidates[0];
        if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
          responseText = candidate.content.parts[0].text;
          console.log('✅ Extracted text from candidates:', responseText.substring(0, 100) + '...');
        }
      } else if (data.response) {
        responseText = data.response;
        console.log('✅ Using response field:', responseText.substring(0, 100) + '...');
      } else if (data.text) {
        responseText = data.text;
        console.log('✅ Using text field:', responseText.substring(0, 100) + '...');
      } else if (data.content) {
        responseText = data.content;
        console.log('✅ Using content field:', responseText.substring(0, 100) + '...');
      } else if (typeof data === 'string') {
        responseText = data;
        console.log('✅ Using string response:', responseText.substring(0, 100) + '...');
      } else {
        console.error('❌ Unexpected response format:', data);
        throw new Error('Unexpected response format from API');
      }

      return {
        response: responseText.trim(),
      };
    } catch (error) {
      console.error('❌ Gemini API Error:', error);
      return {
        response: '',
        error: error instanceof Error ? error.message : 'An unknown error occurred',
      };
    }
  }

  private async tryAlternativeEndpoints(prompt: string): Promise<GeminiResponse> {
    const endpoints = ['/chat', '/generate', '/v1/generate', '/api/generate', '/gemini'];
    
    for (const endpoint of endpoints) {
      try {
        console.log(`Trying endpoint: ${endpoint}`);
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-rapidapi-key': this.apiKey,
            'x-rapidapi-host': this.apiHost,
          },
          body: JSON.stringify({
            // Try different request formats
            prompt: prompt,
            message: prompt,
            text: prompt,
            contents: [{
              parts: [{ text: prompt }]
            }],
            model: 'gemini-pro',
            temperature: 0.7,
            max_tokens: 1000,
            maxOutputTokens: 1000,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          console.log(`Success with endpoint ${endpoint}:`, data);
          
          // Handle response based on format
          let responseText = '';
          if (data.candidates && data.candidates.length > 0) {
            const candidate = data.candidates[0];
            if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
              responseText = candidate.content.parts[0].text;
            }
          } else if (data.response) {
            responseText = data.response;
          } else if (data.text) {
            responseText = data.text;
          } else if (data.content) {
            responseText = data.content;
          } else if (typeof data === 'string') {
            responseText = data;
          }
          
          if (responseText) {
            return { response: responseText.trim() };
          }
        }
      } catch (error) {
        console.log(`Endpoint ${endpoint} failed:`, error);
        continue;
      }
    }
    
    throw new Error('All endpoint attempts failed. Please check the API configuration.');
  }

  async getCareerAdvice(userInput: string, userProfile?: any): Promise<GeminiResponse> {
    const careerPrompt = `You are an expert career advisor AI. Please provide helpful, actionable career guidance based on the user's input. 
    
    User Profile: ${userProfile ? JSON.stringify(userProfile) : 'Not provided'}
    
    User Question/Request: ${userInput}
    
    Please provide specific, practical advice including:
    1. Direct answers to their question
    2. Actionable next steps
    3. Relevant skills or qualifications to develop
    4. Industry insights if applicable
    5. Resources or learning opportunities
    
    Keep your response conversational, encouraging, and professional.`;

    return this.sendMessage(careerPrompt);
  }

  async generateCareerRoadmap(currentRole: string, targetRole: string, timeframe: string): Promise<GeminiResponse> {
    const roadmapPrompt = `Create a detailed career roadmap for someone transitioning from "${currentRole}" to "${targetRole}" within a "${timeframe}" timeframe. 

    Please structure your response with:
    1. **Assessment of Current Position**
    2. **Key Skills Gap Analysis**
    3. **Learning Path** (courses, certifications, resources)
    4. **Timeline with Milestones**
    5. **Networking and Experience Building**
    6. **Application and Interview Preparation**
    
    Make it specific, actionable, and realistic for the given timeframe.`;

    return this.sendMessage(roadmapPrompt);
  }

  async getInterviewPrep(jobTitle: string, company?: string): Promise<GeminiResponse> {
    const interviewPrompt = `Help me prepare for a ${jobTitle} interview${company ? ` at ${company}` : ''}. 

    Please provide:
    1. **Common Interview Questions** for this role (5-7 questions)
    2. **Technical Questions** (if applicable)
    3. **Behavioral Questions** with STAR method examples
    4. **Questions to Ask the Interviewer**
    5. **Key Skills to Highlight**
    6. **Company Research Tips** ${company ? `specifically for ${company}` : ''}
    
    Format your response to be practical and immediately useful for interview preparation.`;

    return this.sendMessage(interviewPrompt);
  }
}

export const geminiApi = new GeminiApiService();