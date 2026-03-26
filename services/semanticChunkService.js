const { HfInference } = require("@huggingface/inference");

/**
 * Splits text into chunks based on semantic meaning using Hugging Face embeddings.
 * Compares sentence embeddings and breaks chunks when similarity drops below a threshold.
 * model: sentence-transformers/all-MiniLM-L6-v2 (free, low latency)
 */
async function splitTextSemantically(text, options = {}) {
    try {
        const apiKey = process.env.HF_API_KEY;

        if (!apiKey) {
            console.warn("[Semantic Chunk Service] WARNING: HF_API_KEY not found in .env.");
            throw new Error("HF_API_KEY is missing. Semantic chunking with Hugging Face requires an API key.");
        }

        console.log(`[Semantic Chunk Service] Analyzing text semantically using Hugging Face...`);

        const hf = new HfInference(apiKey);
        const model = options.modelName || "sentence-transformers/all-MiniLM-L6-v2";

        // 1. Split text into sentences.
        // Using a basic regex for sentence splitting.
        const sentences = text.split(/[.?!]\s+/);
        if (sentences.length <= 1) return [text];

        // 2. Get embeddings for each sentence in batches if needed,
        // but for short docs we can do them at once or in a loop.
        // HfInference featureExtraction returns embeddings.
        
        console.log(`[Semantic Chunk Service] Generating embeddings for ${sentences.length} sentences...`);
        
        // We can request multiple embeddings at once if the model/API supports it.
        const sentenceEmbeddings = await hf.featureExtraction({
            model: model,
            inputs: sentences,
        });

        // Some models return a nested array [ [emb1], [emb2] ] or a single array if input was a string.
        // Since we pass an array of strings, it should be an array of embedding vectors.

        let chunks = [];
        let currentChunk = [sentences[0]];
        const threshold = options.threshold || 0.8; // similarity threshold (0.75-0.85 suggested)

        for (let i = 1; i < sentences.length; i++) {
            const similarity = cosineSimilarity(sentenceEmbeddings[i-1], sentenceEmbeddings[i]);
            
            if (similarity < threshold) {
                chunks.push(currentChunk.join(". "));
                currentChunk = [sentences[i]];
            } else {
                currentChunk.push(sentences[i]);
            }
        }
        
        if (currentChunk.length > 0) {
            chunks.push(currentChunk.join(". "));
        }

        console.log(`[Semantic Chunk Service] Generated ${chunks.length} semantic chunks.`);
        return chunks;

    } catch (error) {
        console.error(`[Semantic Chunk Service] Error: ${error.message}`);
        throw new Error(`Semantic chunking failed: ${error.message}`);
    }
}

/**
 * Calculates cosine similarity between two vectors.
 */
function cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB) return 0;
    const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
    const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
    const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
    if (magnitudeA === 0 || magnitudeB === 0) return 0;
    return dotProduct / (magnitudeA * magnitudeB);
}

module.exports = { splitTextSemantically };
