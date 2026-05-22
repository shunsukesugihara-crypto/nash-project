import { useState, useEffect, useCallback } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import Header from './components/Header';
import LeftPanel from './components/LeftPanel';
import MapPanel from './components/MapPanel';
import AgentFeed from './components/AgentFeed';
import { fetchState, triggerException, resolveException, resetState } from './api/client';
import type { AppState, ExceptionEvent } from './types';

function LoadingScreen({ error }: { error: string | null }) {
  return (
    <div className="h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-center max-w-md px-4">
        {error ? (
          <>
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-7 h-7 text-rose-500" />
            </div>
            <h2 className="text-slate-100 font-semibold text-lg mb-2">Backend unreachable</h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">{error}</p>
            <code className="text-xs text-indigo-400 bg-slate-800 px-3 py-1.5 rounded-lg block">
              cd backend && source venv/bin/activate && uvicorn main:app --reload
            </code>
          </>
        ) : (
          <>
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
            <p className="text-slate-400 text-sm">Connecting to Nash backend...</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [appState, setAppState] = useState<AppState | null>(null);
  const [events, setEvents] = useState<ExceptionEvent[]>([]);
  const [isTriggering, setIsTriggering] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadState = useCallback(async () => {
    try {
      const s = await fetchState();
      setAppState(s);
      setEvents(s.events ?? []);
      setIsConnected(true);
      setError(null);
    } catch {
      setIsConnected(false);
      setError(
        'Could not connect to the Python backend at http://localhost:8000. ' +
          'Make sure the server is running (see start.sh or the README).',
      );
    }
  }, []);

  useEffect(() => {
    loadState();
    const id = setInterval(loadState, 12000);
    return () => clearInterval(id);
  }, [loadState]);

  const handleTrigger = async () => {
    if (!appState) return;
    setIsTriggering(true);
    try {
      const event = await triggerException({
        driver_id: 'DRV-001',
        order_id: 'ORD-1001',
        exception_type: 'flat_tire',
        description:
          'Driver reports a flat tire while carrying Order #ORD-1001. Vehicle is immobile. Driver is stranded at current GPS position and unable to continue the delivery.',
      });
      setEvents((prev) => [event, ...prev]);
      await loadState();
    } catch {
      setError('Failed to trigger exception. Is the backend running?');
    } finally {
      setIsTriggering(false);
    }
  };

  const handleResolve = async (eventId: string, action: 'approved' | 'rejected') => {
    try {
      const updated = await resolveException(eventId, action);
      setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      await loadState();
    } catch {
      setError('Failed to resolve exception.');
    }
  };

  const handleReset = async () => {
    try {
      await resetState();
      setEvents([]);
      await loadState();
    } catch {
      setError('Failed to reset.');
    }
  };

  if (!appState) {
    return <LoadingScreen error={error} />;
  }

  return (
    <div className="h-screen bg-slate-950 flex flex-col overflow-hidden">
      <Header onReset={handleReset} isConnected={isConnected} />
      <main className="flex flex-1 overflow-hidden">
        <LeftPanel drivers={appState.drivers} orders={appState.orders} />
        <MapPanel drivers={appState.drivers} orders={appState.orders} />
        <AgentFeed
          events={events}
          drivers={appState.drivers}
          orders={appState.orders}
          isTriggering={isTriggering}
          onTrigger={handleTrigger}
          onResolve={handleResolve}
        />
      </main>
    </div>
  );
}
