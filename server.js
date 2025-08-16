const express = require('express');
const use = require('@tensorflow-models/universal-sentence-encoder');
const tf = require('@tensorflow/tfjs');

const app = express();
app.use(express.json());

let memory = [];
let model = null;

const synonyms = {
  buy: 'order',
  purchase: 'order',
  add: 'add product to shopping cart',
  'add-to-cart': 'add product to shopping cart',
  'add-product': 'add product to shopping cart',
  cart: 'shopping cart',
  invoice: 'get bill or invoice or receipt',
  bill: 'get bill or invoice or receipt',
  checkout: 'get bill or invoice or receipt',
  fetch: 'get',
  get: 'get',
  remove: 'remove from shopping cart',
  delete: 'remove from shopping cart',
  clear: 'remove from shopping cart',
  update: 'update',
  edit: 'update',
  products: 'product',
  items: 'product',
  account: 'get bill or invoice or receipt',
  receipt: 'get bill or invoice or receipt',
};

function normalizePath(path) {
  let normalized = path.toLowerCase();
  normalized = normalized.replace(/[^a-z0-9\s]/g, ' ');
  normalized = normalized.replace(/[-_]/g, ' ');
  const words = normalized.split(/\s+/).filter(Boolean);
  const replacedWords = words.map(word => synonyms[word] || word);
  return replacedWords.join(' ');
}

async function embedText(text) {
  const embedding = await model.embed([text]);
  return embedding.arraySync()[0];
}

function cosineSimilarity(vecA, vecB) {
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const normA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const normB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  return dotProduct / (normA * normB);
}

app.all('*', async (req, res) => {
  if (!model) {
    return res.status(503).send('Model loading... try again in a few seconds');
  }

  const { method, path, body } = req;

  const normalizedPath = normalizePath(path);
  const context = 'This is a shopping system API request.';
  const textToEmbed = method === 'POST'
    ? `${method} ${normalizedPath} ${JSON.stringify(body)} ${context}`
    : `${method} ${normalizedPath} ${context}`;

  console.log(`[${method}] ${path} -> normalized: "${normalizedPath}"`);

  if (method === 'POST') {
    const embedding = await embedText(textToEmbed);
    memory.push({ method, path, body, embedding, textToEmbed });
    return res.json({ status: 'Saved', memorySize: memory.length });
  }

  if (method === 'GET') {
    const currentEmbedding = await embedText(textToEmbed);

    let bestMatch = null;
    let highestScore = -1;

    for (const item of memory) {
      if (item.method !== 'POST') continue;
      const score = cosineSimilarity(currentEmbedding, item.embedding);
      console.log(`Comparing GET "${textToEmbed}" to POST "${item.textToEmbed}", score: ${score.toFixed(3)}`);
      if (score > highestScore) {
        highestScore = score;
        bestMatch = item;
      }
    }

    const threshold = 0.3;

    if (bestMatch && highestScore > threshold) {
      return res.json({
        match: bestMatch.path,
        similarity: highestScore.toFixed(3),
        response: bestMatch.body,
      });
    } else {
      return res.status(404).json({ message: 'No similar POST request found' });
    }
  }

  res.status(405).send('Only POST and GET supported');
});

(async () => {
  console.log('Loading Universal Sentence Encoder...');
  model = await use.load();
  console.log('Model loaded ✅');
  const PORT = 3000;
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
})();