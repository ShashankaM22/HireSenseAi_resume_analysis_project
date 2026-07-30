export default function AnalysisResult({ result }) {
  if (!result) return null;

  const { ats_score, strengths, missing_skills, suggestions, interview_questions } = result;

  // Circular progress calculations
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (ats_score / 100) * circumference;

  let scoreColorClass = "text-rose-500 stroke-rose-500";
  let scoreBgClass = "bg-rose-500/10 border-rose-550/20";
  if (ats_score >= 80) {
    scoreColorClass = "text-emerald-500 stroke-emerald-500";
    scoreBgClass = "bg-emerald-500/5 border-emerald-500/20";
  } else if (ats_score >= 50) {
    scoreColorClass = "text-amber-500 stroke-amber-500";
    scoreBgClass = "bg-amber-500/5 border-amber-500/20";
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* ATS Score Card */}
        <div className={`glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center ${scoreBgClass}`}>
          <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-400 mb-6">
            ATS Score
          </h3>
          <div className="relative flex items-center justify-center">
            <svg className="w-36 h-36 transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-slate-800"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r={radius}
                className={scoreColorClass}
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-white">{ats_score}%</span>
              <span className="text-xs text-slate-400 font-medium">Match</span>
            </div>
          </div>
          <p className="mt-6 text-sm text-slate-300 font-semibold">
            {ats_score >= 80 ? "Highly compatible!" : ats_score >= 50 ? "Solid match with minor gaps" : "Needs optimization"}
          </p>
        </div>

        {/* Strengths Card */}
        <div className="glass-card rounded-2xl p-6 md:col-span-2 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l5-5z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-200">
              Key Strengths
            </h3>
          </div>
          <ul className="space-y-2.5">
            {strengths && strengths.map((strength, index) => (
              <li key={index} className="flex items-start gap-2.5 text-sm text-slate-350 leading-relaxed">
                <span className="text-emerald-400 mt-1 flex-shrink-0">&#8226;</span>
                <span>{strength}</span>
              </li>
            ))}
            {(!strengths || strengths.length === 0) && (
              <li className="text-sm text-slate-550 italic">No strengths identified.</li>
            )}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Missing Skills Card */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-450">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-200">
              Missing Skills
            </h3>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            {missing_skills && missing_skills.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/10 border border-rose-500/20 text-rose-400 tracking-wide"
              >
                {skill}
              </span>
            ))}
            {(!missing_skills || missing_skills.length === 0) && (
              <span className="text-sm text-slate-500 italic">No missing skills detected. Excellent match!</span>
            )}
          </div>
        </div>

        {/* Suggestions Card */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-200">
              Optimization Suggestions
            </h3>
          </div>
          <ol className="space-y-3">
            {suggestions && suggestions.map((suggestion, index) => (
              <li key={index} className="flex gap-3 text-sm text-slate-350 leading-relaxed">
                <span className="font-extrabold text-indigo-400 min-w-[15px]">{index + 1}.</span>
                <span>{suggestion}</span>
              </li>
            ))}
            {(!suggestions || suggestions.length === 0) && (
              <li className="text-sm text-slate-500 italic">No suggestions provided.</li>
            )}
          </ol>
        </div>
      </div>

      {/* Interview Questions Card */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
          <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-450">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-200">
            Tailored Interview Questions
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {interview_questions && interview_questions.slice(0, 5).map((question, index) => (
            <div
              key={index}
              className="p-4 rounded-xl bg-slate-950/40 border border-slate-900 hover:border-slate-800 transition-colors duration-250 flex flex-col justify-between space-y-4"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400/80">
                Question 0{index + 1}
              </span>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-semibold">
                "{question}"
              </p>
            </div>
          ))}
          {(!interview_questions || interview_questions.length === 0) && (
            <div className="md:col-span-5 text-sm text-slate-550 italic text-center py-4">
              No interview questions generated.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
