import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import { TrendingUp, Database, HardDrive, Cpu } from 'lucide-react';

const COLORS = ['#00d4ff', '#a855f7', '#ec4899', '#10b981', '#f97316', '#ef4444'];

export function StorageChart({ tables }) {
  const schemaStorage = tables.reduce((acc, t) => {
    if (!acc[t.schema]) acc[t.schema] = 0;
    acc[t.schema] += t.bytes || 0;
    return acc;
  }, {});

  const data = Object.entries(schemaStorage)
    .map(([name, value]) => ({ name, value: Math.round(value / 1024 / 1024) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  return (
    <div className="dj-control-panel" style={{ height: '280px' }}>
      <div className="dj-control-title">
        <HardDrive size={16} />
        Storage by Schema (MB)
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} layout="vertical">
          <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 10 }} />
          <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} width={100} />
          <Tooltip 
            contentStyle={{ background: '#1a1a24', border: '1px solid #2d2d3a' }}
            labelStyle={{ color: '#00d4ff' }}
          />
          <Bar dataKey="value" fill="url(#barGradient)" radius={[0, 4, 4, 0]}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#00d4ff" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TableDistributionChart({ tables }) {
  const typeCount = tables.reduce((acc, t) => {
    const type = t.type === 'BASE TABLE' ? 'Tables' : t.type === 'VIEW' ? 'Views' : 'Events';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  const data = Object.entries(typeCount).map(([name, value]) => ({ name, value }));

  return (
    <div className="dj-control-panel" style={{ height: '280px' }}>
      <div className="dj-control-title">
        <Database size={16} />
        Object Distribution
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={40}
            outerRadius={70}
            paddingAngle={5}
            dataKey="value"
            label={({ name, value }) => `${name}: ${value}`}
            labelLine={{ stroke: '#6b7280' }}
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ background: '#1a1a24', border: '1px solid #2d2d3a' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ActivityChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    const generateData = () => {
      const now = new Date();
      return Array.from({ length: 24 }, (_, i) => ({
        hour: `${(now.getHours() - 23 + i + 24) % 24}:00`,
        queries: Math.floor(Math.random() * 500) + 100,
        inserts: Math.floor(Math.random() * 1000) + 200
      }));
    };
    setData(generateData());

    const interval = setInterval(() => {
      setData(prev => {
        const newPoint = {
          hour: `${new Date().getHours()}:00`,
          queries: Math.floor(Math.random() * 500) + 100,
          inserts: Math.floor(Math.random() * 1000) + 200
        };
        return [...prev.slice(1), newPoint];
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dj-control-panel" style={{ height: '280px' }}>
      <div className="dj-control-title">
        <TrendingUp size={16} />
        24h Activity
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="queryGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="insertGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis dataKey="hour" tick={{ fill: '#9ca3af', fontSize: 9 }} />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} />
          <Tooltip 
            contentStyle={{ background: '#1a1a24', border: '1px solid #2d2d3a' }}
          />
          <Area type="monotone" dataKey="queries" stroke="#00d4ff" fill="url(#queryGradient)" />
          <Area type="monotone" dataKey="inserts" stroke="#10b981" fill="url(#insertGradient)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RowCountChart({ tables }) {
  const topTables = tables
    .filter(t => t.rowCount)
    .sort((a, b) => b.rowCount - a.rowCount)
    .slice(0, 8)
    .map(t => ({
      name: t.name.length > 15 ? t.name.substring(0, 15) + '...' : t.name,
      rows: t.rowCount > 1000000 ? Math.round(t.rowCount / 1000000) : Math.round(t.rowCount / 1000),
      unit: t.rowCount > 1000000 ? 'M' : 'K'
    }));

  return (
    <div className="dj-control-panel" style={{ height: '280px' }}>
      <div className="dj-control-title">
        <Cpu size={16} />
        Top Tables by Row Count
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={topTables}>
          <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 8 }} angle={-45} textAnchor="end" height={60} />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} />
          <Tooltip 
            contentStyle={{ background: '#1a1a24', border: '1px solid #2d2d3a' }}
            formatter={(value, name, props) => [`${value}${props.payload.unit} rows`, 'Count']}
          />
          <Bar dataKey="rows" fill="#a855f7" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
