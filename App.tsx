
import React, { useState, useCallback } from 'react';
import { 
  Sparkles, 
  Layers, 
  Image as ImageIcon, 
  Type, 
  Send, 
  Download, 
  RefreshCcw,
  ArrowLeft,
  Youtube,
  AlertCircle,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { ThumbnailConfig, GenerationState, AppStep } from './types';
import FileUpload from './components/FileUpload';
import { geminiService } from './services/geminiService';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.SETUP);
  const [config, setConfig] = useState<ThumbnailConfig>({
    title: '',
    headshot: null,
    background: null,
    style: 'Vibrant & Professional'
  });
  
  const [state, setState] = useState<GenerationState>({
    isGenerating: false,
    resultUrl: null,
    error: null,
    history: []
  });

  const [editPrompt, setEditPrompt] = useState('');

  const handleGenerate = async () => {
    if (!config.title || !config.headshot) {
      setState(prev => ({ ...prev, error: 'Please provide a title and a headshot photo.' }));
      return;
    }

    setState(prev => ({ ...prev, isGenerating: true, error: null }));
    try {
      const result = await geminiService.generateThumbnail(
        config.title,
        config.headshot,
        config.background
      );
      setState(prev => ({ ...prev, resultUrl: result, isGenerating: false }));
      setStep(AppStep.PREVIEW);
    } catch (err) {
      setState(prev => ({ 
        ...prev, 
        isGenerating: false, 
        error: 'Oops! Something went wrong while generating. Please try again.' 
      }));
      console.error(err);
    }
  };

  const handleEdit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!editPrompt.trim() || !state.resultUrl) return;

    setState(prev => ({ ...prev, isGenerating: true, error: null }));
    try {
      const result = await geminiService.editThumbnail(state.resultUrl, editPrompt);
      setState(prev => ({ 
        ...prev, 
        resultUrl: result, 
        isGenerating: false,
        history: [...prev.history, editPrompt]
      }));
      setEditPrompt('');
    } catch (err) {
      setState(prev => ({ 
        ...prev, 
        isGenerating: false, 
        error: 'Failed to apply your edit. Try a different prompt.' 
      }));
    }
  };

  const downloadImage = () => {
    if (!state.resultUrl) return;
    const link = document.createElement('a');
    link.href = state.resultUrl;
    link.download = `thumbnail-${Date.now()}.png`;
    link.click();
  };

  const reset = () => {
    setStep(AppStep.SETUP);
    setState({
      isGenerating: false,
      resultUrl: null,
      error: null,
      history: []
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-red-600 p-1.5 rounded-lg shadow-lg shadow-red-900/20">
              <Youtube className="text-white" size={24} />
            </div>
            <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              AI Thumbnails <span className="text-red-500">Maker</span>
            </h1>
          </div>
          
          {step === AppStep.PREVIEW && (
            <button 
              onClick={reset}
              className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={16} />
              Start New
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {step === AppStep.SETUP ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Form Section */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">Design your thumbnail</h2>
                <p className="text-slate-400">Fill in the details to generate your professional video visual.</p>
              </div>

              <div className="space-y-6 bg-slate-900/50 border border-slate-800 p-6 rounded-2xl">
                {/* Title Input */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-300 flex items-center gap-2">
                    <Type size={16} className="text-red-500" />
                    Video Title <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="text" 
                    value={config.title}
                    onChange={(e) => setConfig({ ...config, title: e.target.value })}
                    placeholder="e.g., 10 Secrets to Passive Income"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>

                {/* File Uploads */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FileUpload 
                    label="YouTuber Headshot"
                    required
                    onFileSelect={(val) => setConfig({ ...config, headshot: val })}
                    value={config.headshot}
                    placeholder="Clear photo of your face"
                  />
                  <FileUpload 
                    label="Background (Optional)"
                    onFileSelect={(val) => setConfig({ ...config, background: val })}
                    value={config.background}
                    placeholder="Custom background scene"
                  />
                </div>

                {/* Style Select */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-300">Style Theme</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Vibrant & Professional', 'Dark & Cinematic', 'Minimalist Clean', 'Gaming Energy'].map((s) => (
                      <button
                        key={s}
                        onClick={() => setConfig({ ...config, style: s })}
                        className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all ${
                          config.style === s 
                            ? 'bg-indigo-600 border-indigo-500 text-white' 
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {state.error && (
                  <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm">
                    <AlertCircle size={16} />
                    {state.error}
                  </div>
                )}

                <button 
                  onClick={handleGenerate}
                  disabled={state.isGenerating || !config.title || !config.headshot}
                  className="w-full py-4 bg-red-600 hover:bg-red-700 disabled:bg-slate-800 disabled:text-slate-500 rounded-xl font-bold flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] shadow-lg shadow-red-900/20"
                >
                  {state.isGenerating ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      Analyzing & Designing...
                    </>
                  ) : (
                    <>
                      <Sparkles size={20} />
                      Generate Thumbnail
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Preview Section */}
            <div className="lg:col-span-7 flex flex-col items-center justify-center space-y-6">
              <div className="w-full aspect-video bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex items-center justify-center relative group">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500/5 via-transparent to-transparent"></div>
                
                {state.isGenerating ? (
                  <div className="flex flex-col items-center gap-4 text-center p-8">
                    <div className="relative">
                      <Loader2 size={48} className="text-red-600 animate-spin" />
                      <div className="absolute inset-0 blur-xl bg-red-600/30"></div>
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-xl">Creating Magic</p>
                      <p className="text-slate-400 text-sm max-w-xs">Using Gemini 2.5 Flash to composite your face, text, and vibrant lighting...</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4 text-slate-500 p-8 text-center">
                    <Layers size={48} className="opacity-20" />
                    <p className="max-w-[280px]">Your professional thumbnail will appear here once generated.</p>
                  </div>
                )}
              </div>
              
              <div className="flex gap-8 items-center text-slate-500 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-green-500" />
                  1280x720 Optimized
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-green-500" />
                  CTR Boost Ready
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-green-500" />
                  16:9 Aspect Ratio
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Generated Result Container */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <ImageIcon className="text-indigo-400" />
                  Final Result
                </h2>
                <div className="flex gap-2">
                   <button 
                    onClick={downloadImage}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center gap-2 text-sm font-semibold transition-all"
                  >
                    <Download size={18} />
                    Download PNG
                  </button>
                  <button 
                    onClick={handleGenerate}
                    disabled={state.isGenerating}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-2 text-sm font-semibold transition-all disabled:opacity-50"
                  >
                    <RefreshCcw size={18} className={state.isGenerating ? 'animate-spin' : ''} />
                    Regenerate
                  </button>
                </div>
              </div>

              <div className="relative group rounded-3xl overflow-hidden shadow-2xl shadow-indigo-900/20 border border-slate-800 bg-slate-900">
                {state.resultUrl && (
                  <img 
                    src={state.resultUrl} 
                    alt="Generated Thumbnail" 
                    className={`w-full h-auto transition-opacity duration-500 ${state.isGenerating ? 'opacity-50' : 'opacity-100'}`}
                  />
                )}
                
                {state.isGenerating && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 className="animate-spin text-white" size={40} />
                      <p className="text-white font-bold tracking-widest uppercase text-xs">Processing Edit...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* AI Refining Tool */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={20} className="text-indigo-400" />
                <h3 className="font-bold text-lg">AI Edit Refinement</h3>
                <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase rounded border border-indigo-500/20">Beta</span>
              </div>
              
              <p className="text-sm text-slate-400 mb-6">
                Not quite right? Ask the AI to tweak the image. Try <span className="text-indigo-300">"Make the text red"</span>, <span className="text-indigo-300">"Add more contrast"</span>, or <span className="text-indigo-300">"Blur the background more"</span>.
              </p>

              <form onSubmit={handleEdit} className="relative">
                <input 
                  type="text" 
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  placeholder="Describe your changes..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-5 pr-14 py-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
                <button 
                  type="submit"
                  disabled={state.isGenerating || !editPrompt.trim()}
                  className="absolute right-2 top-2 bottom-2 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 rounded-lg text-white transition-all flex items-center justify-center"
                >
                  <Send size={18} />
                </button>
              </form>

              {state.history.length > 0 && (
                <div className="mt-6 space-y-2">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Applied Edits</p>
                  <div className="flex flex-wrap gap-2">
                    {state.history.map((h, i) => (
                      <span key={i} className="px-3 py-1 bg-slate-800 border border-slate-700 rounded-full text-xs text-slate-300 flex items-center gap-2">
                        <CheckCircle2 size={12} className="text-indigo-400" />
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm">
            © 2024 AI Thumbnail Maker Pro. Powered by Gemini 2.5 Flash.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
