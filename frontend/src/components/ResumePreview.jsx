export default function ResumePreview({ filename, pages, text }) {
  if (!text) return null;

  const displayLimit = 1000;
  const isTruncated = text.length > displayLimit;
  const previewText = isTruncated ? text.substring(0, displayLimit) + '...' : text;

  return (
    <div className="w-full max-w-2xl mx-auto glass-card rounded-2xl overflow-hidden border border-slate-800/80 shadow-2xl">
      {/* Header */}
      <div className="px-6 py-4 bg-slate-900/60 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h4 className="text-base font-semibold text-slate-200 truncate max-w-[250px] sm:max-w-[400px]">
              {filename}
            </h4>
            <p className="text-xs text-slate-400">Successfully extracted</p>
          </div>
        </div>
        <div className="flex items-center">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
            {pages} {pages === 1 ? 'Page' : 'Pages'}
          </span>
        </div>
      </div>

      {/* Extracted Text Content */}
      <div className="p-6">
        <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Resume Content Preview
        </h5>
        <div className="relative rounded-xl bg-slate-950/60 border border-slate-850 p-4 max-h-96 overflow-y-auto">
          <pre className="text-slate-350 font-mono text-sm leading-relaxed whitespace-pre-wrap font-sans">
            {previewText}
          </pre>
          
          {isTruncated && (
            <div className="mt-4 pt-3 border-t border-slate-800/50 flex justify-between items-center text-xs text-slate-500">
              <span>Showing first 1,000 characters</span>
              <span className="font-mono">Total size: {text.length.toLocaleString()} chars</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
