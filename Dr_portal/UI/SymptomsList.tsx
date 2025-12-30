import { Check, Circle } from 'lucide-react';

export function SymptomsList() {
  const symptoms = [
    { name: 'Dry, cracked skin', severity: 'high', present: true },
    { name: 'Itching (especially at night)', severity: 'high', present: true },
    { name: 'Red to brownish-gray patches', severity: 'high', present: true },
    { name: 'Small, raised bumps', severity: 'medium', present: true },
    { name: 'Thickened, scaly skin', severity: 'medium', present: false },
    { name: 'Raw, sensitive, swollen skin', severity: 'medium', present: true },
    { name: 'Oozing or crusting', severity: 'low', present: false },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-gray-900 mb-4">Common Symptoms</h2>
      <div className="space-y-3">
        {symptoms.map((symptom, index) => (
          <div
            key={index}
            className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
              symptom.present
                ? 'bg-blue-50 border-blue-200'
                : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className="flex-shrink-0 mt-0.5">
              {symptom.present ? (
                <Check className="w-5 h-5 text-blue-600" />
              ) : (
                <Circle className="w-5 h-5 text-gray-400" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className={symptom.present ? 'text-gray-900' : 'text-gray-500'}>
                  {symptom.name}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    symptom.severity === 'high'
                      ? 'bg-red-100 text-red-700'
                      : symptom.severity === 'medium'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  {symptom.severity}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <p className="text-gray-600">
          <span className="text-blue-600">●</span> Highlighted symptoms are detected in the uploaded image
        </p>
      </div>
    </div>
  );
}
