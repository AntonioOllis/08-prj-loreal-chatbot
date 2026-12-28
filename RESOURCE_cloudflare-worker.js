// Copy this code into your Cloudflare Worker script

export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json'
    };

    // Handle CORS preflight requests
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Use POST to send a chat message.' }), {
        status: 405,
        headers: corsHeaders
      });
    }

    const apiKey = env.Gemini_Key; // Store this secret in the Cloudflare Workers dashboard.
    const apiUrl = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
    let userInput;

    try {
      userInput = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Request body must be valid JSON.' }), {
        status: 400,
        headers: corsHeaders
      });
    }

    if (!userInput || !Array.isArray(userInput.messages)) {
      return new Response(JSON.stringify({ error: 'Request body must include a messages array.' }), {
        status: 400,
        headers: corsHeaders
      });
    }

    const requestBody = {
      model: 'gemini-3.5-flash-lite',
      messages: userInput.messages,
      max_tokens: 300,
    };

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();

    return new Response(JSON.stringify(data), {
      status: response.status,
      headers: corsHeaders
    });
  }
};
