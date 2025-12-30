import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface DiagnosticChartsProps {
  period: string;
}

export function DiagnosticCharts({ period }: DiagnosticChartsProps) {
  const performanceData = [
    { time: '00:00', cpu: 45, memory: 62, network: 30 },
    { time: '04:00', cpu: 52, memory: 65, network: 35 },
    { time: '08:00', cpu: 78, memory: 72, network: 65 },
    { time: '12:00', cpu: 85, memory: 78, network: 80 },
    { time: '16:00', cpu: 72, memory: 75, network: 70 },
    { time: '20:00', cpu: 58, memory: 68, network: 45 },
    { time: '23:59', cpu: 48, memory: 63, network: 32 },
  ];

  const requestData = [
    { time: '00:00', successful: 3200, failed: 45, timeout: 12 },
    { time: '04:00', successful: 2800, failed: 38, timeout: 8 },
    { time: '08:00', successful: 5400, failed: 72, timeout: 15 },
    { time: '12:00', successful: 6800, failed: 95, timeout: 22 },
    { time: '16:00', successful: 5900, failed: 68, timeout: 18 },
    { time: '20:00', successful: 4200, failed: 52, timeout: 10 },
    { time: '23:59', successful: 3500, failed: 48, timeout: 13 },
  ];

  const responseTimeData = [
    { endpoint: 'API v1', avgTime: 145, p95: 280, p99: 420 },
    { endpoint: 'API v2', avgTime: 95, p95: 180, p99: 290 },
    { endpoint: 'Auth', avgTime: 65, p95: 120, p99: 185 },
    { endpoint: 'Database', avgTime: 45, p95: 95, p99: 150 },
    { endpoint: 'Cache', avgTime: 12, p95: 28, p99: 45 },
  ];

  return (
    <div className="space-y-6">
      {/* System Performance */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-gray-900 mb-4">System Performance</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={performanceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="time" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
              }}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="cpu"
              stackId="1"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.6}
              name="CPU %"
            />
            <Area
              type="monotone"
              dataKey="memory"
              stackId="2"
              stroke="#8b5cf6"
              fill="#8b5cf6"
              fillOpacity={0.6}
              name="Memory %"
            />
            <Area
              type="monotone"
              dataKey="network"
              stackId="3"
              stroke="#10b981"
              fill="#10b981"
              fillOpacity={0.6}
              name="Network %"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request Analysis */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-gray-900 mb-4">Request Analysis</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={requestData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="successful"
                stroke="#10b981"
                strokeWidth={2}
                name="Successful"
              />
              <Line
                type="monotone"
                dataKey="failed"
                stroke="#ef4444"
                strokeWidth={2}
                name="Failed"
              />
              <Line
                type="monotone"
                dataKey="timeout"
                stroke="#f59e0b"
                strokeWidth={2}
                name="Timeout"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Response Time by Endpoint */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-gray-900 mb-4">Response Time by Endpoint</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={responseTimeData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" stroke="#6b7280" />
              <YAxis type="category" dataKey="endpoint" stroke="#6b7280" width={80} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Bar dataKey="avgTime" fill="#3b82f6" name="Avg (ms)" />
              <Bar dataKey="p95" fill="#8b5cf6" name="P95 (ms)" />
              <Bar dataKey="p99" fill="#ec4899" name="P99 (ms)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
