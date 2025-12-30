import { AlertCircle } from 'lucide-react';

export function SimilarConditions() {
  const conditions = [
    {
      name: 'Psoriasis',
      similarity: 85,
      keyDifferences: 'Psoriasis usually has thicker, more defined plaques with silvery scales',
      prevalence: '2-3%',
    },
    {
      name: 'Contact Dermatitis',
      similarity: 72,
      keyDifferences: 'Reaction to specific irritants or allergens, localized to contact area',
      prevalence: '15-20%',
    },
    {
      name: 'Seborrheic Dermatitis',
      similarity: 68,
      keyDifferences: 'Typically affects scalp, face, and oily areas with yellowish scales',
      prevalence: '3-5%',
    },
    {
      name: 'Fungal Infection (Ringworm)',
      similarity: 45,
      keyDifferences: 'Ring-shaped patches with clear center, caused by fungus',
      prevalence: '10-20%',
    },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <AlertCircle className="w-6 h-6 text-purple-600" />
        <h2 className="text-gray-900">Similar Conditions to Consider</h2>
      </div>

      <p className="text-gray-600 mb-4">
        These conditions may have similar visual characteristics. A healthcare professional can provide 
        accurate differential diagnosis.
      </p>

      <div className="space-y-4">
        {conditions.map((condition, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-gray-900">{condition.name}</h3>
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Similarity:</span>
                <span className="text-purple-600">{condition.similarity}%</span>
              </div>
            </div>

            {/* Similarity Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
              <div
                className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${condition.similarity}%` }}
              ></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-gray-600 mb-1">Key Difference</div>
                <div className="text-gray-900">{condition.keyDifferences}</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-gray-600 mb-1">Prevalence</div>
                <div className="text-gray-900">{condition.prevalence} of population</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
        <p className="text-purple-800">
          <strong>Note:</strong> Accurate diagnosis requires professional medical evaluation. 
          Visual similarity doesn't confirm a specific condition. Consider scheduling an appointment 
          with a dermatologist for proper diagnosis and treatment plan.
        </p>
      </div>
    </div>
  );
}
