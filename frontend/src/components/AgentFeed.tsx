import { Bot, Loader2, Zap, Radio } from 'lucide-react';
import EventCard from './EventCard';
import type { ExceptionEvent, Driver, Order } from '../types';

interface AgentFeedProps {
  events: ExceptionEvent[];
  drivers: Driver[];
  orders: Order[];
  isTriggering: boolean;
  onTrigger: () => void;
  onResolve: (eventId: string, action: 'approved' | 'rejected') => void;
}

function ThinkingCard() {
  return (
    <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4 animate-fade-in">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center">
          <Bot className="w-4 h-4 text-indigo-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-indigo-300">Nash AI is analyzing...</p>
          <p className="text-xs text-slate-500">Triage agent activated</p>
        </div>
        <Loader2 className="w-4 h-4 text-indigo-400 animate-spin ml-auto" />
      </div>
      <div className="space-y-2">
        {[
          'Detecting exception location...',
          'Scanning available drivers...',
          'Calculating optimal reassignment...',
        ].map((step, i) => (
          <div key={step} className="flex items-center gap-2">
            <div
              className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"
              style={{ animationDelay: `${i * 0.3}s` }}
            />
            <span className="text-xs text-slate-400">{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AgentFeed({
  events,
  drivers,
  orders,
  isTriggering,
  onTrigger,
  onResolve,
}: AgentFeedProps) {
  const hasPending = events.some((e) => e.status === 'pending');
  const canTrigger = !isTriggering && !hasPending;

  return (
    <aside className="w-96 bg-slate-900 border-l border-slate-800 flex flex-col shrink-0">
      {/* Panel header */}
      <div className="px-4 py-3.5 border-b border-slate-800 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Agent Feed
            </span>
          </div>
          {events.length > 0 && (
            <span className="text-xs text-slate-600">{events.length} event(s)</span>
          )}
        </div>
      </div>

      {/* Trigger button */}
      <div className="p-4 border-b border-slate-800 shrink-0">
        <button
          onClick={onTrigger}
          disabled={!canTrigger}
          className={`w-full flex items-center justify-center gap-2.5 py-3 rounded-xl font-semibold text-sm transition-all ${
            canTrigger
              ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 active:scale-[0.98]'
              : 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700'
          }`}
        >
          {isTriggering ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              AI is processing...
            </>
          ) : hasPending ? (
            <>
              <Zap className="w-4 h-4" />
              Awaiting operator decision
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Simulate Exception
            </>
          )}
        </button>
        <p className="text-xs text-slate-600 text-center mt-2">
          Triggers: Marcus Johnson · Flat tire · ORD-1001
        </p>
      </div>

      {/* Events list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {isTriggering && <ThinkingCard />}

        {events.length === 0 && !isTriggering && (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-3">
              <Bot className="w-5 h-5 text-slate-600" />
            </div>
            <p className="text-sm font-medium text-slate-500 mb-1">No exceptions yet</p>
            <p className="text-xs text-slate-700 max-w-[200px]">
              Click "Simulate Exception" to trigger the AI triage agent
            </p>
          </div>
        )}

        {events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            drivers={drivers}
            orders={orders}
            onResolve={onResolve}
          />
        ))}
      </div>
    </aside>
  );
}
