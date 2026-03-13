import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenerativeAI } from '@google/generative-ai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const GEMINI_MODEL = 'gemini-1.5-flash';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!conversation || !Array.isArray(conversation)) {
            return res.status(400).json({ error: 'Conversation must be an array!' });
        }

        const model = genAI.getGenerativeModel({
            model: GEMINI_MODEL,
            systemInstruction: 'Anda adalah asisten kuliner, tanyakan ingin makan apa, di mana dan harganya dengan ramah',
        });

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const result = await model.generateContent({
            contents: contents,
            generationConfig: {
                temperature: 0.9,
            },
        });

        const response = result.response;
        const text = response.text();

        res.status(200).json({ result: text });
    } catch (e) {
        console.error("Error in /api/chat:", e);
        res.status(500).json({ error: e.message });
    }
});