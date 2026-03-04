import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  History as HistoryIcon, 
  QrCode, 
  Copy, 
  ExternalLink, 
  Share2, 
  Trash2, 
  X, 
  Zap, 
  ZapOff,
  Check,
  ChevronLeft,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import { QRCodeSVG } from 'qrcode.react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utilities ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface ScanResult {
  id: string;
  text: string;
  timestamp: number;
  type: string;
}

// --- Components ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'scan' | 'history' | 'generate'>('scan');
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('qr_scanner_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // Save history to localStorage
  const saveToHistory = (text: string) => {
    const newResult: ScanResult = {
      id: Math.random().toString(36).substr(2, 9),
      text,
      timestamp: Date.now(),
      type: 'scan'
    };
    
    const updatedHistory = [newResult, ...history].slice(0, 10);
    setHistory(updatedHistory);
    localStorage.setItem('qr_scanner_history', JSON.stringify(updatedHistory));
    setLastResult(newResult);
    setShowResultModal(true);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('qr_scanner_history');
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-zinc-200 px-4 py-4">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
            <div className="bg-emerald-500 p-1.5 rounded-lg">
              <QrCode className="w-5 h-5 text-white" />
            </div>
            Scanner Test App
          </h1>
          <div className="flex gap-2">
            {activeTab === 'scan' && isScanning && (
              <button 
                onClick={() => setTorchOn(!torchOn)}
                className={cn(
                  "p-2 rounded-full transition-colors",
                  torchOn ? "bg-yellow-100 text-yellow-600" : "bg-zinc-100 text-zinc-500"
                )}
              >
                {torchOn ? <Zap className="w-5 h-5 fill-current" /> : <ZapOff className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 'scan' && (
            <motion.div 
              key="scan"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 space-y-6"
            >
              <ScannerView 
                onScanSuccess={saveToHistory} 
                isScanning={isScanning} 
                setIsScanning={setIsScanning}
                torchOn={torchOn}
                setError={setError}
              />
              
              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-sm flex items-start gap-3">
                  <div className="bg-red-100 p-1 rounded-full mt-0.5">
                    <X className="w-3 h-3" />
                  </div>
                  <p>{error}</p>
                </div>
              )}

              {!isScanning && (
                <div className="text-center space-y-4 pt-8">
                  <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Camera className="w-10 h-10" />
                  </div>
                  <h2 className="text-lg font-semibold">Ready to scan?</h2>
                  <p className="text-zinc-500 text-sm px-8">
                    Point your camera at a QR code or barcode to automatically detect and scan it.
                  </p>
                  <button 
                    onClick={() => setIsScanning(true)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-emerald-200 transition-all active:scale-[0.98]"
                  >
                    Start Scanning
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 space-y-4"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold">Recent Scans</h2>
                {history.length > 0 && (
                  <button 
                    onClick={clearHistory}
                    className="text-zinc-400 hover:text-red-500 transition-colors flex items-center gap-1 text-sm font-medium"
                  >
                    <Trash2 className="w-4 h-4" /> Clear All
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="text-center py-20 space-y-4">
                  <div className="w-16 h-16 bg-zinc-100 text-zinc-400 rounded-full flex items-center justify-center mx-auto">
                    <HistoryIcon className="w-8 h-8" />
                  </div>
                  <p className="text-zinc-500">No scan history yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <HistoryItem 
                      key={item.id} 
                      item={item} 
                      onClick={() => {
                        setLastResult(item);
                        setShowResultModal(true);
                      }} 
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'generate' && (
            <motion.div 
              key="generate"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4"
            >
              <GeneratorView />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-200 px-6 py-3 z-30">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <NavButton 
            active={activeTab === 'scan'} 
            onClick={() => setActiveTab('scan')} 
            icon={<Camera className="w-6 h-6" />} 
            label="Scan" 
          />
          <NavButton 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')} 
            icon={<HistoryIcon className="w-6 h-6" />} 
            label="History" 
          />
          <NavButton 
            active={activeTab === 'generate'} 
            onClick={() => setActiveTab('generate')} 
            icon={<Plus className="w-6 h-6" />} 
            label="Create" 
          />
        </div>
      </nav>

      {/* Result Modal */}
      <AnimatePresence>
        {showResultModal && lastResult && (
          <ResultModal 
            result={lastResult} 
            onClose={() => setShowResultModal(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Sub-components ---

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all",
        active ? "text-emerald-600 scale-110" : "text-zinc-400 hover:text-zinc-600"
      )}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}

function ScannerView({ 
  onScanSuccess, 
  isScanning, 
  setIsScanning, 
  torchOn,
  setError
}: { 
  onScanSuccess: (text: string) => void, 
  isScanning: boolean, 
  setIsScanning: (val: boolean) => void,
  torchOn: boolean,
  setError: (err: string | null) => void
}) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const regionId = "qr-reader";

  useEffect(() => {
    if (isScanning) {
      const html5QrCode = new Html5Qrcode(regionId);
      scannerRef.current = html5QrCode;

      const config = { fps: 10, qrbox: { width: 250, height: 250 } };

      html5QrCode.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          onScanSuccess(decodedText);
          setIsScanning(false);
          html5QrCode.stop();
        },
        () => {
          // Failure is common while scanning, ignore
        }
      ).catch(err => {
        console.error("Camera error", err);
        setError("Could not access camera. Please check permissions.");
        setIsScanning(false);
      });

      return () => {
        if (html5QrCode.isScanning) {
          html5QrCode.stop().catch(e => console.error(e));
        }
      };
    }
  }, [isScanning]);

  // Handle torch
  useEffect(() => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        // Note: applyVideoConstraints might not be supported on all browsers/devices
        // html5-qrcode doesn't have a direct torch API that works everywhere, 
        // but we can try to access the track.
        const track = scannerRef.current.getRunningTrack();
        if (track && 'applyConstraints' in track) {
          (track as any).applyConstraints({
            advanced: [{ torch: torchOn }]
          }).catch((e: any) => console.warn("Torch not supported", e));
        }
      } catch (e) {
        console.warn("Torch control error", e);
      }
    }
  }, [torchOn]);

  return (
    <div className="relative">
      <div 
        id={regionId} 
        className={cn(
          "w-full aspect-square overflow-hidden rounded-3xl bg-black border-4 border-zinc-200 transition-all",
          !isScanning && "hidden"
        )}
      />
      {isScanning && (
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
           <div className="w-64 h-64 border-2 border-emerald-500/50 rounded-2xl relative">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-lg" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-lg" />
              
              {/* Scanning Line Animation */}
              <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-0.5 bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)] z-10"
              />
           </div>
           <button 
            onClick={() => setIsScanning(false)}
            className="mt-8 bg-white/20 backdrop-blur-md text-white px-6 py-2 rounded-full text-sm font-bold pointer-events-auto hover:bg-white/30 transition-colors"
           >
             Cancel
           </button>
        </div>
      )}
    </div>
  );
}

function HistoryItem({ item, onClick }: { item: ScanResult, onClick: () => void, key?: string }) {
  const date = new Date(item.timestamp).toLocaleString([], { 
    month: 'short', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  return (
    <button 
      onClick={onClick}
      className="w-full bg-white p-4 rounded-2xl border border-zinc-200 flex items-center gap-4 text-left hover:border-emerald-200 hover:bg-emerald-50/30 transition-all active:scale-[0.99]"
    >
      <div className="bg-zinc-100 p-3 rounded-xl text-zinc-500">
        <QrCode className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold truncate text-zinc-900">{item.text}</p>
        <p className="text-xs text-zinc-400 font-medium">{date}</p>
      </div>
    </button>
  );
}

function ResultModal({ result, onClose }: { result: ScanResult, onClose: () => void, key?: string }) {
  const [copied, setCopied] = useState(false);
  const isUrl = /^https?:\/\//.test(result.text);

  const handleCopy = () => {
    navigator.clipboard.writeText(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Scanned Result',
          text: result.text,
        });
      } catch (e) {
        console.error('Share failed', e);
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        className="relative w-full max-w-md bg-white rounded-t-[2rem] sm:rounded-[2rem] overflow-hidden shadow-2xl"
      >
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">Scan Result</h3>
            <button onClick={onClose} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
              <X className="w-6 h-6 text-zinc-400" />
            </button>
          </div>

          <div className="bg-zinc-50 p-6 rounded-2xl border border-zinc-100 break-all">
            <p className="text-zinc-800 font-medium leading-relaxed">
              {result.text}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={handleCopy}
              className="flex items-center justify-center gap-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-bold py-4 rounded-2xl transition-all"
            >
              {copied ? <Check className="w-5 h-5 text-emerald-600" /> : <Copy className="w-5 h-5" />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button 
              onClick={handleShare}
              className="flex items-center justify-center gap-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-bold py-4 rounded-2xl transition-all"
            >
              <Share2 className="w-5 h-5" />
              Share
            </button>
            {isUrl && (
              <a 
                href={result.text} 
                target="_blank" 
                rel="noopener noreferrer"
                className="col-span-2 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-100 transition-all"
              >
                <ExternalLink className="w-5 h-5" />
                Open in Browser
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function GeneratorView() {
  const [text, setText] = useState('');
  const [generated, setGenerated] = useState(false);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-lg font-bold">Create QR Code</h2>
        <p className="text-sm text-zinc-500">Enter text or a URL to generate a custom QR code.</p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <textarea 
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setGenerated(false);
            }}
            placeholder="Type something here..."
            className="w-full bg-white border border-zinc-200 rounded-2xl p-4 min-h-[120px] focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all resize-none"
          />
        </div>

        <button 
          disabled={!text.trim()}
          onClick={() => setGenerated(true)}
          className="w-full bg-emerald-600 disabled:bg-zinc-200 disabled:text-zinc-400 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-100 transition-all active:scale-[0.98]"
        >
          Generate QR Code
        </button>
      </div>

      <AnimatePresence>
        {generated && text.trim() && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-8 rounded-3xl border border-zinc-200 flex flex-col items-center gap-6 shadow-sm"
          >
            <div className="p-4 bg-white rounded-2xl shadow-inner border border-zinc-50">
              <QRCodeSVG 
                value={text} 
                size={200}
                level="H"
                includeMargin={true}
              />
            </div>
            <p className="text-xs text-zinc-400 font-medium text-center px-4 truncate w-full">
              {text}
            </p>
            <button 
              onClick={() => {
                const svg = document.querySelector('svg');
                if (svg) {
                  const svgData = new XMLSerializer().serializeToString(svg);
                  const canvas = document.createElement("canvas");
                  const ctx = canvas.getContext("2d");
                  const img = new Image();
                  img.onload = () => {
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx?.drawImage(img, 0, 0);
                    const pngFile = canvas.toDataURL("image/png");
                    const downloadLink = document.createElement("a");
                    downloadLink.download = "qrcode.png";
                    downloadLink.href = pngFile;
                    downloadLink.click();
                  };
                  img.src = "data:image/svg+xml;base64," + btoa(svgData);
                }
              }}
              className="flex items-center gap-2 text-emerald-600 font-bold text-sm hover:bg-emerald-50 px-4 py-2 rounded-full transition-colors"
            >
              <Copy className="w-4 h-4" /> Save to Device
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
