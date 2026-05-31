import express from 'express';
import * as ragController from '../controllers/rag.controller.js';

const router = express.Router();

/**
 * @swagger
 * /documents:
 *   post:
 *     summary: Add a new document to the knowledge base
 *     tags: [Documents]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 description: Document content to be added
 *                 example: "Machine learning is a subset of AI that enables systems to learn from experience."
 *               metadata:
 *                 type: object
 *                 description: Optional metadata for the document
 *                 properties:
 *                   source:
 *                     type: string
 *                     example: "ML Basics"
 *                   category:
 *                     type: string
 *                     example: "technology"
 *     responses:
 *       200:
 *         description: Document added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   description: Unique document ID
 *                 chunksAdded:
 *                   type: integer
 *                   description: Number of chunks created
 *                 message:
 *                   type: string
 *       400:
 *         description: Missing required content field
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/documents', ragController.addDocument);

/**
 * @swagger
 * /documents:
 *   get:
 *     summary: Get all documents from the knowledge base
 *     tags: [Documents]
 *     responses:
 *       200:
 *         description: List of all documents
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 count:
 *                   type: integer
 *                   description: Total number of documents
 *                 documents:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Document'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/documents', ragController.getDocuments);

/**
 * @swagger
 * /documents/{id}:
 *   delete:
 *     summary: Delete a specific document
 *     tags: [Documents]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID to delete
 *     responses:
 *       200:
 *         description: Document deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 id:
 *                   type: string
 *       400:
 *         description: Missing document ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Document not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/documents/:id', ragController.deleteDocument);

/**
 * @swagger
 * /documents:
 *   delete:
 *     summary: Clear all documents from the knowledge base
 *     tags: [Documents]
 *     responses:
 *       200:
 *         description: All documents cleared successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/documents', ragController.clearDocuments);

router.post('/query', ragController.queryRAG);

export default router;
