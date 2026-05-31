import * as ragService from '../services/rag.service.js';

/**
 * Add document endpoint handler
 */
export async function addDocument(req, res) {
  try {
    const { content, metadata } = req.body;
    
    if (!content) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Content field is required',
      });
    }
    
    const result = await ragService.addDocument(content, metadata || {});
    res.json(result);
  } catch (error) {
    console.error('Add document error:', error.message);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
}

/**
 * Query RAG endpoint handler
 */
export async function queryRAG(req, res) {
  try {
    const { query, topK } = req.body;
    
    if (!query) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Query field is required',
      });
    }
    
    const result = await ragService.generateRAGResponse(
      query,
      topK || parseInt(process.env.TOP_K_RESULTS) || 5
    );
    res.json(result);
  } catch (error) {
    console.error('Query RAG error:', error.message);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
}

/**
 * Get all documents endpoint handler
 */
export function getDocuments(req, res) {
  try {
    const documents = ragService.getAllDocuments();
    res.json({
      count: documents.length,
      documents,
    });
  } catch (error) {
    console.error('Get documents error:', error.message);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
}

/**
 * Delete document endpoint handler
 */
export function deleteDocument(req, res) {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Document ID is required',
      });
    }
    
    const success = ragService.deleteDocument(id);
    
    if (success) {
      res.json({
        message: 'Document deleted successfully',
        id,
      });
    } else {
      res.status(404).json({
        error: 'Not Found',
        message: `Document with ID ${id} not found`,
      });
    }
  } catch (error) {
    console.error('Delete document error:', error.message);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
}

/**
 * Clear all documents endpoint handler
 */
export function clearDocuments(req, res) {
  try {
    ragService.clearAllDocuments();
    res.json({
      message: 'All documents cleared successfully',
    });
  } catch (error) {
    console.error('Clear documents error:', error.message);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
}

export default {
  addDocument,
  queryRAG,
  getDocuments,
  deleteDocument,
  clearDocuments,
};
