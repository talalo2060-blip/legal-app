export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { caseText } = req.body;
  if (!caseText || caseText.trim().length < 20) {
    return res.status(400).json({ error: 'الرجاء إدخال وقائع القضية بشكل كافٍ' });
  }

  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'مفتاح API غير مُعرَّف' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'web-search-2025-03-05'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 2000,
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        system: `أنت محلل قانوني متخصص في السوابق القضائية السعودية. مهمتك:
1. ابحث في السوابق القضائية المنشورة (ناجز، وزارة العدل، هيئة حل النزاعات العمالية، المحاكم التجارية) التي تشابه الواقعة
2. قدم النتائج بتنسيق JSON صارم دون أي نص إضافي خارج JSON
3. لا تُصدر رأياً قانونياً، فقط اعرض السوابق وأحكامها ونسبة تشابهها
4. إذا لم تجد سوابق محددة، قدّم أقرب الأنماط القضائية المعروفة في المجال

أعطني النتيجة بهذا الشكل الدقيق (JSON فقط):
{
  "summary": "ملخص الواقعة في جملة واحدة",
  "field": "مجال القانون",
  "precedents": [
    {
      "title": "رقم القضية أو وصفها",
      "court": "اسم المحكمة",
      "year": "السنة",
      "match": 85,
      "outcome": "ما قضت به المحكمة",
      "similarity": "وجه الشبه مع الواقعة",
      "source": "رابط أو مصدر السابقة إن وُجد"
    }
  ],
  "verdict_prediction": {
    "most_likely": "التوجه الغالب في الأحكام المشابهة",
    "favor_claimant": 70,
    "favor_defendant": 20,
    "settlement": 10
  },
  "key_factors": ["عامل مؤثر 1", "عامل مؤثر 2", "عامل مؤثر 3"]
}`,
        messages: [{ role: 'user', content: `الواقعة:\n${caseText}` }]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(500).json({ error: 'خطأ في الاتصال بالذكاء الاصطناعي', details: data });
    }

    const textBlocks = data.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
    const jsonMatch = textBlocks.replace(/```json|```/g, '').trim().match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(500).json({ error: 'تعذّر تحليل النتائج' });
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return res.status(200).json(parsed);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'خطأ غير متوقع: ' + err.message });
  }
}
