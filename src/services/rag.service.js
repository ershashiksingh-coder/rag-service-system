import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { generateEmbedding, generateResponse } from './ollama.service.js';
import { cosineSimilarity, chunkText } from '../utils/embedding.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../../data');
const EMBEDDINGS_FILE = path.join(DATA_DIR, 'embeddings.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

/**
 * Load embeddings from file
 * @returns {Object} - Embeddings data
 */
function loadEmbeddings() {
  try {
    if (fs.existsSync(EMBEDDINGS_FILE)) {
      const data = fs.readFileSync(EMBEDDINGS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading embeddings:', error.message);
  }
  return { documents: [] };
}

/**
 * Save embeddings to file
 * @param {Object} data - Embeddings data
 */
function saveEmbeddings(data) {
  try {
    fs.writeFileSync(EMBEDDINGS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving embeddings:', error.message);
    throw new Error('Failed to save embeddings');
  }
}

/**
 * Add a document to the knowledge base
 * @param {string} content - Document content
 * @param {Object} metadata - Document metadata
 * @returns {Promise<Object>} - Added document info
 */
export async function addDocument(content, metadata = {}) {
  try {
    const docId = uuidv4();
    
    // Chunk the document if it's too long
    const chunks = chunkText(content, 500, 50);
    const embeddingData = loadEmbeddings();
    
    // Generate embeddings for all chunks
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const embedding = await generateEmbedding(chunk);
      
      embeddingData.documents.push({
        id: `${docId}-chunk-${i}`,
        docId: docId,
        content: chunk,
        embedding: embedding,
        metadata: {
          ...metadata,
          chunkIndex: i,
          totalChunks: chunks.length,
          addedAt: new Date().toISOString(),
        },
      });
    }
    
    saveEmbeddings(embeddingData);
    
    return {
      id: docId,
      chunksAdded: chunks.length,
      message: 'Document added successfully',
    };
  } catch (error) {
    console.error('Error adding document:', error.message);
    throw new Error(`Failed to add document: ${error.message}`);
  }
}

/**
 * Search for similar documents
 * @param {string} query - Search query
 * @param {number} topK - Number of results to return
 * @returns {Promise<Array>} - Similar documents
 */
export async function searchDocuments(query, topK = 5) {
  try {
    const embeddingData = loadEmbeddings();
    
    if (embeddingData.documents.length === 0) {
      return [];
    }
    
    // Generate query embedding
    const queryEmbedding = await generateEmbedding(query);
    
    // Calculate similarity for all documents
    const results = embeddingData.documents.map((doc) => ({
      id: doc.id,
      docId: doc.docId,
      content: doc.content,
      metadata: doc.metadata,
      similarity: cosineSimilarity(queryEmbedding, doc.embedding),
    }));
    
    // Sort by similarity and return top K
    return results
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK)
      .filter(doc => doc.similarity > (parseFloat(process.env.SIMILARITY_THRESHOLD) || 0.3));
  } catch (error) {
    console.error('Error searching documents:', error.message);
    throw new Error(`Failed to search documents: ${error.message}`);
  }
}

/**
 * Generate RAG response
 * @param {string} query - User query
 * @param {number} topK - Number of context documents
 * @returns {Promise<Object>} - Answer with sources
 */
export async function generateRAGResponse(query, topK = 5) {
  try {
    const startTime = Date.now();
    
    // Search for relevant documents
    const sources = await searchDocuments(query, topK);
    
    if (sources.length === 0) {
      return {
        query,
        answer: 'Sorry, I could not find relevant information in the knowledge base to answer your question.',
        sources: [],
        processingTime: Date.now() - startTime,
      };
    }
    
    // Build context from sources
    const context = sources
      .map((doc, idx) => `[Source ${idx + 1}] ${doc.content}`)
      .join('\n\n');
    
    // Create prompt for LLM
    const prompt = `You are a helpful AI assistant. Answer the following question based on the provided context.

Context:
${context}

Question: ${query}

Answer:`;
    
    // Generate response
    const answer = await generateResponse(prompt);
    
    return {
      query,
      answer: answer.trim(),
      sources: sources.map(doc => ({
        id: doc.id,
        content: doc.content.substring(0, 200) + '...',
        similarity: parseFloat(doc.similarity.toFixed(3)),
        metadata: doc.metadata,
      })),
      processingTime: Date.now() - startTime,
    };
  } catch (error) {
    console.error('Error generating RAG response:', error.message);
    throw new Error(`Failed to generate response: ${error.message}`);
  }
}

/**
 * Get all documents
 * @returns {Array} - All documents
 */
export function getAllDocuments() {
  try {
    const embeddingData = loadEmbeddings();
    
    // Group documents by docId
    const docMap = new Map();
    
    embeddingData.documents.forEach((doc) => {
      if (!docMap.has(doc.docId)) {
        docMap.set(doc.docId, {
          id: doc.docId,
          chunks: [],
          metadata: doc.metadata,
        });
      }
      docMap.get(doc.docId).chunks.push({
        id: doc.id,
        content: doc.content,
        similarity: doc.metadata.chunkIndex,
      });
    });
    
    return Array.from(docMap.values());
  } catch (error) {
    console.error('Error getting documents:', error.message);
    return [];
  }
}

/**
 * Delete a document
 * @param {string} docId - Document ID
 * @returns {boolean} - Success status
 */
export function deleteDocument(docId) {
  try {
    const embeddingData = loadEmbeddings();
    
    const initialLength = embeddingData.documents.length;
    embeddingData.documents = embeddingData.documents.filter(
      (doc) => doc.docId !== docId
    );
    
    if (embeddingData.documents.length < initialLength) {
      saveEmbeddings(embeddingData);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error deleting document:', error.message);
    throw new Error('Failed to delete document');
  }
}

/**
 * Clear all documents
 */
export function clearAllDocuments() {
  try {
    saveEmbeddings({ documents: [] });
    return true;
  } catch (error) {
    console.error('Error clearing documents:', error.message);
    throw new Error('Failed to clear documents');
  }
}

export default {
  addDocument,
  searchDocuments,
  generateRAGResponse,
  getAllDocuments,
  deleteDocument,
  clearAllDocuments,
};
