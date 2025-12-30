import { AlertCircle, AlertTriangle, Info, CheckCircle, ExternalLink } from 'lucide-react';

export function IssuesTable() {
  const issues = [
    {
      id: 'ISS-001',
      severity: 'critical',
      title: 'Search Engine Response Time Exceeded',
      component: 'Search Engine',
      timestamp: '2025-12-03 14:32:15',
      status: 'open',
    },
    {
      id: 'ISS-002',
      severity: 'warning',
      title: 'Cache Server Memory Usage High',
      component: 'Cache Server',
      timestamp: '2025-12-03 13:45:22',
      status: 'investigating',
    },
    {
      id: 'ISS-003',
      severity: 'info',
      title: 'Scheduled Maintenance Completed',
      component: 'Database',
      timestamp: '2025-12-03 12:15:00',
      status: 'resolved',
    },
    {
      id: 'ISS-004',
      severity: 'warning',
      title: 'API Rate Limit Approaching',
      component: 'API Gateway',
      timestamp: '2025-12-03 11:20:45',
      status: 'monitoring',
    },
    {
      id: 'ISS-005',
      severity: 'critical',
      title: 'Database Connection Pool Exhausted',
      component: 'Database',
      timestamp: '2025-12-03 10:05:30',
      status: 'resolved',
    },
  ];

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'info':
        return <Info className="w-5 h-5 text-blue-500" />;
      default:
        return <CheckCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'info':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-red-100 text-red-800';
      case 'investigating':
        return 'bg-yellow-100 text-yellow-800';
      case 'monitoring':
        return 'bg-blue-100 text-blue-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-gray-900">Recent Issues & Alerts</h2>
        <button className="text-blue-600 hover:text-blue-700 transition-colors">
          View All
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-gray-600">Severity</th>
              <th className="text-left py-3 px-4 text-gray-600">ID</th>
              <th className="text-left py-3 px-4 text-gray-600">Issue</th>
              <th className="text-left py-3 px-4 text-gray-600">Component</th>
              <th className="text-left py-3 px-4 text-gray-600">Timestamp</th>
              <th className="text-left py-3 px-4 text-gray-600">Status</th>
              <th className="text-left py-3 px-4 text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {issues.map((issue) => (
              <tr
                key={issue.id}
                className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    {getSeverityIcon(issue.severity)}
                  </div>
                </td>
                <td className="py-3 px-4 text-gray-900">{issue.id}</td>
                <td className="py-3 px-4">
                  <div className="text-gray-900">{issue.title}</div>
                </td>
                <td className="py-3 px-4 text-gray-600">{issue.component}</td>
                <td className="py-3 px-4 text-gray-600">{issue.timestamp}</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${getStatusBadge(
                      issue.status
                    )}`}
                  >
                    {issue.status}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <button className="text-blue-600 hover:text-blue-700 transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
