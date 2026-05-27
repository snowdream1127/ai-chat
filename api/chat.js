// api/chat.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: '只支持 POST 请求' });
  }

  const { messages } = req.body;
  if (!messages || messages.length === 0) {
    return res.status(400).json({ error: '消息不能为空' });
  }

  try {
    const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.ZHIPU_API_KEY}`
      },
      body: JSON.stringify({
        model: 'glm-4-flash',
        messages: [
          { role: 'system', content: '你是一个有帮助的AI助手，请用中文回答，回答简洁清晰。' },
          ...messages
        ],
        temperature: 0.7
      })
    });

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || '抱歉，我暂时无法回答。';
    res.status(200).json({ reply });
  } catch (error) {
    res.status(500).json({ error: 'AI 服务暂时不可用，请稍后再试。' });
  }
}