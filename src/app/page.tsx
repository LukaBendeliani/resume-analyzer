"use client";

import { useState, useCallback } from "react";

interface Analysis {
  overallScore: number;
  summary: string;
  skills: {
    technical: string[];
    soft: string[];
  };
  atsScore: number;
  atsIssues: string[];
  strengths: string[];
  improvements: {
    area: string;
    issue: string;
    suggestion: string;
  }[];
  keywordSuggestions: string[];
  sectionFeedback: {
    experience: string;
    education: string;
    skills: string;
    summary: string;
  };
}

export default function Home() {
  const [resumeText, setResumeText] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState("");

  const parseFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/parse", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to parse file");
    }

    return data.text;
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files?.[0]) {
      setParsing(true);
      setError("");
      setFileName(files[0].name);
      try {
        const text = await parseFile(files[0]);
        setResumeText(text);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to read file");
        setFileName("");
      } finally {
        setParsing(false);
      }
    }
  }, []);

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files?.[0]) {
      setParsing(true);
      setError("");
      setFileName(files[0].name);
      try {
        const text = await parseFile(files[0]);
        setResumeText(text);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to read file");
        setFileName("");
      } finally {
        setParsing(false);
      }
    }
  };

  const analyzeResume = async () => {
    if (!resumeText.trim()) {
      setError("Please enter your resume text");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      setAnalysis(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Header */}
      <header className="border-b border-[var(--border-color)] bg-[var(--bg-primary)] sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center">
              <div className="bg-[var(--text-primary)] text-[var(--bg-primary)] px-2 py-1 font-black text-xl leading-none tracking-tighter">
                R
              </div>
              <div className="border border-[var(--text-primary)] px-2 py-1 font-black text-xl leading-none tracking-tighter">
                A
              </div>
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-[0.3em] text-[var(--text-primary)] uppercase leading-none mb-1">Resume Analyzer</h1>
              <p className="text-[9px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-mono">Ver. 3.0.0_STABLE</p>
            </div>
          </div>
          <a 
            href="https://github.com/LukaBendeliani" 
            target="_blank"
            className="text-[10px] uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Luka Bendeliani
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {!analysis ? (
          /* Upload Section */
          <div className="max-w-2xl mx-auto animate-fade-in">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-bold text-[var(--text-primary)] uppercase tracking-tighter mb-4">
                Resume Assessment
              </h2>
              <p className="text-[var(--text-secondary)] text-sm uppercase tracking-widest">
                Professional evaluation and optimization
              </p>
            </div>

            {/* Drop Zone */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`relative border border-dashed p-8 mb-6 transition-all duration-300 ${
                dragActive
                  ? "border-[var(--text-primary)] bg-[var(--bg-secondary)]"
                  : "border-[var(--border-color)] hover:border-[var(--text-primary)] bg-[var(--bg-primary)]"
              }`}
            >
              <input
                type="file"
                accept=".txt,.pdf"
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={parsing}
              />
              <div className="text-center">
                {parsing ? (
                  <>
                    <div className="w-16 h-16 mx-auto mb-4 border border-[var(--text-primary)] flex items-center justify-center">
                      <div className="w-8 h-8 border-2 border-[var(--text-primary)] border-t-transparent animate-spin" />
                    </div>
                    <p className="text-[var(--text-primary)] text-xs uppercase tracking-widest font-bold mb-1">
                      Parsing: {fileName}
                    </p>
                  </>
                ) : fileName && resumeText ? (
                  <>
                    <div className="w-16 h-16 mx-auto mb-4 border border-[var(--text-primary)] bg-[var(--text-primary)] flex items-center justify-center">
                      <svg className="w-8 h-8 text-[var(--bg-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="text-[var(--text-primary)] text-xs uppercase tracking-widest font-bold mb-1">
                      {fileName} loaded
                    </p>
                    <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                      Drop new to replace
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 mx-auto mb-4 border border-[var(--border-color)] flex items-center justify-center">
                      <svg className="w-8 h-8 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <p className="text-[var(--text-primary)] text-xs uppercase tracking-widest font-bold mb-1">
                      Drop document or click
                    </p>
                    <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                      PDF / TXT
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Or Divider */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-[var(--border-color)]" />
              <span className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Manual input</span>
              <div className="flex-1 h-px bg-[var(--border-color)]" />
            </div>

            {/* Text Area */}
            <textarea
              value={resumeText}
              onChange={(e) => {
                setResumeText(e.target.value);
                setError("");
                if (!e.target.value) setFileName("");
              }}
              placeholder="PASTE RESUME CONTENT HERE..."
              className="w-full h-64 p-4 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] resize-none transition-all uppercase"
            />

            {/* Error */}
            {error && (
              <div className="mt-4 p-4 border border-[var(--text-primary)] bg-[var(--bg-secondary)] text-[var(--text-primary)] text-[10px] uppercase tracking-widest">
                Error: {error}
              </div>
            )}

            {/* Analyze Button */}
            <button
              onClick={analyzeResume}
              disabled={loading || !resumeText.trim()}
              className="w-full mt-6 py-4 px-6 bg-[var(--text-primary)] text-[var(--bg-primary)] font-bold text-sm uppercase tracking-[0.2em] transition-all disabled:opacity-20 flex items-center justify-center gap-3 hover:invert"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-[var(--bg-primary)] border-t-transparent animate-spin" />
                  Analyzing
                </>
              ) : (
                <>
                  Start Analysis
                </>
              )}
            </button>
          </div>
        ) : (
          /* Results Section */
          <div className="animate-fade-in max-w-4xl mx-auto">
            {/* Back Button */}
            <button
              onClick={() => {
                setAnalysis(null);
                setResumeText("");
                setFileName("");
              }}
              className="mb-8 flex items-center gap-2 text-[10px] uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              ← Back to upload
            </button>

            {/* Score Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--border-color)] border border-[var(--border-color)] mb-8">
              {/* Overall Score */}
              <div className="p-8 bg-[var(--bg-primary)]">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-primary)]">Score</h3>
                  <span className="text-6xl font-bold tracking-tighter text-[var(--text-primary)]">
                    {analysis.overallScore}
                  </span>
                </div>
                <div className="h-1 bg-[var(--bg-secondary)] w-full">
                  <div 
                    className="h-full bg-[var(--text-primary)]"
                    style={{ width: `${analysis.overallScore}%` }}
                  />
                </div>
                <p className="mt-8 text-sm leading-relaxed text-[var(--text-secondary)]">{analysis.summary}</p>
              </div>

              {/* ATS Score */}
              <div className="p-8 bg-[var(--bg-primary)]">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-primary)]">ATS Rank</h3>
                  <span className="text-6xl font-bold tracking-tighter text-[var(--text-primary)]">
                    {analysis.atsScore}
                  </span>
                </div>
                <div className="h-1 bg-[var(--bg-secondary)] w-full">
                  <div 
                    className="h-full bg-[var(--text-primary)]"
                    style={{ width: `${analysis.atsScore}%` }}
                  />
                </div>
                <div className="mt-8 space-y-2">
                  <p className="text-[10px] uppercase font-bold tracking-widest text-[var(--text-primary)]">Issues detected:</p>
                  {analysis.atsIssues.length > 0 ? (
                    <ul className="space-y-1">
                      {analysis.atsIssues.slice(0, 3).map((issue, i) => (
                        <li key={i} className="text-xs text-[var(--text-muted)] flex items-start gap-2">
                          <span className="text-[var(--text-primary)]">—</span>
                          {issue}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)]">No critical ATS issues found.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--border-color)] border border-[var(--border-color)] mb-8">
              <div className="p-8 bg-[var(--bg-primary)]">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-primary)] mb-6">Technical Stack</h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.skills.technical.map((skill, i) => (
                    <span key={i} className="px-2 py-1 border border-[var(--border-color)] text-[var(--text-primary)] text-[10px] uppercase tracking-widest">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-8 bg-[var(--bg-primary)]">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-primary)] mb-6">Competencies</h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.skills.soft.map((skill, i) => (
                    <span key={i} className="px-2 py-1 border border-[var(--border-color)] text-[var(--text-primary)] text-[10px] uppercase tracking-widest">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Strengths */}
            <div className="p-8 border border-[var(--border-color)] mb-8 bg-[var(--bg-primary)]">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-primary)] mb-6">Key Strengths</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {analysis.strengths.map((strength, i) => (
                  <li key={i} className="flex items-start gap-4 pb-4 border-b border-[var(--bg-secondary)] last:border-0">
                    <span className="text-[var(--text-primary)] font-bold text-xs">0{i+1}</span>
                    <span className="text-sm text-[var(--text-secondary)]">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Improvements */}
            <div className="p-8 border border-[var(--border-color)] mb-8 bg-[var(--bg-primary)]">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-primary)] mb-6">Strategic Improvements</h3>
              <div className="space-y-8">
                {analysis.improvements.map((item, i) => (
                  <div key={i} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[var(--text-primary)]">
                        {item.area}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] mb-3">{item.issue}</p>
                    <div className="p-4 bg-[var(--bg-tertiary)] border-l-2 border-[var(--text-primary)]">
                      <p className="text-xs text-[var(--text-primary)] leading-relaxed italic">
                        {item.suggestion}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Keyword Suggestions */}
            <div className="p-8 border border-[var(--border-color)] bg-[var(--bg-primary)]">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-primary)] mb-6">Gap Analysis: Missing Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.keywordSuggestions.map((keyword, i) => (
                  <span key={i} className="px-2 py-1 border border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-primary)] text-[10px] uppercase tracking-widest">
                    + {keyword}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border-color)] mt-20">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">SYSTEM STATUS: OPTIMAL</p>
          <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">© 2026 LUKA BENDELIANI. NO DATA LOGGED.</p>
        </div>
      </footer>
    </div>
  );
}
