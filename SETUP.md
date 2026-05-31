# Setup Guide

## Prerequisites
- Node.js 18+ installed
- Ollama installed locally
- Llama model available

## Step 1: Install Ollama

### macOS / Linux
```bash
curl https://ollama.ai/install.sh | sh
```

### Windows
- Download from https://ollama.ai
- Run the installer

## Step 2: Pull Llama Model

After installing Ollama, pull the Llama model:

```bash
ollama pull llama2
```

**Note:** First pull may take 5-10 minutes depending on internet speed (4GB+ download).

## Step 3: Start Ollama Service

Keep Ollama running in a separate terminal:

```bash
ollama serve
```

You should see:
```
Listening on 127.0.0.1:11434
```

## Step 4: Setup RAG Project

```bash
cd rag-service-system
npm install
```

## Step 5: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` if needed:
- Change `PORT` if 3000 is already in use
- Verify `OLLAMA_BASE_URL` matches your setup
- Adjust `TOP_K_RESULTS` for performance tuning

## Step 6: Start RAG Server

In another terminal:

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

You should see:
```
🚀 RAG Service running on http://localhost:3000
📚 Ollama URL: http://localhost:11434
🤖 Model: llama2
```

## Step 7: Test the Service

### Using Example Client
```bash
node example-client.js
```

### Using curl

**Add a document:**
```bash
curl -X POST http://localhost:3000/api/rag/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Artificial Intelligence is transforming the world.",
    "metadata": {"source": "news"}
  }'
```

**Query the RAG system:**
```bash
curl -X POST http://localhost:3000/api/rag/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is artificial intelligence?",
    "topK": 5
  }'
```

**Get all documents:**
```bash
curl http://localhost:3000/api/rag/documents
```

## Troubleshooting

### Connection Refused Error
- Ensure Ollama is running: `ollama serve`
- Check `OLLAMA_BASE_URL` in `.env`

### Model Not Found
```bash
# Check available models
ollama list

# Pull Llama if not present
ollama pull llama2
```

### Port Already in Use
Change `PORT` in `.env` or kill the process:

**Windows:**
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**macOS/Linux:**
```bash
lsof -ti:3000 | xargs kill -9
```

## Next Steps

1. Read [README.md](../README.md) for full API documentation
2. Check [example-client.js](../example-client.js) for integration examples
3. Explore [src/services/rag.service.js](../src/services/rag.service.js) for customization
4. Add your own documents and test queries
