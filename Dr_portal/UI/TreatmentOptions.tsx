import { Pill, Droplets, Lightbulb, Stethoscope } from 'lucide-react';

export function TreatmentOptions() {
  const treatments = [
    {
      category: 'Topical Treatments',
      icon: Droplets,
      color: 'blue',
      options: [
        { name: 'Moisturizers and emollients', effectiveness: 'Essential', prescription: false },
        { name: 'Topical corticosteroids', effectiveness: 'High', prescription: true },
        { name: 'Calcineurin inhibitors', effectiveness: 'High', prescription: true },
        { name: 'PDE4 inhibitors', effectiveness: 'Medium', prescription: true },
      ],
    },
    {
      category: 'Oral Medications',
      icon: Pill,
      color: 'purple',
      options: [
        { name: 'Antihistamines', effectiveness: 'Medium', prescription: false },
        { name: 'Antibiotics (if infected)', effectiveness: 'High', prescription: true },
        { name: 'Immunosuppressants', effectiveness: 'High', prescription: true },
        { name: 'Biologics (severe cases)', effectiveness: 'Very High', prescription: true },
      ],
    },
    {
      category: 'Lifestyle & Home Remedies',
      icon: Lightbulb,
      color: 'green',
      options: [
        { name: 'Daily moisturizing routine', effectiveness: 'High', prescription: false },
        { name: 'Avoid triggers (stress, allergens)', effectiveness: 'High', prescription: false },
        { name: 'Lukewarm baths with oatmeal', effectiveness: 'Medium', prescription: false },
        { name: 'Humidifier use in dry climates', effectiveness: 'Medium', prescription: false },
      ],
    },
    {
      category: 'Advanced Therapies',
      icon: Stethoscope,
      color: 'orange',
      options: [
        { name: 'Phototherapy (light therapy)', effectiveness: 'High', prescription: true },
        { name: 'Wet wrap therapy', effectiveness: 'High', prescription: false },
        { name: 'Behavioral therapy for itch', effectiveness: 'Medium', prescription: false },
      ],
    },
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        icon: 'text-blue-600',
        text: 'text-blue-900',
      },
      purple: {
        bg: 'bg-purple-50',
        border: 'border-purple-200',
        icon: 'text-purple-600',
        text: 'text-purple-900',
      },
      green: {
        bg: 'bg-green-50',
        border: 'border-green-200',
        icon: 'text-green-600',
        text: 'text-green-900',
      },
      orange: {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        icon: 'text-orange-600',
        text: 'text-orange-900',
      },
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-gray-900 mb-6">Treatment Options</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {treatments.map((treatment, index) => {
          const Icon = treatment.icon;
          const colors = getColorClasses(treatment.color);

          return (
            <div
              key={index}
              className={`rounded-lg border ${colors.border} ${colors.bg} p-5`}
            >
              <div className="flex items-center gap-3 mb-4">
                <Icon className={`w-6 h-6 ${colors.icon}`} />
                <h3 className={colors.text}>{treatment.category}</h3>
              </div>

              <div className="space-y-2">
                {treatment.options.map((option, optIndex) => (
                  <div
                    key={optIndex}
                    className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200"
                  >
                    <div className="flex-1">
                      <div className="text-gray-900">{option.name}</div>
                      {option.prescription && (
                        <span className="text-xs text-gray-500">Requires prescription</span>
                      )}
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ml-2 ${
                        option.effectiveness === 'Very High'
                          ? 'bg-green-100 text-green-700'
                          : option.effectiveness === 'High'
                          ? 'bg-blue-100 text-blue-700'
                          : option.effectiveness === 'Medium'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {option.effectiveness}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <h3 className="text-yellow-900 mb-2">Important Notes</h3>
        <ul className="space-y-1 text-yellow-800">
          <li>• Always consult with a dermatologist before starting any treatment</li>
          <li>• Treatment effectiveness varies by individual and severity</li>
          <li>• Combination therapy often provides best results</li>
          <li>• Long-term management typically requires ongoing care</li>
        </ul>
      </div>
    </div>
  );
}
