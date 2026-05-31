import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'RAG Service API',
      version: '1.0.0',
      description: 'Retrieval-Augmented Generation Service with Llama',
      contact: {
        name: 'RAG Service',
        url: 'https://github.com/yourusername/rag-service',
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}/api/rag`,
        description: 'Development server',
      },
    ],
    components: {
      schemas: {
        Document: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Unique document identifier',
            },
            content: {
              type: 'string',
              description: 'Document content',
            },
            metadata: {
              type: 'object',
              description: 'Document metadata',
              properties: {
                source: {
                  type: 'string',
                },
                category: {
                  type: 'string',
                },
              },
            },
            chunks: {
              type: 'array',
              description: 'Document chunks with embeddings',
            },
          },
        },
        Query: {
          type: 'object',
          required: ['query'],
          properties: {
            query: {
              type: 'string',
              description: 'Search query',
              example: 'What is machine learning?',
            },
            topK: {
              type: 'integer',
              description: 'Number of results to return',
              default: 5,
              example: 5,
            },
          },
        },
        RAGResponse: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'The query that was asked',
            },
            answer: {
              type: 'string',
              description: 'AI-generated answer',
            },
            sources: {
              type: 'array',
              description: 'Source documents used',
              items: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                  },
                  content: {
                    type: 'string',
                  },
                  similarity: {
                    type: 'number',
                  },
                  metadata: {
                    type: 'object',
                  },
                },
              },
            },
            processingTime: {
              type: 'integer',
              description: 'Processing time in milliseconds',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error type',
            },
            message: {
              type: 'string',
              description: 'Error message',
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/rag.routes.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
