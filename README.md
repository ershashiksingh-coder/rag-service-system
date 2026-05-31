# RAG Service System

A Retrieval-Augmented Generation (RAG) service built with Node.js, Express, and Llama.

## Overview

This project implements a RAG system that combines document retrieval with large language models (LLMs) to provide accurate, context-aware responses. It uses:

- **Express.js** - REST API framework
- **Ollama** - Local LLM inference engine with Llama
- **Semantic Search** - Vector-based document retrieval
- **Node.js ES Modules** - Modern JavaScript syntax

## Prerequisites

- Node.js (v18+)
- Ollama installed locally ([Download Ollama](https://ollama.ai))
- Llama model running in Ollama

## Installation

1. **Clone or setup the project:**
   ```bash
   cd rag-service-system
   npm install
   ```

2. **Copy environment variables:**
   ```bash
   cp .env.example .env
   ```

3. **Install and run Ollama:**
   - Download from [ollama.ai](https://ollama.ai)
   - Run: `ollama pull llama2`
   - Keep Ollama running: `ollama serve`

## Quick Start

1. **Start the server:**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

2. **Server runs at:** `http://localhost:3000`

## API Endpoints

### 1. Add Document
**POST** `/api/rag/documents`

Add a document to the knowledge base.

```bash
curl -X POST http://localhost:3000/api/rag/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Your document content here",
    "metadata": {"source": "example", "category": "tech"}
  }'
```

**Response:**
```json
{
  "id": "doc-uuid",
  "message": "Document added successfully"
}
```

### 2. Query RAG System
**POST** `/api/rag/query`

Query the RAG system with a question.

```bash
curl -X POST http://localhost:3000/api/rag/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is artificial intelligence?",
    "topK": 5
  }'
```

**Response:**
```json
{
  "query": "What is artificial intelligence?",
  "answer": "AI is...",
  "sources": [
    {
      "id": "doc-id",
      "content": "...",
      "similarity": 0.95,
      "metadata": {}
    }
  ],
  "processingTime": 1234
}
```

### 3. Get Documents
**GET** `/api/rag/documents`

Get all stored documents.

```bash
curl http://localhost:3000/api/rag/documents
```

### 4. Delete Document
**DELETE** `/api/rag/documents/:id`

Delete a document by ID.

```bash
curl -X DELETE http://localhost:3000/api/rag/documents/doc-uuid
```

### 5. Health Check
**GET** `/api/health`

Check if service is running.

```bash
curl http://localhost:3000/api/health
```

## Project Structure

```
rag-service-system/
├── src/
│   ├── server.js              # Express app entry point
│   ├── routes/
│   │   └── rag.routes.js      # RAG API routes
│   ├── controllers/
│   │   └── rag.controller.js  # Route handlers
│   ├── services/
│   │   ├── ollama.service.js  # Ollama integration
│   │   └── rag.service.js     # RAG logic
│   └── utils/
│       └── embedding.js       # Embedding utilities
├── data/
│   └── embeddings.json        # Stored embeddings & documents
├── package.json
├── .env.example
└── README.md
```

## Configuration

Edit `.env` file to customize:

```env
PORT=3000                          # Server port
OLLAMA_BASE_URL=http://localhost:11434  # Ollama endpoint
OLLAMA_MODEL=llama2               # Model name
SIMILARITY_THRESHOLD=0.5          # Minimum similarity score
TOP_K_RESULTS=5                   # Default top results to return
```

## How RAG Works

1. **Document Ingestion**: Documents are added to the system
2. **Embedding Generation**: Each document is converted to embeddings using Llama
3. **Storage**: Embeddings and documents are stored locally
4. **Query Processing**: User query is embedded the same way
5. **Semantic Search**: Find similar documents using cosine similarity
6. **Context Generation**: Retrieved documents become context for LLM
7. **Response Generation**: Llama generates answer using context

## Example Usage

```javascript
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000/api/rag';

// Add documents
async function addDocument(content) {
  const response = await fetch(`${BASE_URL}/documents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, metadata: {} })
  });
  return response.json();
}

// Query the system
async function queryRAG(query) {
  const response = await fetch(`${BASE_URL}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, topK: 5 })
  });
  return response.json();
}

// Usage
await addDocument('Machine learning is a subset of AI...');
const result = await queryRAG('What is machine learning?');
console.log(result.answer);
```

## Troubleshooting

### Ollama Connection Error
- Ensure Ollama is running: `ollama serve`
- Check OLLAMA_BASE_URL in .env matches your setup
- Default: `http://localhost:11434`

### Model Not Found
- Pull the model: `ollama pull llama2`
- List available models: `ollama list`
- Update OLLAMA_MODEL in .env

### Slow Responses
- Reduce document count for faster search
- Adjust TOP_K_RESULTS in .env
- Ensure sufficient RAM (recommended 8GB+)

### Port Already in Use
- Change PORT in .env to another port
- Or kill process: `lsof -ti:3000 | xargs kill -9`

## Features

- ✅ Document management (add, retrieve, delete)
- ✅ Semantic search with cosine similarity
- ✅ LLM-powered answer generation
- ✅ Metadata support for documents
- ✅ Processing time tracking
- ✅ Local data persistence
- ✅ CORS support
- ✅ Error handling

## Performance Tips

- Use smaller batches of documents for faster retrieval
- Cache embeddings after first generation
- Adjust SIMILARITY_THRESHOLD based on accuracy needs
- Use TOP_K_RESULTS = 3-5 for balanced performance

## License

MIT

## Contributing

Feel free to open issues or submit PRs!
