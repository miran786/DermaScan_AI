import { AlertTriangle, Users, Droplet, Wind, Baby } from 'lucide-react';

export function RiskFactors() {
  const riskFactors = [
    {
      icon: Users,
      title: 'Family History',
      description: 'Personal or family history of eczema, allergies, or asthma',
      risk: 'high',
    },
    {
      icon: Baby,
      title: 'Age',
      description: 'More common in infants and young children',
      risk: 'high',
    },
    {
      icon: Wind,
      title: 'Environmental Factors',
      description: 'Dry climate, pollution, or irritants in the environment',
      risk: 'medium',
    },
    {
      icon: Droplet,
      title: 'Skin Barrier Dysfunction',
      description: 'Compromised skin barrier allowing moisture loss',
      risk: 'high',
    },
  ];

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high':
        return 'bg-red-100 text-red-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'low':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <AlertTriangle className="w-6 h-6 text-orange-600" />
        <h2 className="text-gray-900">Risk Factors</h2>
      </div>

      <div className="space-y-3">
        {riskFactors.map((factor, index) => {
          const Icon = factor.icon;
          return (
            <div
              key={index}
              className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
            >
              <div className="flex-shrink-0 p-2 bg-orange-50 rounded-lg">
                <Icon className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-gray-900">{factor.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getRiskColor(factor.risk)}`}>
                    {factor.risk} risk
                  </span>
                </div>
                <p className="text-gray-600">{factor.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
        <h3 className="text-orange-900 mb-2">Prevention Tips</h3>
        <ul className="space-y-1 text-orange-800">
          <li>• Moisturize skin regularly, especially after bathing</li>
          <li>• Avoid known triggers and irritants</li>
          <li>• Use mild, fragrance-free soaps and detergents</li>
          <li>• Keep nails short to prevent scratching damage</li>
        </ul>
      </div>
    </div>
  );
}
