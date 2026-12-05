import type { Metadata } from 'next'
import raw from '@/data/questions.json'
import type { Question } from '@/lib/game'

export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: '已核验事实 | GroundGame',
  description: 'GroundGame 每日体育地理问答中的已核验事实、背景与来源。',
  alternates: {
    canonical: 'https://groundquiz.com/zh/questions',
    languages: {
      'en-US': 'https://groundquiz.com/questions',
      'zh-CN': 'https://groundquiz.com/zh/questions',
      'x-default': 'https://groundquiz.com/questions',
    },
  },
}

const ALL = raw.questions as Question[]
const VERIFIED = ALL.filter(q => q.sources?.some(s => s.status === 'verified'))

export default function Page() {
  return (
    <div className="gg-shell">
      <header className="gg-header">
        <a className="gg-brand" href="/zh">
          Ground<span>Game</span>
        </a>
        <nav className="gg-nav" aria-label="主导航">
          <a href="/zh#how">玩法说明</a>
          <a href="/zh#stats">题库</a>
          <a href="/zh/questions" aria-current="page">已核验事实</a>
          <a href="/about" lang="en">关于</a>
          <a href="/questions" lang="en">EN</a>
        </nav>
      </header>

      <main id="main">
        <section className="gg-hero">
          <span className="gg-tagline">已核验 · 附公开来源</span>
          <h1>已核验的体育地理事实</h1>
          <p>
            以下内容来自每日问答题库，并已对照公开来源核验。每条事实均附来源链接。目前已核验
            {VERIFIED.length} 条，共 {ALL.length} 道题。
          </p>
        </section>

        <section className="gg-section">
          <h2>事实（{VERIFIED.length}）</h2>
          <div className="gg-grid-cards">
            {VERIFIED.map(q => {
              const source = q.sources!.find(s => s.status === 'verified')!
              return (
                <article className="gg-card" key={q.id}>
                  <h3>{q.answer}</h3>
                  {q.storyZh && <p>{q.storyZh}</p>}
                  <p style={{ marginTop: 8, fontSize: 13, opacity: 0.75 }}>
                    题目线索：{q.promptZh || q.prompt}
                  </p>
                  <p style={{ marginTop: 10 }}>
                    <a href={source.url} rel="nofollow noopener" target="_blank">
                      来源：{source.title}
                    </a>
                  </p>
                </article>
              )
            })}
          </div>
        </section>
      </main>

      <footer className="gg-footer">
        <div>GroundGame — 每日地理猜谜游戏。</div>
        <nav aria-label="页脚">
          <a href="/zh">开始游戏</a>
          <a href="/zh/questions">已核验事实</a>
          <a href="/about">关于</a>
          <a href="/sitemap.xml">站点地图</a>
        </nav>
      </footer>
    </div>
  )
}
