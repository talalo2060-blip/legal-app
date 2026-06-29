import { useState } from 'react'
import './App.css'

const SAMPLE = `عامل عمل في شركة لمدة 6 سنوات بموجب عقد محدد المدة يُجدَّد تلقائياً. أنهت الشركة عقده فجأة دون إشعار مسبق ودون صرف مكافأة نهاية الخدمة، بحجة الاستغناء عن الوظيفة. لا يوجد توثيق لأي مخالفات من العامل. القضية مرفوعة أمام هيئة حل النزاعات العمالية.`

export default function App() {
  const [caseText, setCaseText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  async function analyze() {
    if (caseText.trim().length < 20) {
      setError('الرجاء إدخال وقائع القضية بشكل كافٍ (20 حرف على الأقل)')
      return
    }
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseText })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'خطأ غير معروف')
      setResult(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setCaseText('')
    setResult(null)
    setError(null)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⚖</span>
            <div>
              <h1 className="logo-title">ميزان</h1>
              <p className="logo-sub">محلّل السوابق القضائية</p>
            </div>
          </div>
          <div className="header-badge">مدعوم بالذكاء الاصطناعي</div>
        </div>
      </header>

      <main className="main">
        {!result ? (
          <div className="input-section">
            <div className="hero">
              <h2 className="hero-title">ابحث في السوابق القضائية</h2>
              <p className="hero-desc">أدخل وقائع قضيتك، وسيحلل الذكاء الاصطناعي السوابق المنشورة ويعطيك نسبة التطابق وتوقع التوجه القضائي</p>
            </div>

            <div className="input-card">
              <label className="input-label" htmlFor="case-input">وقائع القضية</label>
              <textarea
                id="case-input"
                className="case-textarea"
                placeholder="صف وقائع القضية بالتفصيل: الأطراف، موضوع النزاع، المبالغ، نوع العقد، الإجراءات المتخذة..."
                value={caseText}
                onChange={e => setCaseText(e.target.value)}
                rows={7}
              />
              <div className="char-count">{caseText.length} حرف</div>

              <div className="btn-row">
                <button className="btn-primary" onClick={analyze} disabled={loading}>
                  {loading ? <span className="btn-spinner" /> : '🔍'}
                  {loading ? 'جاري التحليل...' : 'تحليل السوابق'}
                </button>
                <button className="btn-ghost" onClick={() => setCaseText(SAMPLE)}>
                  مثال تجريبي
                </button>
                {caseText && <button className="btn-ghost" onClick={reset}>مسح</button>}
              </div>

              {error && <div className="error-box">{error}</div>}
            </div>

            <div className="features-row">
              {[
                { icon: '🔎', title: 'بحث ذكي', desc: 'يبحث في السوابق المنشورة تلقائياً' },
                { icon: '📊', title: 'نسبة التطابق', desc: 'يقيس مدى تشابه قضيتك مع السوابق' },
                { icon: '⚠️', title: 'للاستئناس فقط', desc: 'لا يُغني عن رأي المحامي المختص' }
              ].map(f => (
                <div className="feature-card" key={f.title}>
                  <span className="feature-icon">{f.icon}</span>
                  <div>
                    <p className="feature-title">{f.title}</p>
                    <p className="feature-desc">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <ResultView result={result} onBack={reset} caseText={caseText} />
        )}
      </main>

      <footer className="footer">
        <p>هذه الأداة للاستئناس فقط ولا تُعدّ استشارة قانونية • جميع الحقوق محفوظة © 2025</p>
      </footer>
    </div>
  )
}

function ResultView({ result, onBack, caseText }) {
  const vp = result.verdict_prediction || {}
  const pcts = [
    { label: 'لصالح المدّعي', val: vp.favor_claimant || 0, color: '#1D6A47', bg: '#E6F4ED' },
    { label: 'لصالح المدّعى عليه', val: vp.favor_defendant || 0, color: '#7A4F00', bg: '#FFF4E0' },
    { label: 'تسوية ودية', val: vp.settlement || 0, color: '#1B4F72', bg: '#EAF1F8' }
  ]

  return (
    <div className="result-section">
      <div className="result-header">
        <button className="btn-back" onClick={onBack}>← بحث جديد</button>
        <div className="result-meta">
          <span className="field-badge">{result.field || 'قانون'}</span>
          <span className="summary-text">{result.summary}</span>
        </div>
      </div>

      <div className="verdict-card">
        <p className="verdict-label">توقع التوجه القضائي</p>
        <p className="verdict-text">{vp.most_likely}</p>
        <div className="pct-grid">
          {pcts.map(p => (
            <div className="pct-item" key={p.label} style={{ background: p.bg }}>
              <p className="pct-label">{p.label}</p>
              <p className="pct-val" style={{ color: p.color }}>{p.val}%</p>
              <div className="pct-bar-wrap">
                <div className="pct-bar" style={{ width: `${p.val}%`, background: p.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {result.key_factors?.length > 0 && (
        <div className="factors-card">
          <p className="section-label">العوامل المؤثرة في الحكم</p>
          <ul className="factors-list">
            {result.key_factors.map((f, i) => (
              <li key={i} className="factor-item">
                <span className="factor-dot" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="section-label" style={{ marginBottom: '12px' }}>
        السوابق القضائية المشابهة ({result.precedents?.length || 0} سابقة)
      </p>

      {result.precedents?.map((p, i) => {
        const m = parseInt(p.match) || 0
        const badgeCls = m >= 75 ? 'badge-high' : m >= 50 ? 'badge-mid' : 'badge-low'
        return (
          <div className="precedent-card" key={i}>
            <div className="precedent-top">
              <div className="precedent-title-wrap">
                <p className="precedent-title">{p.title}</p>
                <p className="precedent-meta">{p.court}{p.year ? ` · ${p.year}` : ''}</p>
              </div>
              <span className={`match-badge ${badgeCls}`}>تطابق {m}%</span>
            </div>
            <div className="precedent-bar-wrap">
              <div className="precedent-bar" style={{ width: `${m}%` }} />
            </div>
            <div className="precedent-body">
              <div className="precedent-row">
                <span className="p-key">الحكم:</span>
                <span className="p-val">{p.outcome}</span>
              </div>
              <div className="precedent-row">
                <span className="p-key">وجه الشبه:</span>
                <span className="p-val">{p.similarity}</span>
              </div>
              {p.source && (
                <div className="precedent-row">
                  <span className="p-key">المصدر:</span>
                  <span className="p-val source">{p.source}</span>
                </div>
              )}
            </div>
          </div>
        )
      })}

      <div className="disclaimer">
        <span className="disclaimer-icon">⚠️</span>
        <p>هذه الأداة تعرض سوابق قضائية للاستئناس فقط ولا تُعدّ رأياً قانونياً. التوقعات مبنية على التشابه مع السوابق المنشورة ولا تُغني عن مراجعة محامٍ مختص.</p>
      </div>
    </div>
  )
}
