import { Activity, RefreshCw, Zap } from 'lucide-react';

interface HeaderProps {
  onReset: () => void;
  isConnected: boolean;
}

export default function Header({ onReset, isConnected }: HeaderProps) {
  return (
    <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center px-6 shrink-0 z-10">
      <div className="flex items-center gap-2 mr-8">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Zap className="w-4 h-4 text-white fill-white" />
        </div>
        <span className="text-slate-100 font-semibold tracking-tight">Nash</span>
        <span className="text-slate-500 text-sm font-medium">Logistics OS</span>
      </div>

      <div className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700">
        <Activity className="w-3 h-3 text-emerald-400" />
        <span className="text-slate-300">San Francisco Fleet</span>
      </div>

      <div className="ml-4 flex items-center gap-1.5">
        <span
          className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-rose-500'}`}
        />
        <span className="text-xs text-slate-500">{isConnected ? 'Live' : 'Offline'}</span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <span className="text-xs text-slate-600 hidden sm:block">
          Demo · Trigger an exception to see the AI agent in action
        </span>
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>
    </header>
  );
}
