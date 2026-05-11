import React, { useState, useMemo } from 'react';
import { 
  TrendingDown, 
  Users, 
  Target, 
  Award, 
  Clock, 
  AlertCircle, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter,
  MoreHorizontal,
  Activity,
  History,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import metricsData from './data/metrics.json';

// --- Interfaces ---

interface MetricDefinition {
  key: string;
  label: string;
  unit: string;
  direction: 'higher_is_better' | 'lower_is_better';
  description: string;
}

interface DayMetrics {
  traffic: number;
  leads_created: number;
  leads_qualified: number;
  deals_created: number;
  deals_won: number;
  deals_lost: number;
  avg_response_time_min: number;
  avg_deal_cycle_days: number;
  stale_deals: number;
  support_tickets_opened: number;
  support_avg_resolution_hours: number;
}

interface DayData {
  date: string;
  metrics: DayMetrics;
}

interface Dataset {
  metadata: {
    start_date: string;
    end_date: string;
    days: number;
    metrics: MetricDefinition[];
  };
  days: DayData[];
}

interface MetricsDB {
  [key: string]: Dataset;
}

// --- Logic Helpers ---

const calculateDelta = (current: number, previous: number) => {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
};

const formatValue = (val: number) => {
  if (val >= 1000) return `${(val / 1000).toFixed(1)}k`;
  return val.toLocaleString();
};

// --- Components ---

const StatCard = ({ title, value, delta, unit, icon: Icon, trend }: any) => {
  const isPositive = delta > 0;
  const isGood = trend === 'higher_is_better' ? isPositive : !isPositive;
  
  return (
    <div className="bg-[#1E1E1E] border border-[#2E2E2E] p-5 rounded-xl">
      <div className="flex justify-between items-start mb-3">
        <span className="text-gray-400 text-sm font-medium">{title}</span>
        <div className="bg-[#2A2A2A] p-2 rounded-lg">
          <Icon size={18} className="text-gray-300" />
        </div>
      </div>
      <div className="flex flex-col">
        <span className="text-2xl font-bold text-white mb-1">
          {value.toLocaleString()} <span className="text-xs font-normal text-gray-500 ml-1">{unit}</span>
        </span>
        <div className={`flex items-center text-xs font-medium ${isGood ? 'text-emerald-500' : 'text-rose-500'}`}>
          {isPositive ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
          {Math.abs(delta).toFixed(1)}% vs semana anterior
        </div>
      </div>
    </div>
  );
};

const FunnelStep = ({ label, value, percentage, color }: any) => (
  <div className="flex items-center gap-4 mb-4">
    <div className="w-24 text-sm text-gray-400">{label}</div>
    <div className="flex-1 bg-[#2A2A2A] h-2 rounded-full overflow-hidden">
      <div 
        className={`h-full ${color}`} 
        style={{ width: `${percentage}%` }}
      />
    </div>
    <div className="w-20 text-right">
      <span className="text-sm font-semibold text-white">{formatValue(value)}</span>
      <span className="text-[10px] text-gray-500 ml-2">{percentage}%</span>
    </div>
  </div>
);

const App: React.FC = () => {
  const [selectedDataset, setSelectedDataset] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const data = (metricsData as unknown as MetricsDB)[selectedDataset];

  const analysis = useMemo(() => {
    const days = data.days;
    const last7 = days.slice(-7);
    const prev7 = days.slice(-14, -7);
    const last30 = days.slice(-30);

    const sumMetric = (period: DayData[], key: keyof DayMetrics) => 
      period.reduce((acc, d) => acc + (d.metrics[key] as number), 0);
    
    const avgMetric = (period: DayData[], key: keyof DayMetrics) => 
      sumMetric(period, key) / period.length;

    // KPIs
    const kpis = {
      visits: {
        current: sumMetric(last7, 'traffic'),
        prev: sumMetric(prev7, 'traffic'),
        unit: 'visitas'
      },
      leads: {
        current: sumMetric(last7, 'leads_created'),
        prev: sumMetric(prev7, 'leads_created'),
        unit: 'leads'
      },
      deals: {
        current: sumMetric(last7, 'deals_won'),
        prev: sumMetric(prev7, 'deals_won'),
        unit: 'deals'
      },
      responseTime: {
        current: avgMetric(last7, 'avg_response_time_min'),
        prev: avgMetric(prev7, 'avg_response_time_min'),
        unit: 'min'
      }
    };

    // Funnel (Last 30 days)
    const funnel = {
      visits: sumMetric(last30, 'traffic'),
      leads: sumMetric(last30, 'leads_created'),
      qualified: sumMetric(last30, 'leads_qualified'),
      deals: sumMetric(last30, 'deals_created'),
      won: sumMetric(last30, 'deals_won')
    };

    // Alerts & Focus
    const alerts = [];
    const focus = [];

    const currentResponse = kpis.responseTime.current;
    if (currentResponse > 30) {
      alerts.push({
        type: 'danger',
        message: `Tiempo de respuesta: ${currentResponse.toFixed(0)} min (alto)`,
        icon: Clock
      });
      focus.push({
        title: 'Reducir tiempo de respuesta a leads',
        desc: `Promedio actual ${currentResponse.toFixed(0)} min · Meta <30 min · Afecta directamente la conversión`,
        icon: AlertCircle,
        color: 'text-rose-500'
      });
    } else {
      alerts.push({
        type: 'success',
        message: `Tiempo de respuesta bajo control: ${currentResponse.toFixed(0)} min`,
        icon: CheckCircle2
      });
    }

    const lastStale = last7[last7.length - 1].metrics.stale_deals;
    const prevStale = prev7[prev7.length - 1].metrics.stale_deals;
    if (lastStale > 100 || lastStale > prevStale) {
      alerts.push({
        type: 'warning',
        message: `${lastStale} deals sin actividad +60 días`,
        icon: History
      });
      focus.push({
        title: `Revisar los ${lastStale} deals estancados (+60 días)`,
        desc: 'Sin actividad reciente · Riesgo de perderlos · Requieren acción esta semana',
        icon: History,
        color: 'text-amber-500'
      });
    }

    const conversionRate = (funnel.leads / funnel.visits) * 100;
    if (conversionRate < 1) {
      focus.push({
        title: 'Tráfico sube pero leads bajan',
        desc: `Conversión sitio -> lead: ${conversionRate.toFixed(2)}% · Revisar formularios o landing pages`,
        icon: TrendingDown,
        color: 'text-gray-400'
      });
    }

    return { kpis, funnel, alerts, focus, last14: days.slice(-14) };
  }, [data]);

  const chartData = analysis.last14.map(d => ({
    date: new Date(d.date).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' }),
    won: d.metrics.deals_won
  }));

  return (
    <div className="min-h-screen bg-[#121212] text-gray-100 p-8 font-sans">
      {/* Header */}
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Reporte ejecutivo de ventas</h1>
          <p className="text-gray-400 text-sm">
            {new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · Dataset activo: <span className="text-white font-semibold">{selectedDataset}</span>
          </p>
        </div>
        <div className="flex bg-[#1E1E1E] p-1 rounded-xl border border-[#2E2E2E]">
          {['A', 'B', 'C', 'D'].map((ds) => (
            <button
              key={ds}
              onClick={() => setSelectedDataset(ds as any)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                selectedDataset === ds 
                  ? 'bg-[#333] text-white shadow-lg' 
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {ds}
            </button>
          ))}
          <button className="p-2 text-gray-500">
            <MoreHorizontal size={20} />
          </button>
        </div>
      </header>

      {/* Daily Alerts */}
      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4 text-xs font-bold text-gray-500 tracking-wider uppercase">
          <AlertTriangle size={14} />
          Alertas del día
        </div>
        <div className="flex flex-wrap gap-3">
          {analysis.alerts.map((alert, i) => (
            <div 
              key={i} 
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium ${
                alert.type === 'danger' ? 'bg-rose-500/10 border-rose-500/50 text-rose-400' :
                alert.type === 'warning' ? 'bg-amber-500/10 border-amber-500/50 text-amber-400' :
                'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
              }`}
            >
              <alert.icon size={16} />
              {alert.message}
            </div>
          ))}
        </div>
      </section>

      {/* Top Row KPIs */}
      <section className="mb-10">
        <div className="text-xs font-bold text-gray-500 tracking-wider uppercase mb-4">Últimos 7 días</div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            title="Visitas al sitio" 
            value={analysis.kpis.visits.current} 
            delta={calculateDelta(analysis.kpis.visits.current, analysis.kpis.visits.prev)}
            unit=""
            icon={Users}
            trend="higher_is_better"
          />
          <StatCard 
            title="Leads creados" 
            value={analysis.kpis.leads.current} 
            delta={calculateDelta(analysis.kpis.leads.current, analysis.kpis.leads.prev)}
            unit=""
            icon={Target}
            trend="higher_is_better"
          />
          <StatCard 
            title="Deals ganados" 
            value={analysis.kpis.deals.current} 
            delta={calculateDelta(analysis.kpis.deals.current, analysis.kpis.deals.prev)}
            unit=""
            icon={Award}
            trend="higher_is_better"
          />
          <StatCard 
            title="Resp. promedio" 
            value={Math.round(analysis.kpis.responseTime.current)} 
            delta={calculateDelta(analysis.kpis.responseTime.current, analysis.kpis.responseTime.prev)}
            unit="min"
            icon={Clock}
            trend="lower_is_better"
          />
        </div>
      </section>

      {/* Middle Row Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        {/* Funnel */}
        <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <Filter size={18} className="text-gray-400" />
            <span className="text-sm font-semibold text-gray-300">Funnel — últimos 30 días</span>
          </div>
          <div className="space-y-2">
            <FunnelStep 
              label="Visitas" 
              value={analysis.funnel.visits} 
              percentage={100} 
              color="bg-blue-500" 
            />
            <FunnelStep 
              label="Leads" 
              value={analysis.funnel.leads} 
              percentage={Math.round((analysis.funnel.leads / analysis.funnel.visits) * 100)} 
              color="bg-emerald-500" 
            />
            <FunnelStep 
              label="Calificados" 
              value={analysis.funnel.qualified} 
              percentage={Math.round((analysis.funnel.qualified / analysis.funnel.leads) * 100)} 
              color="bg-purple-500" 
            />
            <FunnelStep 
              label="Deals" 
              value={analysis.funnel.deals} 
              percentage={Math.round((analysis.funnel.deals / analysis.funnel.qualified) * 100)} 
              color="bg-amber-500" 
            />
            <FunnelStep 
              label="Ganados" 
              value={analysis.funnel.won} 
              percentage={Math.round((analysis.funnel.won / analysis.funnel.deals) * 100)} 
              color="bg-green-500" 
            />
          </div>
        </div>

        {/* Chart */}
        <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <Activity size={18} className="text-gray-400" />
              <span className="text-sm font-semibold text-gray-300">Deals ganados — últimos 14 días</span>
            </div>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#666', fontSize: 10 }}
                  dy={10}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E1E1E', border: '1px solid #333', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="won" radius={[4, 4, 0, 0]}>
                  {chartData.map((_, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index >= 7 ? '#10B981' : '#3B82F6'} 
                      fillOpacity={0.8}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-6">
            <div>
              <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">Cycle promedio</div>
              <div className="text-lg font-bold text-white">
                {Math.round(data.days[data.days.length - 1].metrics.avg_deal_cycle_days)} días
              </div>
            </div>
            <div>
              <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">Stale deals</div>
              <div className="text-lg font-bold text-rose-500">
                {data.days[data.days.length - 1].metrics.stale_deals}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">Soporte hoy</div>
              <div className="text-lg font-bold text-white">
                {data.days[data.days.length - 1].metrics.support_tickets_opened}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">Win rate anual</div>
              <div className="text-lg font-bold text-white">
                {(analysis.funnel.won / analysis.funnel.deals * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Focus Area */}
      <section>
        <div className="flex items-center gap-2 mb-4 text-xs font-bold text-gray-500 tracking-wider uppercase">
          <Target size={14} />
          Dónde poner foco hoy
        </div>
        <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl overflow-hidden">
          {analysis.focus.map((item, i) => (
            <div 
              key={i} 
              className={`p-5 flex items-start gap-4 hover:bg-[#252525] transition-colors border-b border-[#2E2E2E] last:border-b-0`}
            >
              <div className={`mt-1 ${item.color}`}>
                <item.icon size={20} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-white mb-1">{item.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
              <button className="text-gray-500 hover:text-gray-300 self-center">
                <ArrowDownRight size={20} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default App;
