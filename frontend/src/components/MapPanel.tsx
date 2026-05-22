import { MapPin } from 'lucide-react';
import type { Driver, Order } from '../types';

interface MapPanelProps {
  drivers: Driver[];
  orders: Order[];
}

interface Bounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

function calcBounds(drivers: Driver[], orders: Order[]): Bounds {
  const lats = [
    ...drivers.map((d) => d.coordinates.lat),
    ...orders.map((o) => o.delivery_coordinates.lat),
    ...orders.map((o) => o.pickup_coordinates.lat),
  ];
  const lngs = [
    ...drivers.map((d) => d.coordinates.lng),
    ...orders.map((o) => o.delivery_coordinates.lng),
    ...orders.map((o) => o.pickup_coordinates.lng),
  ];
  return {
    minLat: Math.min(...lats),
    maxLat: Math.max(...lats),
    minLng: Math.min(...lngs),
    maxLng: Math.max(...lngs),
  };
}

function toPos(lat: number, lng: number, bounds: Bounds, pad = 0.18) {
  const latRange = bounds.maxLat - bounds.minLat || 0.01;
  const lngRange = bounds.maxLng - bounds.minLng || 0.01;
  const x = pad + (1 - 2 * pad) * ((lng - bounds.minLng) / lngRange);
  const y = pad + (1 - 2 * pad) * ((bounds.maxLat - lat) / latRange);
  return { x: x * 100, y: y * 100 };
}

function driverInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function MapPanel({ drivers, orders }: MapPanelProps) {
  const bounds = calcBounds(drivers, orders);

  return (
    <div className="flex-1 relative bg-slate-950 overflow-hidden">
      {/* Grid background */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Neighborhood labels */}
      <div className="absolute top-4 left-4 text-slate-700 text-xs font-medium select-none">
        SoMa District
      </div>
      <div className="absolute top-4 right-4 text-slate-700 text-xs font-medium select-none">
        Financial District
      </div>
      <div className="absolute bottom-10 left-4 text-slate-700 text-xs font-medium select-none">
        Mission District
      </div>

      {/* SVG connection lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {drivers.map((driver) => {
          const order = orders.find((o) => o.id === driver.assigned_order_id);
          if (!order) return null;
          const dPos = toPos(driver.coordinates.lat, driver.coordinates.lng, bounds);
          const oPos = toPos(
            order.delivery_coordinates.lat,
            order.delivery_coordinates.lng,
            bounds,
          );
          return (
            <line
              key={driver.id}
              x1={`${dPos.x}%`}
              y1={`${dPos.y}%`}
              x2={`${oPos.x}%`}
              y2={`${oPos.y}%`}
              stroke={driver.status === 'exception' ? '#f43f5e' : '#6366f1'}
              strokeWidth="1.5"
              strokeDasharray={driver.status === 'exception' ? '5,5' : '3,3'}
              opacity={driver.status === 'exception' ? '0.8' : '0.4'}
            />
          );
        })}
      </svg>

      {/* Order destination markers */}
      {orders.map((order) => {
        const pos = toPos(
          order.delivery_coordinates.lat,
          order.delivery_coordinates.lng,
          bounds,
        );
        const isException = order.status === 'exception';
        return (
          <div
            key={order.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          >
            <div
              className={`w-7 h-7 rounded-sm rotate-45 flex items-center justify-center shadow-lg ${
                isException
                  ? 'bg-rose-500/20 border border-rose-500/50'
                  : 'bg-indigo-500/20 border border-indigo-500/40'
              }`}
            >
              <MapPin
                className={`w-3 h-3 -rotate-45 ${isException ? 'text-rose-400' : 'text-indigo-400'}`}
              />
            </div>
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              <div className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 whitespace-nowrap shadow-xl">
                <p className="font-mono text-indigo-400">{order.id}</p>
                <p className="text-slate-400">{order.customer_name}</p>
              </div>
            </div>
          </div>
        );
      })}

      {/* Driver markers */}
      {drivers.map((driver) => {
        const pos = toPos(driver.coordinates.lat, driver.coordinates.lng, bounds);
        const isException = driver.status === 'exception';
        return (
          <div
            key={driver.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          >
            {isException && (
              <div className="absolute inset-0 rounded-full bg-rose-500/30 animate-ping scale-150" />
            )}
            <div
              className={`relative w-11 h-11 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-lg border-2 cursor-pointer transition-transform hover:scale-110 ${
                isException
                  ? 'bg-rose-600 border-rose-400 ring-2 ring-rose-500/30'
                  : 'bg-indigo-600 border-indigo-400'
              }`}
            >
              {driverInitials(driver.name)}
            </div>
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              <div className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 whitespace-nowrap shadow-xl">
                <p className="font-medium text-slate-100">{driver.name}</p>
                <p className="text-slate-400">{driver.vehicle}</p>
                <p
                  className={`font-medium mt-0.5 capitalize ${isException ? 'text-rose-400' : 'text-emerald-400'}`}
                >
                  {isException ? 'Exception — offline' : 'Active'}
                </p>
              </div>
            </div>
          </div>
        );
      })}

      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-slate-900/80 backdrop-blur-sm border border-slate-800 rounded-xl p-3 space-y-1.5">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">
          Legend
        </p>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <div className="w-4 h-4 rounded-full bg-indigo-600 border-2 border-indigo-400" />
          Active driver
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <div className="w-4 h-4 rounded-full bg-rose-600 border-2 border-rose-400" />
          Exception
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <div className="w-3.5 h-3.5 rounded-sm rotate-45 bg-indigo-500/30 border border-indigo-500/50" />
          Destination
        </div>
      </div>

      {/* Coordinates watermark */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-slate-800 select-none">
        San Francisco, CA · 37.77°N 122.42°W
      </div>
    </div>
  );
}
