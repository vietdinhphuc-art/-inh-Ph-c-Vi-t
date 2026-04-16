import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  FileText, 
  Settings, 
  Sparkles, 
  Copy, 
  Download, 
  ChevronRight, 
  ChevronDown,
  Info,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { generateLessonPlan } from './services/geminiService';
import { cn } from './lib/utils';

// Default Knowledge Base Data
const DEFAULT_GDPT = "YCCĐ Sinh học 10: Trình bày được các cấp độ tổ chức sống. Phân tích được vai trò của nước trong tế bào. Mô tả được cấu trúc và chức năng của các bào quan...";
const DEFAULT_SWLO = "SWLO.BIO.10.1: Nhận biết các bào quan. SWLO.BIO.10.2: Giải thích cơ chế vận chuyển qua màng. SWLO.BIO.10.3: Thực hành làm tiêu bản tế bào.";
const DEFAULT_TEMPLATE = "Cấu trúc 5512: I. Mục tiêu (Phẩm chất, Năng lực). II. Thiết bị dạy học. III. Tiến trình dạy học (Hoạt động 1, 2, 3, 4).";

export default function App() {
  // State for Knowledge Base
  const [gdptData, setGdptData] = useState(DEFAULT_GDPT);
  const [swloData, setSwloData] = useState(DEFAULT_SWLO);
  const [templateData, setTemplateData] = useState(DEFAULT_TEMPLATE);
  
  // State for Input
  const [rawContent, setRawContent] = useState('');
  
  // State for Output
  const [result, setResult] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  
  // UI State
  const [isKbOpen, setIsKbOpen] = useState(false);
  const [activeKbTab, setActiveKbTab] = useState<'gdpt' | 'swlo' | 'template'>('gdpt');

  const handleGenerate = async () => {
    if (!rawContent.trim()) {
      setError('Vui lòng nhập nội dung bài dạy thô.');
      return;
    }

    setIsGenerating(true);
    setError('');
    setResult('');

    try {
      const output = await generateLessonPlan(rawContent, gdptData, swloData, templateData);
      setResult(output || '');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      setError(err.message || 'Đã xảy ra lỗi khi kết nối với AI.');
    } finally {
      setIsGenerating(false);
    }
  };

  const [showCopyToast, setShowCopyToast] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    setShowCopyToast(true);
    setTimeout(() => setShowCopyToast(false), 2000);
  };

  const downloadFile = () => {
    const element = document.createElement("a");
    const file = new Blob([result], {type: 'text/markdown'});
    element.href = URL.createObjectURL(file);
    element.download = "GiaoAn_SinhHoc.md";
    document.body.appendChild(element);
    element.click();
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 p-2 rounded-lg">
            <BookOpen className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">BioPlan AI</h1>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Soạn Giáo Án Thông Minh</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsKbOpen(!isKbOpen)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
              isKbOpen ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-50"
            )}
          >
            <Settings className="w-4 h-4" />
            Kiến thức nền
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar Knowledge Base */}
        <AnimatePresence>
          {isKbOpen && (
            <motion.aside 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 400, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-white border-r border-slate-200 flex flex-col overflow-hidden"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800 flex items-center gap-2">
                  <Info className="w-4 h-4 text-emerald-600" />
                  Knowledge Base
                </h2>
                <button onClick={() => setIsKbOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex border-b border-slate-100">
                {(['gdpt', 'swlo', 'template'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveKbTab(tab)}
                    className={cn(
                      "flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-colors border-b-2",
                      activeKbTab === tab 
                        ? "border-emerald-600 text-emerald-600 bg-emerald-50/30" 
                        : "border-transparent text-slate-400 hover:text-slate-600"
                    )}
                  >
                    {tab === 'gdpt' ? 'GDPT 2018' : tab === 'swlo' ? 'SWLO' : 'Mẫu 5512'}
                  </button>
                ))}
              </div>

              <div className="p-4 flex-1 overflow-y-auto">
                <p className="text-xs text-slate-500 mb-3 italic">
                  Dán dữ liệu chuẩn vào đây để AI đối chiếu khi soạn bài.
                </p>
                {activeKbTab === 'gdpt' && (
                  <textarea 
                    value={gdptData}
                    onChange={(e) => setGdptData(e.target.value)}
                    className="w-full h-full min-h-[400px] p-3 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none font-mono"
                    placeholder="Nhập YCCĐ GDPT 2018..."
                  />
                )}
                {activeKbTab === 'swlo' && (
                  <textarea 
                    value={swloData}
                    onChange={(e) => setSwloData(e.target.value)}
                    className="w-full h-full min-h-[400px] p-3 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none font-mono"
                    placeholder="Nhập chuẩn SWLO..."
                  />
                )}
                {activeKbTab === 'template' && (
                  <textarea 
                    value={templateData}
                    onChange={(e) => setTemplateData(e.target.value)}
                    className="w-full h-full min-h-[400px] p-3 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none font-mono"
                    placeholder="Nhập cấu trúc giáo án mẫu..."
                  />
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-50">
          {/* Input Section */}
          <section className="flex-1 flex flex-col p-6 overflow-hidden">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600" />
                Nội dung bài dạy thô
              </h3>
            </div>
            <div className="flex-1 relative bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              <textarea 
                value={rawContent}
                onChange={(e) => setRawContent(e.target.value)}
                className="flex-1 p-6 text-slate-700 outline-none resize-none leading-relaxed"
                placeholder="Ví dụ: Bài 10 - Tế bào nhân thực. Các ý chính: Cấu trúc nhân, ti thể, lục lạp. Hoạt động nhóm tìm hiểu chức năng..."
              />
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className={cn(
                    "flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition-all shadow-md active:scale-95",
                    isGenerating 
                      ? "bg-slate-400 cursor-not-allowed" 
                      : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200 hover:shadow-emerald-300"
                  )}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Đang phân tích...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Soạn Giáo Án
                    </>
                  )}
                </button>
              </div>
            </div>
            
            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3 text-red-600 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                {error}
              </div>
            )}
          </section>

          {/* Output Section */}
          <section className="flex-1 flex flex-col p-6 overflow-hidden border-l border-slate-200">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Kết quả Giáo án
              </h3>
              {result && (
                <div className="flex gap-2">
                  <button 
                    onClick={copyToClipboard}
                    className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                    title="Copy Markdown"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={downloadFile}
                    className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                    title="Tải xuống .md"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-y-auto p-8">
              {!result && !isGenerating && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4 opacity-60">
                  <div className="bg-slate-100 p-6 rounded-full">
                    <Sparkles className="w-12 h-12" />
                  </div>
                  <p className="text-center max-w-xs">
                    Nhập nội dung bên trái và nhấn nút để AI bắt đầu soạn giáo án cho bạn.
                  </p>
                </div>
              )}
              
              {isGenerating && (
                <div className="h-full flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
                  <p className="text-slate-500 font-medium animate-pulse">AI đang đối chiếu GDPT 2018 và SWLO...</p>
                </div>
              )}

              {result && (
                <div className="markdown-body">
                  <ReactMarkdown>{result}</ReactMarkdown>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
        <div>© 2026 BioPlan AI - EdTech Solution</div>
        <div className="flex items-center gap-4">
          <span>GDPT 2018</span>
          <span>SWLO Standard</span>
          <span>Circular 5512</span>
        </div>
      </footer>

      {/* Toast Notification */}
      <AnimatePresence>
        {showCopyToast && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-2 rounded-full text-sm font-medium shadow-xl z-50 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Đã sao chép vào bộ nhớ tạm!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
