import { AlertCircle, AlertTriangle, CheckCircle } from 'lucide-react';

interface SeverityIndicatorProps {
  severity: string;
  score: number; // 1-10 scale
}

export function SeverityIndicator({ severity, score }: SeverityIndicatorProps) {
  const getSeverityColor = (sev: string) => {
    switch (sev.toLowerCase()) {
      case 'mild':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          text: 'text-green-900',
          bar: 'bg-green-500',
          icon: CheckCircle,
          iconColor: 'text-green-600',
        };
      case 'moderate':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-900',
          bar: 'bg-yellow-500',
          icon: AlertTriangle,
          iconColor: 'text-yellow-600',
        };
      case 'severe':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-900',
          bar: 'bg-red-500',
          icon: AlertCircle,
          iconColor: 'text-red-600',
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-900',
          bar: 'bg-gray-500',
          icon: AlertCircle,
          iconColor: 'text-gray-600',
        };
    }
  };

  const colors = getSeverityColor(severity);
  const Icon = colors.icon;
  const percentage = (score / 10) * 100;

  return (
    <div className={`rounded-lg border ${colors.border} ${colors.bg} p-6`}>
      <div className="flex items-center gap-3 mb-4">
        <Icon className={`w-6 h-6 ${colors.iconColor}`} />
        <h2 className={colors.text}>Severity Assessment</h2>
      </div>

      <div className="space-y-4">
        {/* Severity Level */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-700">Severity Level</span>
            <span className={`${colors.text} capitalize`}>{severity}</span>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full ${colors.bar} transition-all duration-500`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
          
          <div className="flex justify-between mt-1">
            <span className="text-gray-500">Mild</span>
            <span className="text-gray-500">Moderate</span>
            <span className="text-gray-500">Severe</span>
          </div>
        </div>

        {/* Score */}
        <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200">
          <span className="text-gray-700">Severity Score</span>
          <div className="flex items-center gap-2">
            <span className={`text-2xl ${colors.text}`}>{score}</span>
            <span className="text-gray-500">/ 10</span>
          </div>
        </div>

        {/* Description */}
        <div className="p-4 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-600">
            {severity.toLowerCase() === 'mild' && 
              'The condition shows mild symptoms and may respond well to over-the-counter treatments and self-care measures.'}
            {severity.toLowerCase() === 'moderate' && 
              'The condition shows moderate symptoms that may require prescription medications and regular monitoring by a healthcare provider.'}
            {severity.toLowerCase() === 'severe' && 
              'The condition shows severe symptoms that require immediate medical attention and specialized treatment from a healthcare professional.'}
          </p>
        </div>
      </div>
    </div>
  );
}
