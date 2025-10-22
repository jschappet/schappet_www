import express from 'express';
import OpenAI from 'openai';
const router = express.Router();

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

router.post('/post', async (req, res) => {
  try {
    const { content } = req.body;
    console.log('Received AI request:', content);
    const completion = await client.chat.completions.create({
      model: 'gpt-5', // or 'gpt-4o-mini' if you want faster
      messages: [
        { role: 'system', content: 'You are a helpful editor assistant. Review the content, complete TODOs listed, return a Markdown formatted document' },
        { role: 'user', content: content },
      ],
    });

    const output = completion.choices[0].message.content;
    console.log('AI generated content:', output);
    res.json({ output });
  } catch (err) {
    console.error('AI endpoint error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/description', async (req, res) => {
  try {
    const { content } = req.body;
    console.log('Received AI request:', content);
    const completion = await client.chat.completions.create({
      model: 'gpt-5', // or 'gpt-4o-mini' if you want faster
      messages: [
        { role: 'system', content: 'You are a helpful editor assistant. Take the content below and create a grounded and informative short description. no more than 75 words.' },
        { role: 'user', content: content },
      ],
    });

    const output = completion.choices[0].message.content;
    console.log('AI generated content:', output);
    res.json({ output });
  } catch (err) {
    console.error('AI endpoint error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
