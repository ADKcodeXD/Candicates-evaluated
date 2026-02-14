import { ChatOpenAI } from '@langchain/openai'

export const getLLM = (temperature = 0) => {
  const apiKey = process.env.OPENROUTER_API_KEY

  if (!apiKey) {
    throw new Error('Missing OPENROUTER_API_KEY environment variable')
  }

  return new ChatOpenAI({
    modelName: 'google/gemini-3-flash-preview', // Gemini Flash Preview 3 via OpenRouter
    openAIApiKey: apiKey,
    configuration: {
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': 'https://github.com/google-deepmind/antigravity',
        'X-Title': 'Candidate Scoring Guide',
      },
    },
    temperature,
  })
}
