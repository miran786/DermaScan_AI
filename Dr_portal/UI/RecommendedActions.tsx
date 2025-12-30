import { Calendar, Phone, FileText, ShoppingBag, AlertTriangle } from 'lucide-react';

interface RecommendedActionsProps {
  severity: string;
}

export function RecommendedActions({ severity }: RecommendedActionsProps) {
  const getActions = (sev: string) => {
    switch (sev.toLowerCase()) {
      case 'severe':
        return [
          {
            icon: Phone,
            title: 'Seek Immediate Medical Attention',
            description: 'Contact a dermatologist or healthcare provider as soon as possible',
            priority: 'urgent',
            color: 'red',
          },
          {
            icon: AlertTriangle,
            title: 'Avoid Scratching',
            description: 'Keep affected area clean and avoid scratching to prevent infection',
            priority: 'high',
            color: 'orange',
          },
          {
            icon: FileText,
            title: 'Document Symptoms',
            description: 'Take photos and note any changes to share with your healthcare provider',
            priority: 'medium',
            color: 'blue',
          },
        ];
      case 'moderate':
        return [
          {
            icon: Calendar,
            title: 'Schedule Dermatologist Appointment',
            description: 'Book a consultation within the next 1-2 weeks',
            priority: 'high',
            color: 'orange',
          },
          {
            icon: ShoppingBag,
            title: 'Start Basic Care',
            description: 'Use gentle, fragrance-free moisturizers and avoid known irritants',
            priority: 'medium',
            color: 'blue',
          },
          {
            icon: FileText,
            title: 'Track Triggers',
            description: 'Keep a diary of potential triggers and symptom patterns',
            priority: 'medium',
            color: 'blue',
          },
        ];
      case 'mild':
        return [
          {
            icon: ShoppingBag,
            title: 'Try Over-the-Counter Treatment',
            description: 'Use moisturizers and mild hydrocortisone cream as needed',
            priority: 'medium',
            color: 'blue',
          },
          {
            icon: Calendar,
            title: 'Monitor Condition',
            description: 'Track symptoms for 1-2 weeks; see doctor if no improvement',
            priority: 'medium',
            color: 'blue',
          },
          {
            icon: FileText,
            title: 'Lifestyle Adjustments',
            description: 'Identify and avoid potential triggers like harsh soaps or allergens',
            priority: 'low',
            color: 'green',
          },
        ];
      default:
        return [];
    }
  };

  const actions = getActions(severity);

  const getColorClasses = (color: string) => {
    const colors = {
      red: {
        bg: 'bg-red-50',
        border: 'border-red-200',
        icon: 'text-red-600',
        badge: 'bg-red-100 text-red-700',
      },
      orange: {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        icon: 'text-orange-600',
        badge: 'bg-orange-100 text-orange-700',
      },
      blue: {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        icon: 'text-blue-600',
        badge: 'bg-blue-100 text-blue-700',
      },
      green: {
        bg: 'bg-green-50',
        border: 'border-green-200',
        icon: 'text-green-600',
        badge: 'bg-green-100 text-green-700',
      },
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-gray-900 mb-4">Recommended Next Steps</h2>

      <div className="space-y-4">
        {actions.map((action, index) => {
          const Icon = action.icon;
          const colors = getColorClasses(action.color);

          return (
            <div
              key={index}
              className={`flex items-start gap-4 p-4 rounded-lg border ${colors.border} ${colors.bg}`}
            >
              <div className="flex-shrink-0 p-2 bg-white rounded-lg">
                <Icon className={`w-6 h-6 ${colors.icon}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-gray-900">{action.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${colors.badge} capitalize`}>
                    {action.priority}
                  </span>
                </div>
                <p className="text-gray-600">{action.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {severity.toLowerCase() === 'severe' && (
        <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
          <p className="text-red-800">
            <strong>⚠️ Important:</strong> If you experience severe pain, signs of infection (pus, 
            warmth, spreading redness), fever, or rapid worsening of symptoms, seek emergency medical care.
          </p>
        </div>
      )}
    </div>
  );
}
