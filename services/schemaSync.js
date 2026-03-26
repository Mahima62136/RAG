const mysql = require("mysql2/promise")
const pool = require("../config/db")
require("dotenv").config()

/**
 * Synchronizes database schema by creating the database if missing, then tables and columns.
 */
async function syncSchema() {
  try {
    const dbName = process.env.DB_NAME || "rag_db"
    console.log(`[Schema Sync] Hello! Let's make sure our database "${dbName}" and tables are ready...`)

    // Step 1: Create a temporary connection WITHOUT database name to ensure the DB itself exists.
    const tempConn = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
    })

    await tempConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``)
    await tempConn.end()
    console.log(`[Schema Sync] Database "${dbName}" is confirmed/created.`)

    // Step 2: Use the main pool to create tables.
    // Create documents table if it doesn't exist.
    const createDocumentsTableQuery = `
      CREATE TABLE IF NOT EXISTS documents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        file_name VARCHAR(255) NOT NULL,
        file_path VARCHAR(255) NOT NULL,
        extracted_text LONGTEXT,
        text_length INT,
        upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `
    await pool.query(createDocumentsTableQuery)

    // Create chunks table if it doesn't exist.
    const createChunksTableQuery = `
      CREATE TABLE IF NOT EXISTS chunks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        document_id INT NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        chunk_content TEXT,
        chunk_index INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_document_id (document_id),
        FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `
    await pool.query(createChunksTableQuery)
    console.log("[Schema Sync] Great, both 'documents' and 'chunks' tables are ready.")

    // Verify and add missing columns to documents table.
    const docColumns = [
      { name: "file_name", type: "VARCHAR(255) NOT NULL" },
      { name: "file_path", type: "VARCHAR(255) NOT NULL" },
      { name: "extracted_text", type: "LONGTEXT" },
      { name: "text_length", type: "INT" },
      { name: "upload_date", type: "TIMESTAMP DEFAULT CURRENT_TIMESTAMP" },
    ]
    await syncTableColumns("documents", docColumns)

    // Verify and add missing columns to chunks table.
    const chunkColumns = [
      { name: "document_id", type: "INT NOT NULL" },
      { name: "file_name", type: "VARCHAR(255) NOT NULL" },
      { name: "chunk_content", type: "TEXT" },
      { name: "chunk_index", type: "INT NOT NULL" },
      { name: "created_at", type: "TIMESTAMP DEFAULT CURRENT_TIMESTAMP" },
    ]
    await syncTableColumns("chunks", chunkColumns)

    console.log("[Schema Sync] Database setup and verification is complete! We're good to go.")
  } catch (error) {
    console.error(`[Schema Sync] Oops, I hit a snag while checking the database: ${error.message}`)
  }
}

/**
 * Adds missing columns to a table.
 */
async function syncTableColumns(tableName, expectedColumns) {
  try {
    const [rows] = await pool.query(`SHOW COLUMNS FROM ${tableName}`)
    const existingColumns = rows.map(row => row.Field)

    for (const column of expectedColumns) {
      if (!existingColumns.includes(column.name)) {
        console.log(`[Schema Sync] Looks like '${tableName}' was missing '${column.name}'. Adding it now!`)
        const alterQuery = `ALTER TABLE ${tableName} ADD COLUMN ${column.name} ${column.type}`
        await pool.query(alterQuery)
      }
    }
  } catch (error) {
    console.error(`[Schema Sync] Had some trouble updating columns for ${tableName}: ${error.message}`)
    throw error
  }
}

module.exports = { syncSchema }
