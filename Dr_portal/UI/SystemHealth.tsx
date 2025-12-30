import { CheckCircle, AlertTriangle, XCircle, Activity } from 'lucide-react';

export function SystemHealth() {
  const systems = [
    { name: 'Database', status: 'operational', uptime: '99.9%', responseTime: '45ms' },
    { name: 'API Gateway', status: 'operational', uptime: '99.8%', responseTime: '120ms' },
    { name: 'Cache Server', status: 'warning', uptime: '98.5%', responseTime: '15ms' },
    { name: 'File Storage', status: 'operational', uptime: '100%', responseTime: '80ms' },
    { name: 'Message Queue', status: 'operational', uptime: '99.7%', responseTime: '25ms' },
    { name: 'Search Engine', status: 'error', uptime: '95.2%', responseTime: '250ms' },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Activity className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational':
        return 'bg-green-100 text-green-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-gray-900 mb-4">System Health Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {systems.map((system) => (
          <div
            key={system.name}
            className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
          >
            <div className="flex-shrink-0 mt-0.5">{getStatusIcon(system.status)}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-900">{system.name}</h3>
                <span
                  className={`px-2 py-0.5 text-xs rounded-full ${getStatusColor(
                    system.status
                  )}`}
                >
                  {system.status}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-gray-600">
                  <span>Uptime:</span>
                  <span>{system.uptime}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Avg Response:</span>
                  <span>{system.responseTime}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
