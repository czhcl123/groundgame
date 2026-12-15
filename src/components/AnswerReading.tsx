import type { Question } from '@/lib/game'

export interface ReadingEntry {
  question: Question
  date: string
  prompt: string
  answer: string
  story: string
}

interface Props {
  lang: 'en' | 'zh'
  entries: ReadingEntry[]
}

export function sourceFor(question: Question) {
  return question.sources?.find(source => source.status === 'verified')
}

export default function AnswerReading({ lang, entries }: Props) {
  const zh = lang === 'zh'
  return (
    <details className="gg-answer-text" open>
      <summary>{entries.length === 1 ? (zh ? '本题题解' : 'Question and answer') : (zh ? '全部题解' : 'All five questions and answers')}</summary>
      {entries.map(({ question, date, prompt, answer, story }) => {
        const source = sourceFor(question)
        return (
          <article key={`${date}-${question.id}`} className="gg-answer-entry" id={question.id}>
            <h3 lang={lang === 'zh' ? undefined : 'en'}>{answer}</h3>
            <p className="gg-answer-prompt" lang={lang === 'zh' ? undefined : 'en'}>{prompt}</p>
            {story && <p lang={lang === 'zh' ? undefined : 'en'}>{story}</p>}
            <p className="gg-answer-link">
              <a href={`${zh ? '/zh' : ''}/d/${date}#${question.id}`}>
                {zh ? `查看 ${date} 的挑战` : `Play the ${date} round`}
              </a>
            </p>
            {source && (
              <p className="gg-answer-source">
                {zh ? '来源：' : 'Source: '}
                <a href={source.url} target="_blank" rel="nofollow noopener noreferrer">
                  {source.title}
                </a>
              </p>
            )}
          </article>
        )
      })}
    </details>
  )
}
