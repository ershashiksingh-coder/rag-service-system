/**
 * Example client script to test the RAG service
 * Run: node example-client.js
 */

const API_URL = 'http://localhost:3000/api/rag';

// Example documents to add
const exampleDocuments = [
  {
    content: `Artificial Intelligence (AI) is the simulation of human intelligence processes by computers, 
    especially computer systems. These processes include learning, reasoning, and self-correction. AI has applications in 
    various fields such as healthcare, finance, education, and entertainment.`,
    metadata: { source: 'AI 101', category: 'technology' }
  },
  {
    content: `Machine Learning is a subset of Artificial Intelligence that enables systems to learn and improve from 
    experience without being explicitly programmed. ML algorithms use statistical techniques to learn from data and make 
    predictions or decisions based on that learning.`,
    metadata: { source: 'ML Basics', category: 'technology' }
  },
  {
    content: `Deep Learning is a specialized subset of Machine Learning based on artificial neural networks. 
    These networks have multiple layers (hence "deep"), allowing them to learn hierarchical representations of data. 
    Deep Learning has revolutionized fields like computer vision and natural language processing.`,
    metadata: { source: 'Deep Learning', category: 'technology' }
  },
  {
    content: `Natural Language Processing (NLP) is a branch of AI that focuses on the interaction between computers 
    and human language. NLP enables computers to understand, interpret, and generate human language in a meaningful way. 
    Common applications include chatbots, translation services, and sentiment analysis.`,
    metadata: { source: 'NLP Guide', category: 'technology' }
  },
];

/**
 * Add documents to the RAG system
 */
async function addDocuments() {
  console.log('\n📚 Adding documents to RAG system...\n');
  
  for (const doc of exampleDocuments) {
    try {
      const response = await fetch(`${API_URL}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doc),
      });
      
      const result = await response.json();
      console.log(`✓ Added document: ${doc.metadata.source}`);
      console.log(`  ID: ${result.id}`);
      console.log(`  Chunks: ${result.chunksAdded}\n`);
    } catch (error) {
      console.error(`✗ Error adding document: ${error.message}`);
    }
  }
}

/**
 * Query the RAG system
 */
async function queryRAG(question) {
  console.log(`\n🔍 Query: ${question}\n`);
  
  try {
    const response = await fetch(`${API_URL}/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: question, topK: 3 }),
    });
    
    const result = await response.json();
    
    console.log(`📝 Answer:\n${result.answer}\n`);
    console.log(`📚 Sources (${result.sources.length}):`);
    result.sources.forEach((source, idx) => {
      console.log(`  ${idx + 1}. Similarity: ${source.similarity}`);
      console.log(`     ${source.content.substring(0, 100)}...\n`);
    });
    console.log(`⏱️  Processing time: ${result.processingTime}ms\n`);
  } catch (error) {
    console.error(`✗ Error querying RAG: ${error.message}`);
  }
}

/**
 * Get all documents
 */
async function getDocuments() {
  console.log('\n📋 Getting all documents...\n');
  
  try {
    const response = await fetch(`${API_URL}/documents`);
    const result = await response.json();
    
    console.log(`Total documents: ${result.count}\n`);
    result.documents.forEach((doc, idx) => {
      console.log(`${idx + 1}. ID: ${doc.id}`);
      console.log(`   Chunks: ${doc.chunks.length}`);
      console.log(`   Metadata: ${JSON.stringify(doc.metadata, null, 2)}\n`);
    });
  } catch (error) {
    console.error(`✗ Error getting documents: ${error.message}`);
  }
}

/**
 * Main execution
 */
async function main() {
  console.log('🤖 RAG Service Example Client');
  console.log('=============================\n');
  
  // Add documents
  await addDocuments();
  
  // Wait a moment for processing
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Get documents
  await getDocuments();
  
  // Query examples
  const queries = [
    'What is Machine Learning?',
    'How does Deep Learning work?',
    'Explain Natural Language Processing',
  ];
  
  for (const query of queries) {
    await queryRAG(query);
    // Wait between queries to avoid overwhelming the system
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log('✅ Example completed!');
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { addDocuments, queryRAG, getDocuments };
