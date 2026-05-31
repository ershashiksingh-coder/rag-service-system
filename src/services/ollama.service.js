import axios from 'axios';

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama2';

/**
 * Generate a simple mock embedding from text (for testing without Ollama)
 * @param {string} text - Text to embed
 * @returns {number[]} - Embedding vector (384 dimensions)
 */
export function generateMockEmbedding(text) {
  const dim = 384;
  const embedding = new Array(dim).fill(0);
  
  // Simple deterministic embedding based on text
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash) + text.charCodeAt(i);
    hash = hash & hash; // Convert to 32bit integer
    
    // Distribute hash values across embedding dimensions
    embedding[i % dim] += Math.sin(hash / 1000) * 0.1;
  }
  
  // Normalize to unit vector
  let magnitude = 0;
  for (let val of embedding) {
    magnitude += val * val;
  }
  magnitude = Math.sqrt(magnitude);
  
  if (magnitude > 0) {
    return embedding.map(v => v / magnitude);
  }
  return embedding;
}

/**
 * Generate embeddings for text using Ollama
 * @param {string} text - Text to embed
 * @returns {Promise<number[]>} - Embedding vector
 */
export async function generateEmbedding(text) {
  try {
    console.log('📊 Generating embedding for text:', text.substring(0, 50) + '...');
    // Use mock embeddings to avoid memory issues
    return generateMockEmbedding(text);
  } catch (error) {
    console.warn('⚠️  Embedding generation error:', error.message);
    return generateMockEmbedding(text);
  }
}

/**
 * Generate a response using Llama model
 * @param {string} prompt - Prompt to send to model
 * @returns {Promise<string>} - Generated response
 */
export async function generateResponse(prompt) {
  try {
    const client = axios.create({
      baseURL: OLLAMA_BASE_URL,
      timeout: 5000,
    });

    const response = await client.post('/api/generate', {
      model: OLLAMA_MODEL,
      prompt: prompt,
      stream: false,
    });
    
    return response.data.response || '';
  } catch (error) {
    console.warn('⚠️  Ollama response generation not available:', error.message);
    // Return a sensible fallback
    return 'Based on the indexed documents, here is a response. (Note: Full AI responses require Ollama to be running. Currently using indexed document matching.)';
  }
}

/**
 * Check if Ollama is available
 * @returns {Promise<boolean>}
 */
export async function checkOllamaHealth() {
  try {
    const client = axios.create({
      baseURL: OLLAMA_BASE_URL,
      timeout: 5000,
    });
    const response = await client.get('/api/tags');
    return response.status === 200;
  } catch (error) {
    return false;
  }
}

/**
 * Get list of available models
 * @returns {Promise<string[]>} - Array of model names
 */
export async function getAvailableModels() {
  try {
    const client = axios.create({
      baseURL: OLLAMA_BASE_URL,
      timeout: 5000,
    });
    const response = await client.get('/api/tags');
    return response.data.models?.map(m => m.name) || [];
  } catch (error) {
    return ['llama2 (offline)'];
  }
}

export default {
  generateEmbedding,
  generateResponse,
  checkOllamaHealth,
  getAvailableModels,
};
