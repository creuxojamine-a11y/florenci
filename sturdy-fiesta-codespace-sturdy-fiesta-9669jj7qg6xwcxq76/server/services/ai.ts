export type AIProvider = 'gemini' | 'openai' | 'anthropic';

export async function callAI(
  provider: AIProvider,
  model: string,
  apiKey: string,
  prompt: string,
  temperature = 0.7
): Promise<string> {
  switch (provider) {
    case 'gemini':
      return callGemini(model, apiKey, prompt, temperature);
    case 'openai':
      return callOpenAI(model, apiKey, prompt, temperature);
    case 'anthropic':
      return callAnthropic(model, apiKey, prompt, temperature);
    default:
      throw new Error(`Provider not supported: ${provider}`);
  }
}

async function callGemini(model: string, apiKey: string, prompt: string, temperature: number): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta2/models/${encodeURIComponent(model)}:generate`;
  const body = {
    prompt: {
      text: prompt,
    },
    temperature,
    maxOutputTokens: 512,
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error: ${response.status} ${response.statusText} ${errorText}`);
  }

  const payload = await response.json();
  const candidates = payload?.candidates;
  if (!Array.isArray(candidates) || candidates.length === 0 || typeof candidates[0]?.output?.text !== 'string') {
    throw new Error('Gemini response shape unexpected');
  }

  return String(candidates[0].output.text).trim();
}

async function callOpenAI(model: string, apiKey: string, prompt: string, temperature: number): Promise<string> {
  const url = 'https://api.openai.com/v1/chat/completions';
  const body = {
    model,
    messages: [{ role: 'user', content: prompt }],
    temperature,
    max_tokens: 512,
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI API error: ${response.status} ${response.statusText} ${errorText}`);
  }

  const payload = await response.json();
  const message = payload?.choices?.[0]?.message?.content;
  if (typeof message !== 'string') {
    throw new Error('OpenAI response shape unexpected');
  }

  return String(message).trim();
}

async function callAnthropic(model: string, apiKey: string, prompt: string, temperature: number): Promise<string> {
  const url = 'https://api.anthropic.com/v1/chat/completions';
  const body = {
    model,
    messages: [{ role: 'user', content: prompt }],
    temperature,
    max_tokens: 512,
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Anthropic API error: ${response.status} ${response.statusText} ${errorText}`);
  }

  const payload = await response.json();
  const message = payload?.choices?.[0]?.message?.content;
  if (typeof message !== 'string') {
    throw new Error('Anthropic response shape unexpected');
  }

  return String(message).trim();
}
