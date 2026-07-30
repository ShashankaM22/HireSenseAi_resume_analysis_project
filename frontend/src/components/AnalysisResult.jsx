import { useState } from 'react';
import CopyButton from './CopyButton';
import { downloadPdfReport } from '../services/api';

export default function AnalysisResult({ result, filename, onCopy }) {
  if (!result) return null;

  const {
    ats_score,
    professional_summary,
    strengths,
    matched_skills = [],
    missing_skills = [],
    ats_explanation,
    suggestions,
    interview_questions
  } = result;

  const [downloading, setDownloading] = useState(false);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadPdfReport(result, filename);
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  // Circular progress calculations
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (ats_score / 100) * circumference;

  // Determine Badge Rating and Colors
  let rating = "Needs Improvement";
  let badgeColorClass = "bg-rose-500/10 border-rose-500/20 text-rose-400";
  let scoreColorClass = "text-rose-500 stroke-rose-500";
  let ringBgClass = "bg-rose-500/5 border-rose-550/20";

  if (ats_score >= 90) {
    rating = "Outstanding Match";
    badgeColorClass = "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
    scoreColorClass = "text-emerald-500 stroke-emerald-500";
    ringBgClass = "bg-emerald-500/5 border-emerald-500/20";
  } else if (ats_score >= 80) {
    rating = "Excellent Match";
    badgeColorClass = "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
    scoreColorClass = "text-emerald-500 stroke-emerald-500";
    ringBgClass = "bg-emerald-500/5 border-emerald-500/20";
  } else if (ats_score >= 70) {
    rating = "Good Match";
    badgeColorClass = "bg-indigo-500/10 border-indigo-500/20 text-indigo-400";
    scoreColorClass = "text-indigo-500 stroke-indigo-500";
    ringBgClass = "bg-indigo-500/5 border-indigo-550/20";
  } else if (ats_score >= 60) {
    rating = "Moderate Match";
    badgeColorClass = "bg-amber-500/10 border-amber-500/20 text-amber-400";
    scoreColorClass = "text-amber-500 stroke-amber-550";
    ringBgClass = "bg-amber-500/5 border-amber-500/20";
  }

  // Create Skills Comparison List (all unique skills)
  const uniqueSkills = Array.from(new Set([...matched_skills, ...missing_skills])).sort();

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      {/* Top Professional Summary Card (Premium Card) */}
      <div className="glass-card rounded-2xl p-6 border-l-4 border-l-indigo-500 relative overflow-hidden bg-gradient-to-r from-indigo-950/10 to-slate-900/30">
        <div className="absolute top-0 right-0 p-4">
          <CopyButton text={professional_summary} onCopy={onCopy} />
        </div>
        <div className="space-y-3 pr-10">
          <h3 className="text-base font-bold text-indigo-400 tracking-wider uppercase">
            Professional Summary
          </h3>
          <p className="text-sm text-slate-200 leading-relaxed">
            {professional_summary}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* ATS Score Card */}
        <div className={`glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center ${ringBgClass}`}>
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
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold mt-1.5 border ${badgeColorClass}`}>
                {rating}
              </span>
            </div>
          </div>
          <p className="mt-6 text-sm text-slate-350 font-semibold">
            {ats_score >= 80 ? "Highly compatible!" : ats_score >= 50 ? "Solid match with minor gaps" : "Needs optimization"}
          </p>
        </div>

        {/* Key Strengths Card */}
        <div className="glass-card rounded-2xl p-6 md:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l5-5z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-200">
                Key Strengths
              </h3>
            </div>
          </div>
          <ul className="space-y-2.5">
            {strengths && strengths.map((strength, index) => (
              <li key={index} className="flex items-start gap-2.5 text-sm text-slate-355 leading-relaxed">
                <span className="text-emerald-400 mt-1 flex-shrink-0">&#8226;</span>
                <span>{strength}</span>
              </li>
            ))}
            {(!strengths || strengths.length === 0) && (
              <li className="text-sm text-slate-500 italic">No strengths identified.</li>
            )}
          </ul>
        </div>
      </div>

      {/* Why this ATS Score? */}
      <div className="glass-card rounded-2xl p-6 border-l-4 border-l-amber-500 relative overflow-hidden bg-gradient-to-r from-amber-950/10 to-slate-900/30">
        <div className="space-y-3">
          <h3 className="text-base font-bold text-amber-500 tracking-wider uppercase">
            Why this ATS Score?
          </h3>
          <p className="text-sm text-slate-200 leading-relaxed font-semibold">
            {ats_explanation}
          </p>
        </div>
      </div>

      {/* Matched vs Missing Skills Badges Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Matched Skills Card */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l5-5z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-200">
              Matched Skills
            </h3>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            {matched_skills && matched_skills.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 tracking-wide"
              >
                {skill}
              </span>
            ))}
            {(!matched_skills || matched_skills.length === 0) && (
              <span className="text-sm text-slate-550 italic">No matched skills detected.</span>
            )}
          </div>
        </div>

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
              <span className="text-sm text-slate-550 italic">No missing skills detected!</span>
            )}
          </div>
        </div>
      </div>

      {/* Resume vs Job Description Comparison Table */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-200">
            Skills Match Comparison Table
          </h3>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-850">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60 text-slate-400 text-xs font-bold uppercase border-b border-slate-850">
                <th className="py-4 px-6">Required Skill</th>
                <th className="py-4 px-6 text-right">Match Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850/80 text-sm text-slate-300">
              {uniqueSkills.map((skill, index) => {
                const isMatched = matched_skills.includes(skill);
                return (
                  <tr key={index} className="hover:bg-slate-900/20 transition duration-150">
                    <td className="py-3.5 px-6 font-medium">{skill}</td>
                    <td className="py-3.5 px-6 text-right">
                      {isMatched ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold">
                          <span className="text-base">✅</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-rose-400 font-bold">
                          <span className="text-base">❌</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {uniqueSkills.length === 0 && (
                <tr>
                  <td colSpan="2" className="py-6 px-6 text-center text-slate-550 italic">
                    No skills comparison data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Suggestions and Optimization suggestions Card */}
      <div className="glass-card rounded-2xl p-6 space-y-4 relative">
        <div className="absolute top-0 right-0 p-4">
          <CopyButton text={suggestions ? suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n') : ''} onCopy={onCopy} />
        </div>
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
            <li key={index} className="flex gap-3 text-sm text-slate-350 leading-relaxed pr-10">
              <span className="font-extrabold text-indigo-400 min-w-[15px]">{index + 1}.</span>
              <span>{suggestion}</span>
            </li>
          ))}
          {(!suggestions || suggestions.length === 0) && (
            <li className="text-sm text-slate-550 italic">No suggestions provided.</li>
          )}
        </ol>
      </div>

      {/* Interview Questions Card */}
      <div className="glass-card rounded-2xl p-6 space-y-5 relative">
        <div className="absolute top-0 right-0 p-4">
          <CopyButton text={interview_questions ? interview_questions.map((q, i) => `Question ${i + 1}: ${q}`).join('\n') : ''} onCopy={onCopy} />
        </div>
        <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
          <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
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

      {/* PDF Download Button Block */}
      <div className="flex justify-center pt-4">
        <button
          onClick={handleDownloadPdf}
          disabled={downloading}
          className="px-8 py-4 rounded-xl font-bold bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-emerald-600 disabled:hover:to-indigo-600 disabled:translate-y-0 transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer"
        >
          {downloading ? (
            <>
              <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Generating PDF Report...</span>
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>📄 Download PDF Report</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
