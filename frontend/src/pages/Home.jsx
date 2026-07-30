import { useEffect, useState } from 'react';
import { getHealthCheck, analyzeResume } from '../services/api';
import ResumeUploader from '../components/ResumeUploader';
import ResumePreview from '../components/ResumePreview';
import AnalysisResult from '../components/AnalysisResult';

const LOADING_STEPS = [
  "Parsing Resume",
  "Reading Job Description",
  "Extracting Skills",
  "Comparing Skills",
  "Calculating ATS Score",
  "Generating Suggestions",
  "Preparing Report"
];

export default function Home() {
  const [status, setStatus] = useState('loading'); // 'loading' | 'connected' | 'error'
  const [message, setMessage] = useState('');
  
  // Phase 2 states
  const [resumeData, setResumeData] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Phase 3 states
  const [jobDescription, setJobDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisError, setAnalysisError] = useState('');
  
  // Extensions states
  const [currentStep, setCurrentStep] = useState(0);
  const [toastVisible, setToastVisible] = useState(false);
  const [duration, setDuration] = useState(0);

  const fetchStatus = async () => {
    setStatus('loading');
    try {
      const data = await getHealthCheck();
      if (data && data.message) {
        setMessage(data.message);
        setStatus('connected');
      } else {
        setStatus('error');
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  // Handle loading steps timing
  useEffect(() => {
    let interval;
    if (analyzing) {
      setCurrentStep(0);
      interval = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev < LOADING_STEPS.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 700);
    } else {
      setCurrentStep(0);
    }
    return () => clearInterval(interval);
  }, [analyzing]);

  const handleUploadStart = () => {
    setResumeData(null);
    setUploadSuccess(false);
    setUploadError('');
    setAnalysisResult(null);
    setAnalysisError('');
    setDuration(0);
  };

  const handleUploadSuccess = (data) => {
    setResumeData(data);
    setUploadSuccess(true);
  };

  const handleUploadError = (errorMsg) => {
    setUploadError(errorMsg);
    setUploadSuccess(false);
  };

  const handleAnalyze = async () => {
    if (!resumeData || !resumeData.text || !jobDescription.trim()) return;
    
    setAnalyzing(true);
    setAnalysisError('');
    setAnalysisResult(null);
    setDuration(0);
    const startTime = performance.now();

    try {
      const data = await analyzeResume(resumeData.text, jobDescription);
      const endTime = performance.now();
      const elapsedSeconds = ((endTime - startTime) / 1000).toFixed(1);
      setDuration(elapsedSeconds);
      setAnalysisResult(data);
      setAnalyzing(false);
    } catch (err) {
      setAnalyzing(false);
      const errMsg = err.response?.data?.detail || err.message || 'Gemini service unavailable';
      setAnalysisError(errMsg);
    }
  };

  const handleReset = () => {
    setResumeData(null);
    setUploadSuccess(false);
    setUploadError('');
    setJobDescription('');
    setAnalysisResult(null);
    setAnalysisError('');
    setDuration(0);
  };

  const showCopyToast = () => {
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] relative overflow-hidden">
      {/* Background Gradient Blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none" />

      {/* Navigation Bar */}
      <nav className="w-full border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <span className="text-white font-extrabold text-lg">H</span>
              </div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                HireSense AI
              </span>
            </div>
            <div className="flex items-center gap-4">
              {analysisResult && (
                <button
                  onClick={handleReset}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-705 border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 transition duration-200 cursor-pointer"
                >
                  Analyze Another Resume
                </button>
              )}
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full border border-slate-700 bg-slate-800/50 text-slate-400">
                Phase 3 v3.5
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center py-16 relative z-10 space-y-12">
        
        {/* Hide inputs if showing results */}
        {!analysisResult && !analyzing && (
          <>
            <div className="text-center max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-sm font-medium">
                <span className="h-2 w-2 rounded-full bg-indigo-400 animate-pulse" />
                AI ATS Resume Analyzer
              </div>

              <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-none text-white">
                Supercharge Your Hiring with{' '}
                <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  HireSense AI
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
                Upload your resume, input the Job Description, and let Gemini AI analyze your match score, missing skills, and interview questions.
              </p>
            </div>

            {/* Upload Container */}
            <div className="w-full max-w-xl space-y-6">
              <ResumeUploader
                onUploadStart={handleUploadStart}
                onUploadSuccess={handleUploadSuccess}
                onUploadError={handleUploadError}
              />

              {uploadSuccess && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center justify-center gap-2 font-semibold">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>✓ Upload Successful</span>
                </div>
              )}
            </div>

            {/* Resume Text Preview */}
            {resumeData && (
              <div className="w-full max-w-2xl">
                <ResumePreview
                  filename={resumeData.filename}
                  pages={resumeData.pages}
                  text={resumeData.text}
                />
              </div>
            )}

            {/* Job Description Textarea and Analysis Trigger */}
            {resumeData && (
              <div className="w-full max-w-2xl glass-card rounded-2xl p-6 border border-slate-800/80 space-y-5">
                <div className="space-y-2">
                  <label htmlFor="jd-textarea" className="block text-sm font-semibold tracking-wider text-slate-400 uppercase">
                    Job Description
                  </label>
                  <textarea
                    id="jd-textarea"
                    rows={6}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste Job Description here..."
                    className="w-full rounded-xl bg-slate-950/60 border border-slate-800 p-4 text-slate-200 text-sm leading-relaxed focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition placeholder-slate-700"
                  />
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={analyzing || !jobDescription.trim()}
                  className="w-full py-4 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-550/35 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-indigo-600 disabled:hover:to-purple-600 disabled:translate-y-0 transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                  </svg>
                  <span>Analyze Resume</span>
                </button>

                {analysisError && (
                  <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-450 text-sm flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <span>{analysisError}</span>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Animated Loading Experience */}
        {analyzing && (
          <div className="w-full max-w-md mx-auto glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-base font-bold tracking-wider text-slate-200 uppercase">
                Analyzing Match Gaps
              </h3>
              <p className="text-xs text-slate-500">Contacting Gemini AI service...</p>
            </div>
            
            <div className="space-y-3.5">
              {LOADING_STEPS.map((step, idx) => {
                let isDone = idx < currentStep;
                let isCurrent = idx === currentStep;
                return (
                  <div key={idx} className="flex items-center gap-3.5 transition-all duration-300 animate-fade-in">
                    {isDone ? (
                      <span className="text-emerald-400 font-extrabold text-sm">✓</span>
                    ) : isCurrent ? (
                      <div className="h-4 w-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                    ) : (
                      <span className="text-slate-700 text-xs">&#9675;</span>
                    )}
                    <span className={`text-sm font-medium ${isDone ? 'text-emerald-400' : isCurrent ? 'text-indigo-400' : 'text-slate-500'}`}>
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Display Structured Analysis Results */}
        {analysisResult && (
          <div className="w-full space-y-6 animate-fade-in-up">
            <div className="text-center">
              <h2 className="text-3xl font-extrabold text-white tracking-tight">Analysis Report</h2>
              <p className="text-sm text-slate-400 mt-2 font-medium">
                Analysis completed in {duration} seconds
              </p>
            </div>
            
            <AnalysisResult
              result={analysisResult}
              filename={resumeData?.filename || 'resume.pdf'}
              onCopy={showCopyToast}
            />

            <div className="flex justify-center pt-2">
              <button
                onClick={handleReset}
                className="px-6 py-3 rounded-xl font-bold bg-slate-850 hover:bg-slate-800 text-slate-205 border border-slate-750 bg-slate-800 hover:bg-slate-700 text-slate-200 transition duration-200 cursor-pointer"
              >
                Analyze Another Resume
              </button>
            </div>
          </div>
        )}

        {/* Backend Status Footer */}
        {!analyzing && (
          <div className="w-full max-w-md">
            <div className="glass-card rounded-2xl p-4 transition-all duration-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Service Status
                </span>
                
                {status === 'loading' && (
                  <span className="text-xs text-slate-400 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-500 animate-pulse" />
                    Connecting...
                  </span>
                )}
                
                {status === 'connected' && (
                  <span className="text-xs text-emerald-400 flex items-center gap-2 font-medium">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    🟢 Online
                  </span>
                )}
                
                {status === 'error' && (
                  <button
                    onClick={fetchStatus}
                    className="text-xs text-rose-400 hover:text-rose-350 flex items-center gap-1 font-medium bg-transparent border-0 cursor-pointer"
                  >
                    🔴 Offline (Retry)
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Copy Toast Alert Banner */}
      {toastVisible && (
        <div className="fixed bottom-8 right-8 z-50 px-4 py-3 rounded-xl border border-emerald-500/20 bg-slate-900/90 text-emerald-400 backdrop-blur-md shadow-2xl flex items-center gap-2.5 animate-pulse">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l5-5z" clipRule="evenodd" />
          </svg>
          <span className="font-bold text-sm">Copied Successfully.</span>
        </div>
      )}

      {/* Footer */}
      <footer className="w-full py-6 border-t border-slate-900 bg-slate-950/40 text-center text-xs text-slate-500 relative z-10">
        &copy; {new Date().getFullYear()} HireSense AI. All rights reserved.
      </footer>
    </div>
  );
}
