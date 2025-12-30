import { Users, Globe, TrendingUp, BarChart3 } from 'lucide-react';

interface PrevalenceCardProps {
  prevalence: string;
  affectedPopulation: string;
}

export function PrevalenceCard({ prevalence, affectedPopulation }: PrevalenceCardProps) {
  const getPrevalenceLevel = (prev: string) => {
    switch (prev.toLowerCase()) {
      case 'very common':
        return { level: 'Very Common', color: 'text-red-600', percentage: 90 };
      case 'common':
        return { level: 'Common', color: 'text-orange-600', percentage: 70 };
      case 'uncommon':
        return { level: 'Uncommon', color: 'text-yellow-600', percentage: 40 };
      case 'rare':
        return { level: 'Rare', color: 'text-green-600', percentage: 15 };
      default:
        return { level: 'Unknown', color: 'text-gray-600', percentage: 50 };
    }
  };

  const prevData = getPrevalenceLevel(prevalence);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <Globe className="w-6 h-6 text-blue-600" />
        <h2 className="text-gray-900">Prevalence & Statistics</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Prevalence Level */}
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-700">Prevalence Level</span>
              <span className={`${prevData.color}`}>{prevData.level}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full bg-blue-600 transition-all duration-500"
                style={{ width: `${prevData.percentage}%` }}
              ></div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5 text-gray-600" />
              <span className="text-gray-700">Affected Population</span>
            </div>
            <div className="text-gray-900">{affectedPopulation} of global population</div>
          </div>
        </div>

        {/* Statistics */}
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-600" />
              <span className="text-gray-700">Annual Cases</span>
            </div>
            <span className="text-gray-900">~31 million (US)</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-green-600" />
              <span className="text-gray-700">Age of Onset</span>
            </div>
            <span className="text-gray-900">Usually before age 5</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span className="text-gray-700">Gender Distribution</span>
            </div>
            <span className="text-gray-900">Equal in both sexes</span>
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="text-blue-900 mb-2">Did You Know?</h3>
        <p className="text-blue-800">
          Eczema affects approximately 1 in 10 individuals during their lifetime. It's one of the most common 
          skin conditions, with prevalence increasing in developed countries over the past few decades. 
          About 60% of cases develop during the first year of life.
        </p>
      </div>
    </div>
  );
}
