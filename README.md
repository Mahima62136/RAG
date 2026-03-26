# RAG Pipeline - Modular File Upload & Chunking

## 🚀 Overview
A robust, modular RAG (Retrieval-Augmented Generation) pipeline that extracts text from various file formats, chunks the content using advanced strategies, and stores results in a MySQL database.

---

## ✨ Features

### 1. **Modular Architecture**
- **Controllers**: Orchestrates the flow (Extraction → User Choice → Chunking → Storage).
- **Routes**: Clean API endpoints.
- **Services**: Dedicated logic for different tasks:
  - `extractors/`: Specialized extractors for PDF, DOCX, and TXT.
  - `chunkService.js`: Rule-based Recursive Character Splitting.
  - `semanticChunkService.js`: Embedding-based Semantic Splitting using Hugging Face.
  - `documentService.js`: MySQL database orchestration.
  - `schemaSync.js`: Automatic database and table creation.

### 2. **Hybrid Chunking Strategies**
- **Recursive Character Splitting**: Splits text into fixed sizes (e.g., 500 chars) with overlap, prioritizing structural delimiters like paragraphs and sentences.
- **Semantic Splitting (Hugging Face)**:
  - Uses the **`sentence-transformers/all-MiniLM-L6-v2`** model via the Hugging Face Inference API.
  - Splits text by comparing cosine similarity between sentence embeddings.
  - Creates coherent chunks by breaking only when semantic similarity drops below a threshold (default: 0.8).

### 3. **Interactive Workflow**
After text extraction, the server prompts the developer in the **terminal** to choose the chunking method dynamically before storage.

---

## 🛠️ Tech Stack
- **Backend**: Node.js, Express.js
- **ML/Embeddings**: Hugging Face Inference API, LangChain
- **Storage**: MySQL
- **File Parsing**: `pdf-parse`, `mammoth` (for DOCX)

---

## ⚙️ Configuration

Create a `.env` file in the root directory:

```env
# Database Configuration
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=rag
DB_PORT=3306

# API Keys
HF_API_KEY=your_hugging_face_access_token_here
```

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Server
```bash
npm run dev
```
*Note: The server will automatically create the database and required tables on first run.*

### 3. Upload and Process
- Send a `POST` request to `http://localhost:5000/api/upload` with a file field named `file`.
- Check your **terminal** to choose the chunking strategy when prompted.

---

## 📂 Project Structure
```
RAG/
├── config/              # Database connection
├── controllers/         # Upload & processing logic
├── routes/              # API endpoint definitions
├── services/            
│   ├── extractors/      # PDF, DOCX, TXT parsers
│   ├── chunkService.js  # Recursive chunking
│   ├── semanticChunkService.js # HF Semantic chunking
│   ├── documentService.js # MySQL storage logic
│   └── schemaSync.js     # DB Auto-initialization
├── uploads/             # Temporary file storage
├── .env                 # Environment variables
├── server.js            # Entry point (Port 5000)
└── package.json         # Dependencies
```

---

## 📡 API Endpoints

### POST `/api/upload`
Uploads a file and triggers the chunking/storage pipeline.
- **Form Data**: `file` (PDF, DOCX, TXT)
- **Response**: Details of the processed document, total chunks, and strategy used.

### GET `/api/files`
Lists metadata of all processed documents.

---

## 🛡️ Requirements
- Node.js v20+
- MySQL Server
- Hugging Face Access Token (for free inference)

---
**Version:** 2.0.0 (Modular RAG Pipeline)
**Last Updated:** March 26, 2026
