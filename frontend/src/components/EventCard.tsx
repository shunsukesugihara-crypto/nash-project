import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Brain,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import type { ExceptionEvent, Driver, Order } from '../types';

interface EventCardProps {
  event: ExceptionEvent;
  drivers: Driver[];
  orders: Order[];
  onResolve: (eventId: string, action: 'approved' | 'rejected') => void;
}

const EXCEPTION_LABELS: Record<string, string> = {
  flat_tire: 'Flat Tire',
  vehicle_breakdown: 'Vehicle Breakdown',
  route_closure: 'Route Closure',
  driver_illness: 'Driver Illness',
  traffic_delay: 'Traffic Delay',
};

function ConfidenceBar({ score }: { score: number }) {
  const color =
    score >= 85
      ? 'bg-emerald-500'
      : score >= 70
        ? 'bg-sky-500'
        : score >= 50
          ? 'bg-amber-500'
          : 'bg-rose-500';
  const label =
    score >= 85 ? 'High' : score >= 70 ? 'Good' : score >= 50 ? 'Moderate' : 'Low';

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={`text-sm font-semibold tabular-nums ${color.replace('bg-', 'text-')}`}>
        {score}%
      </span>
      <span className="text-xs text-slate-500">{label}</span>
    </div>
  );
}

export default function EventCard({ event, drivers, orders, onResolve }: EventCardProps) {
  const [expanded, setExpanded] = useState(false);

  const driver = drivers.find((d) => d.id === event.driver_id);
  const order = orders.find((o) => o.id === event.order_id);
  const ar = event.agent_response;

  const isPending = event.status === 'pending';
  const isApproved = event.status === 'approved';

  const timestamp = new Date(event.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className={`rounded-xl border overflow-hidden transition-all animate-fade-in ${
        isPending
          ? 'border-rose-500/40 bg-rose-500/5'
          : isApproved
            ? 'border-emerald-500/30 bg-emerald-500/5 opacity-80'
            : 'border-slate-700 bg-slate-800/40 opacity-70'
      }`}
    >
      {/* Header */}
      <div className="px-4 py-3 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
              isPending ? 'bg-rose-500/20' : isApproved ? 'bg-emerald-500/20' : 'bg-slate-700'
            }`}
          >
            <AlertTriangle
              className={`w-3.5 h-3.5 ${
                isPending ? 'text-rose-400' : isApproved ? 'text-emerald-400' : 'text-slate-500'
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-md px-1.5 py-0.5">
                {EXCEPTION_LABELS[event.exception_type] ?? event.exception_type}
              </span>
              {!isPending && (
                <span
                  className={`text-xs font-semibold px-1.5 py-0.5 rounded-md border ${
                    isApproved
                      ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                      : 'text-slate-400 bg-slate-700/50 border-slate-600'
                  }`}
                >
                  {isApproved ? 'Approved' : 'Overridden'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{timestamp}</p>
          </div>
        </div>
      </div>

      {/* Affected entities */}
      <div className="px-4 pb-3 flex gap-3">
        {driver && (
          <div className="flex-1 bg-slate-800/60 rounded-lg p-2.5 border border-slate-700/50">
            <p className="text-xs text-slate-500 mb-0.5">Driver</p>
            <p className="text-sm font-medium text-slate-200">{driver.name}</p>
            <p className="text-xs text-slate-600 truncate">{driver.vehicle}</p>
          </div>
        )}
        {order && (
          <div className="flex-1 bg-slate-800/60 rounded-lg p-2.5 border border-slate-700/50">
            <p className="text-xs text-slate-500 mb-0.5">Order</p>
            <p className="text-sm font-medium text-slate-200">{order.id}</p>
            <p className="text-xs text-slate-600 truncate">{order.customer_name}</p>
          </div>
        )}
      </div>

      {/* AI Recommendation */}
      {ar && (
        <div className="mx-3 mb-3 rounded-xl bg-slate-900 border border-slate-700/70 overflow-hidden">
          <div className="px-3.5 pt-3 pb-2 border-b border-slate-700/50 flex items-center gap-2">
            <Brain className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-xs font-semibold text-indigo-400">Nash AI Recommendation</span>
          </div>

          <div className="p-3.5 space-y-3">
            {/* Recommended action */}
            <div>
              <p className="text-xs text-slate-500 mb-1">Recommended Action</p>
              <p className="text-sm font-semibold text-slate-100">{ar.recommended_action}</p>
            </div>

            {/* Reasoning */}
            <div>
              <p className="text-xs text-slate-500 mb-1">Reasoning</p>
              <p className="text-sm text-slate-300 leading-relaxed">{ar.reasoning}</p>
            </div>

            {/* Metrics row */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-800/60 rounded-lg p-2.5 border border-slate-700/50">
                <div className="flex items-center gap-1.5 mb-1">
                  <ShieldCheck className="w-3 h-3 text-slate-500" />
                  <span className="text-xs text-slate-500">Confidence</span>
                </div>
                <ConfidenceBar score={ar.confidence_score} />
              </div>
              <div className="bg-slate-800/60 rounded-lg p-2.5 border border-slate-700/50">
                <div className="flex items-center gap-1.5 mb-1">
                  <Clock className="w-3 h-3 text-slate-500" />
                  <span className="text-xs text-slate-500">Added Delay</span>
                </div>
                <p className="text-sm font-semibold text-amber-400">
                  +{ar.estimated_delay_minutes} min
                </p>
              </div>
            </div>

            {/* Expandable detail */}
            <button
              onClick={() => setExpanded((v) => !v)}
              className="w-full flex items-center justify-between text-xs text-indigo-400 hover:text-indigo-300 py-1 transition-colors"
            >
              <span>Why did the AI choose this?</span>
              {expanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {expanded && (
              <div className="space-y-3 animate-fade-in">
                {ar.alternative_actions.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Alternatives Considered
                    </p>
                    <div className="space-y-2">
                      {ar.alternative_actions.map((alt, i) => (
                        <div
                          key={i}
                          className="bg-slate-800/40 rounded-lg p-2.5 border border-slate-700/40"
                        >
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <p className="text-xs font-medium text-slate-300">{alt.action}</p>
                            <span className="text-xs text-amber-400 shrink-0 font-medium">
                              +{alt.estimated_delay_minutes}m
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">{alt.reasoning}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {ar.risk_factors.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Risk Factors
                    </p>
                    <div className="space-y-1.5">
                      {ar.risk_factors.map((risk, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <AlertCircle className="w-3 h-3 text-amber-500 mt-0.5 shrink-0" />
                          <p className="text-xs text-slate-400">{risk}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action buttons */}
          {isPending && (
            <div className="px-3.5 pb-3.5 flex gap-2.5">
              <button
                onClick={() => onResolve(event.id, 'approved')}
                className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl py-2.5 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve Resolution
              </button>
              <button
                onClick={() => onResolve(event.id, 'rejected')}
                className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-semibold rounded-xl py-2.5 transition-colors border border-slate-600"
              >
                <XCircle className="w-4 h-4" />
                Manual Override
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
