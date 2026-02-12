// utils/openai.js
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const gradeEssay = async (answerText, criteria = 'Score 0-10 based on correctness and grammar') => {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are an expert exam grader.' },
        { role: 'user', content: `Grade this answer: "${answerText}" according to: ${criteria}. Return numeric score only.` }
      ]
    });

    const resultText = completion.choices[0].message.content.trim();
    const score = parseInt(resultText.match(/\d+/)); // extract first number
    return isNaN(score) ? 0 : score;
  } catch (err) {
    console.error('OpenAI grading error:', err);
    return 0;
  }
};
