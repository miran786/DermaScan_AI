import { TrendingUp, TrendingDown, Users, Zap, Database, AlertCircle } from 'lucide-react';

interface MetricsGridProps {
  period: string;
}

export function MetricsGrid({ period }: MetricsGridProps) {
  const metrics = [
    {
      label: 'Total Requests',
      value: '2.4M',
      change: '+12.5%',
      trend: 'up',
      icon: Zap,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Active Users',
      value: '48,392',
      change: '+8.2%',
      trend: 'up',
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      label: 'Error Rate',
      value: '0.24%',
      change: '-2.1%',
      trend: 'down',
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      label: 'Database Load',
      value: '67%',
      change: '+5.3%',
      trend: 'up',
      icon: Database,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        const isPositive = metric.trend === 'up' ? !metric.label.includes('Error') : true;
        const TrendIcon = metric.trend === 'up' ? TrendingUp : TrendingDown;
        const trendColor = isPositive ? 'text-green-600' : 'text-red-600';

        return (
          <div
            key={metric.label}
            className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                <Icon className={`w-5 h-5 ${metric.color}`} />
              </div>
              <div className={`flex items-center gap-1 ${trendColor}`}>
                <TrendIcon className="w-4 h-4" />
                <span>{metric.change}</span>
              </div>
            </div>
            <div className="text-gray-600 mb-1">{metric.label}</div>
            <div className="text-gray-900">{metric.value}</div>
          </div>
        );
      })}
    </div>
  );
}
