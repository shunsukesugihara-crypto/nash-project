import { Package, Truck, AlertTriangle, ChevronRight } from 'lucide-react';
import type { Driver, Order } from '../types';

interface LeftPanelProps {
  drivers: Driver[];
  orders: Order[];
}

const PRIORITY_STYLES: Record<string, string> = {
  urgent: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  express: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  standard: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
};

const STATUS_DOT: Record<string, string> = {
  active: 'bg-emerald-400',
  exception: 'bg-rose-500 animate-pulse',
  available: 'bg-sky-400',
  offline: 'bg-slate-600',
};

const ORDER_STATUS_STYLES: Record<string, string> = {
  in_transit: 'text-emerald-400',
  exception: 'text-rose-400',
  pending: 'text-amber-400',
  delivered: 'text-slate-500',
};

function initials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function LeftPanel({ drivers, orders }: LeftPanelProps) {
  return (
    <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col overflow-y-auto shrink-0">
      {/* Drivers */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Truck className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Drivers
            </span>
          </div>
          <span className="text-xs text-slate-600">{drivers.length} active</span>
        </div>

        <div className="space-y-2">
          {drivers.map((driver) => (
            <div
              key={driver.id}
              className={`rounded-xl p-3 border transition-all ${
                driver.status === 'exception'
                  ? 'bg-rose-500/5 border-rose-500/30'
                  : 'bg-slate-800/60 border-slate-700/50 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="relative shrink-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                      driver.status === 'exception' ? 'bg-rose-600' : 'bg-indigo-600'
                    }`}
                  >
                    {initials(driver.name)}
                  </div>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-900 ${STATUS_DOT[driver.status]}`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-medium text-slate-200 truncate">{driver.name}</p>
                    {driver.status === 'exception' && (
                      <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 truncate">{driver.vehicle}</p>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <div className="h-1.5 rounded-full bg-slate-700 w-20 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{
                        width: `${(driver.current_load / driver.capacity) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs text-slate-600">
                    {driver.current_load}/{driver.capacity}
                  </span>
                </div>
                {driver.assigned_order_id && (
                  <span className="text-xs text-slate-500 font-mono">
                    {driver.assigned_order_id}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Orders */}
      <div className="p-4 flex-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Package className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Orders
            </span>
          </div>
          <span className="text-xs text-slate-600">{orders.length} total</span>
        </div>

        <div className="space-y-2">
          {orders.map((order) => (
            <div
              key={order.id}
              className={`rounded-xl p-3 border transition-all ${
                order.status === 'exception'
                  ? 'bg-rose-500/5 border-rose-500/30'
                  : 'bg-slate-800/60 border-slate-700/50 hover:border-slate-600'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-xs font-mono text-slate-400">{order.id}</span>
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-md border font-medium capitalize ${PRIORITY_STYLES[order.priority] ?? ''}`}
                    >
                      {order.priority}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-200 truncate">
                    {order.customer_name}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{order.address}</p>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-700 shrink-0 mt-1" />
              </div>

              <div className="mt-2 flex items-center justify-between">
                <span
                  className={`text-xs font-medium capitalize ${ORDER_STATUS_STYLES[order.status]}`}
                >
                  {order.status === 'in_transit'
                    ? 'In Transit'
                    : order.status === 'exception'
                      ? '⚠ Exception'
                      : order.status}
                </span>
                <span className="text-xs text-slate-600 capitalize">{order.package_size}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
