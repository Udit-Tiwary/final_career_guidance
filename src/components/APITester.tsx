import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { geminiApi } from '@/services/geminiApi';

const APITester = () => {
  const [testMessage, setTestMessage] = useState('Hello, can you help me with career advice?');
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [rawResponse, setRawResponse] = useState('');

  const testAPI = async () => {
    setLoading(true);
    setError('');
    setResponse('');
    setRawResponse('');

    try {
      console.log('Testing API with message:', testMessage);
      const result = await geminiApi.sendMessage(testMessage);
      
      if (result.error) {
        setError(result.error);
      } else {
        setResponse(result.response);
      }
    } catch (err) {
      console.error('API Test Error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const testDirectAPI = async () => {
    setLoading(true);
    setError('');
    setRawResponse('');

    try {
      const response = await fetch('https://gemini-pro-ai.p.rapidapi.com/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-rapidapi-key': '33c0938dc2msh665bb746b399103p1d173cjsnb00063072255',
          'x-rapidapi-host': 'gemini-pro-ai.p.rapidapi.com',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: testMessage
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000,
          }
        }),
      });

      const data = await response.json();
      setRawResponse(JSON.stringify(data, null, 2));

      if (!response.ok) {
        setError(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>🔧 Gemini API Tester</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Test Message:</label>
            <Input
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              placeholder="Enter a test message..."
            />
          </div>
          
          <div className="flex gap-2">
            <Button 
              onClick={testAPI} 
              disabled={loading}
              variant="default"
            >
              {loading ? 'Testing...' : 'Test via Service'}
            </Button>
            <Button 
              onClick={testDirectAPI} 
              disabled={loading}
              variant="outline"
            >
              {loading ? 'Testing...' : 'Test Direct API'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            <strong>Error:</strong> {error}
          </AlertDescription>
        </Alert>
      )}

      {response && (
        <Card>
          <CardHeader>
            <CardTitle>✅ Processed Response</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap bg-muted p-4 rounded">{response}</div>
          </CardContent>
        </Card>
      )}

      {rawResponse && (
        <Card>
          <CardHeader>
            <CardTitle>📄 Raw API Response</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap bg-muted p-4 rounded text-xs overflow-x-auto">
              {rawResponse}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default APITester;