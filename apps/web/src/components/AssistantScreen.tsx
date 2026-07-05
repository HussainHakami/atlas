import { useState } from 'react';
import { trpc } from '../trpc.js';

export function AssistantScreen() {
  const { data: questions } = trpc.assistant.getQuestions.useQuery();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: answer, isLoading } = trpc.assistant.ask.useQuery(
    { questionId: selectedId! },
    { enabled: !!selectedId },
  );

  return (
    <>
      <h2 className="screen-title">🤖 مساعد الثروة</h2>
      <div className="card">
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
          Wealth Coach — يشرح · يحلّل · يخطّط · يتابع
        </p>
        <p className="card-label">أسئلة شائعة</p>
        {questions?.map((q) => (
          <button
            key={q.id}
            type="button"
            className="question-btn"
            onClick={() => setSelectedId(q.id)}
          >
            {q.ar}
          </button>
        ))}
        {isLoading && <p>جاري التحليل...</p>}
        {answer && (
          <div className="answer-box">
            <p>{answer.answerAr}</p>
            <p style={{ marginTop: 12, fontSize: '0.85rem', color: 'var(--muted)' }}>
              الافتراضات: {answer.assumptionsAr.join(' · ')}
            </p>
            <p className="disclaimer">{answer.disclaimerAr}</p>
          </div>
        )}
      </div>
    </>
  );
}
