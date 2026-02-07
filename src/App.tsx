import { useState } from "react";
import {
  Upload,
  FileText,
  Play,
  CheckCircle,
  AlertCircle,
  Loader2,
  Shield,
  Scale,
  Lock,
  Eye,
  BookOpen,
  ChevronDown,
} from "lucide-react";
import { analyzePolicy } from "./api";
import clsx from "clsx";

// Types matching the n8n output structure
interface PrincipleAnalysis {
  principle: string;
  score: number;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  summary: string;
}

interface AnalysisResult {
  universityName: string;
  analysis: PrincipleAnalysis[];
  overall_score: number;
  overall_summary: string;
}

// Map principles to icons
const getPrincipleIcon = (principle: string) => {
  if (principle.includes("Transparency")) return <Eye className="w-5 h-5" />;
  if (principle.includes("Fairness")) return <Scale className="w-5 h-5" />;
  if (principle.includes("Privacy")) return <Lock className="w-5 h-5" />;
  if (principle.includes("Human")) return <Shield className="w-5 h-5" />;
  if (principle.includes("Academic")) return <BookOpen className="w-5 h-5" />;
  return <FileText className="w-5 h-5" />;
};

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [universityName, setUniversityName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedPrinciple, setExpandedPrinciple] = useState<number | null>(
    null,
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !universityName) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const dataString = await analyzePolicy(file, universityName);

      // Attempt to parse the JSON response
      let parsedData: AnalysisResult;
      try {
        // n8n might return it wrapped or as a string
        const json =
          typeof dataString === "string" ? JSON.parse(dataString) : dataString;
        // Sometimes n8n returns an array or wrapped object, handle potential variations
        parsedData = Array.isArray(json) ? json[0] : json;

        // Handle n8n wrapper if present (e.g. { message: "Workflow started" } case handled in backend fix)
        // Check if we have the expected structure
        if (!parsedData.analysis && !parsedData.overall_score) {
          console.warn("Unexpected JSON structure:", parsedData);
          // Verify if it's the "Workflow started" message (which shouldn't happen with v6 but just in case)
          if ("message" in parsedData) {
            throw new Error(
              "Received workflow status instead of result. Please ensure n8n waits for completion.",
            );
          }
        }
      } catch (parseError) {
        console.error("JSON Parse Error:", parseError);
        throw new Error(
          "Failed to parse analysis results. The response was not valid JSON.",
        );
      }

      setResult(parsedData);
    } catch (err: any) {
      setError(err.message || "An error occurred during analysis");
    } finally {
      setLoading(false);
    }
  };

  const togglePrinciple = (index: number) => {
    setExpandedPrinciple(expandedPrinciple === index ? null : index);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 60) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8">
      <header className="max-w-4xl mx-auto mb-10 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent mb-4">
          University AI Policy Analyzer
        </h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">
          Evaluate university policies against key ethical AI principles using
          proper agentic frameworks.
        </p>
      </header>

      <main className="max-w-3xl mx-auto space-y-10">
        {/* Input Section */}
        <section className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 border border-slate-100">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-800 border-b border-slate-100 pb-4">
            <Upload className="w-5 h-5 text-amber-500" />
            Upload Policy Document
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                University Name
              </label>
              <input
                type="text"
                value={universityName}
                onChange={(e) => setUniversityName(e.target.value)}
                placeholder="e.g. Stanford University"
                className="w-full px-5 py-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 outline-none transition-all font-medium"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Policy Document (PDF)
              </label>
              <div
                className={clsx(
                  "relative border-2 border-dashed rounded-xl p-10 transition-all text-center cursor-pointer group",
                  file
                    ? "border-amber-500 bg-amber-50"
                    : "border-slate-300 hover:border-amber-400 hover:bg-slate-50",
                )}
              >
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center gap-4">
                  {file ? (
                    <>
                      <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shadow-sm">
                        <FileText className="w-8 h-8" />
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-slate-800 text-lg truncate max-w-[300px]">
                          {file.name}
                        </p>
                        <p className="text-slate-500 font-medium">
                          {(file.size / 1024).toFixed(0)} KB
                        </p>
                      </div>
                      <button
                        type="button"
                        className="px-4 py-2 bg-white border border-red-200 text-red-500 rounded-full text-sm font-semibold hover:bg-red-50 hover:border-red-300 transition-colors z-10 relative"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setFile(null);
                        }}
                      >
                        Remove File
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 rounded-full bg-slate-100 group-hover:bg-amber-100 transition-colors flex items-center justify-center text-slate-400 group-hover:text-amber-500">
                        <Upload className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <span className="block text-slate-700 font-bold text-lg">
                          Click to upload PDF
                        </span>
                        <span className="block text-sm text-slate-400">
                          or drag and drop file here
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!file || !universityName || loading}
              className={clsx(
                "w-full py-5 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all transform active:scale-[0.99] shadow-lg",
                !file || !universityName || loading
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed shadow-none"
                  : "bg-gradient-to-r from-amber-500 to-orange-600 hover:to-orange-500 text-white shadow-amber-500/30 hover:shadow-amber-500/40",
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Analyzing Policy...
                </>
              ) : (
                <>
                  <Play className="w-6 h-6 fill-current" />
                  Analyze Policy
                </>
              )}
            </button>
          </form>
        </section>

        {/* Results Section */}
        <section className="scroll-mt-10">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-3xl p-8 flex items-start gap-4 animate-in fade-in slide-in-from-bottom-2">
              <div className="bg-red-100 p-3 rounded-full flex-shrink-0">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-red-900">
                  Analysis Failed
                </h3>
                <p className="text-red-700 mt-2 leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {loading && (
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-16 text-center border border-slate-100 flex flex-col items-center justify-center animate-pulse">
              <div className="relative mb-8">
                <div className="w-24 h-24 border-4 border-slate-100 border-t-amber-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="w-10 h-10 text-amber-500 animate-pulse" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-800">
                Processing Document
              </h3>
              <p className="text-slate-500 mt-3 text-lg max-w-md mx-auto">
                Extracting text, analyzing against ethical frameworks, and
                generating report...
              </p>
            </div>
          )}

          {!loading && result && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
              {/* Overall Score Card */}
              <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-10 border border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-amber-50 rounded-full -mr-32 -mt-32 opacity-50 blur-3xl"></div>

                <div className="flex flex-col items-center text-center relative z-10">
                  <div className="mb-6">
                    <h2 className="text-3xl font-bold text-slate-900">
                      {result.universityName}
                    </h2>
                    <p className="text-slate-500 font-medium text-lg">
                      Policy Ethical Assessment
                    </p>
                  </div>

                  <div className="relative mb-8">
                    {/* Gauge SVG */}
                    <div className="w-48 h-48 relative">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="96"
                          cy="96"
                          r="88"
                          stroke="currentColor"
                          strokeWidth="16"
                          fill="transparent"
                          className="text-slate-100"
                        />
                        <circle
                          cx="96"
                          cy="96"
                          r="88"
                          stroke="currentColor"
                          strokeWidth="16"
                          fill="transparent"
                          strokeDasharray={552}
                          strokeDashoffset={
                            552 - (552 * (result.overall_score || 0)) / 100
                          }
                          strokeLinecap="round"
                          className={clsx(
                            "transition-all duration-1000 ease-out",
                            result.overall_score >= 80
                              ? "text-green-500"
                              : result.overall_score >= 60
                                ? "text-amber-500"
                                : "text-red-500",
                          )}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-5xl font-bold text-slate-800">
                          {result.overall_score}
                        </span>
                        <span className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">
                          Score
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="max-w-2xl mx-auto bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <p className="text-slate-700 leading-relaxed text-lg">
                      {result.overall_summary}
                    </p>
                  </div>
                </div>
              </div>

              {/* Detailed Principles */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                  <div className="w-2 h-8 bg-amber-500 rounded-full"></div>
                  Detailed Analysis
                </h3>

                {result.analysis?.map((item, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all hover:shadow-md hover:border-amber-200"
                  >
                    <button
                      onClick={() => togglePrinciple(index)}
                      className="w-full flex items-center justify-between p-6 md:p-8 text-left group"
                    >
                      <div className="flex items-center gap-6">
                        <div
                          className={clsx(
                            "w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm transition-colors",
                            getScoreColor(item.score),
                            "group-hover:scale-110 duration-300",
                          )}
                        >
                          {getPrincipleIcon(item.principle)}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-xl text-slate-800 group-hover:text-amber-600 transition-colors">
                            {item.principle}
                          </h4>
                          <div className="flex items-center gap-3 mt-2">
                            <div className="w-32 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={clsx(
                                  "h-full rounded-full transition-all duration-1000",
                                  getProgressColor(item.score),
                                )}
                                style={{ width: `${item.score}%` }}
                              ></div>
                            </div>
                            <span
                              className={clsx(
                                "text-sm font-bold",
                                item.score >= 80
                                  ? "text-green-600"
                                  : item.score >= 60
                                    ? "text-amber-600"
                                    : "text-red-600",
                              )}
                            >
                              {item.score}/100
                            </span>
                          </div>
                        </div>
                      </div>
                      <div
                        className={clsx(
                          "w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center transition-transform duration-300",
                          expandedPrinciple === index
                            ? "rotate-180 bg-amber-50 text-amber-600"
                            : "text-slate-400 group-hover:bg-slate-100",
                        )}
                      >
                        <ChevronDown className="w-6 h-6" />
                      </div>
                    </button>

                    {expandedPrinciple === index && (
                      <div className="px-8 pb-8 pt-2 border-t border-slate-100 bg-slate-50/50 animate-in slide-in-from-top-4">
                        <div className="space-y-8">
                          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
                            <p className="text-slate-700 text-lg leading-relaxed italic relative z-10">
                              "{item.summary}"
                            </p>
                          </div>

                          <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-xl border border-green-100 shadow-sm">
                              <h5 className="font-bold text-green-700 flex items-center gap-2 mb-4 text-lg border-b border-green-50 pb-2">
                                <CheckCircle className="w-5 h-5" /> Strengths
                              </h5>
                              <ul className="space-y-3">
                                {item.strengths.map((str, idx) => (
                                  <li
                                    key={idx}
                                    className="text-slate-700 flex items-start gap-3"
                                  >
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0"></div>
                                    <span className="leading-relaxed">
                                      {str}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="bg-white p-6 rounded-xl border border-red-100 shadow-sm">
                              <h5 className="font-bold text-red-700 flex items-center gap-2 mb-4 text-lg border-b border-red-50 pb-2">
                                <AlertCircle className="w-5 h-5" /> Weaknesses
                              </h5>
                              <ul className="space-y-3">
                                {item.weaknesses.map((wk, idx) => (
                                  <li
                                    key={idx}
                                    className="text-slate-700 flex items-start gap-3"
                                  >
                                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 flex-shrink-0"></div>
                                    <span className="leading-relaxed">
                                      {wk}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {item.opportunities &&
                            item.opportunities.length > 0 && (
                              <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 shadow-sm">
                                <h5 className="font-bold text-blue-700 flex items-center gap-2 mb-4 text-lg">
                                  <FileText className="w-5 h-5" /> Opportunities
                                  for Improvement
                                </h5>
                                <div className="grid md:grid-cols-2 gap-4">
                                  {item.opportunities.map((opp, idx) => (
                                    <div
                                      key={idx}
                                      className="bg-white p-4 rounded-lg border border-blue-100 flex items-start gap-3"
                                    >
                                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
                                      <span className="text-slate-700 leading-relaxed">
                                        {opp}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
