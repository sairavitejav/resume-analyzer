export default function ResultsView({ result }) {
  if (!result) return null
  const {
    atsScore,
    matchedSkills = [],
    skillGaps = [],
    suggestions = [],
    roleFeedback = {},
    role,
  } = result

  return (
    <div className="results">
      <div className="score">
        <div className="score-number">{atsScore ?? '-'}<span>/100</span></div>
        <div className="score-label">ATS score for {role}</div>
      </div>

      <div className="grid">
        <div className="card">
          <h3>Matched skills</h3>
          {matchedSkills.length ? (
            <ul className="chips">
              {matchedSkills.map((s) => (
                <li key={s} className="chip success">{s}</li>
              ))}
            </ul>
          ) : (
            <div className="muted">No matches detected</div>
          )}
        </div>

        <div className="card">
          <h3>Skill gaps</h3>
          {skillGaps.length ? (
            <ul className="chips">
              {skillGaps.map((s) => (
                <li key={s} className="chip warn">{s}</li>
              ))}
            </ul>
          ) : (
            <div className="muted">No obvious gaps</div>
          )}
        </div>
      </div>

      <div className="card">
        <h3>Resume improvement suggestions</h3>
        {suggestions.length ? (
          <ol className="suggestions">
            {suggestions.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        ) : (
          <div className="muted">No suggestions available</div>
        )}
      </div>

      <div className="card">
        <h3>Role-based feedback</h3>
        {roleFeedback?.summary && <p>{roleFeedback.summary}</p>}
        <div className="grid">
          <div>
            <h4>Strengths</h4>
            <ul>
              {(roleFeedback?.strengths || []).map((t, i) => (
                <li key={i}>✓ {t}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Improvements</h4>
            <ul>
              {(roleFeedback?.improvements || []).map((t, i) => (
                <li key={i}>• {t}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
