import { SeverityIndicator } from './SeverityIndicator';
import { PrevalenceCard } from './PrevalenceCard';
import { SymptomsList } from './SymptomsList';
import { RiskFactors } from './RiskFactors';
import { TreatmentOptions } from './TreatmentOptions';
import { SimilarConditions } from './SimilarConditions';
import { RecommendedActions } from './RecommendedActions';
import { AlertTriangle, TrendingUp, Activity, Shield } from 'lucide-react';

export function DiagnosticResults() {
  // Mock diagnostic data
  const diagnosis = {
    condition: 'Eczema (Atopic Dermatitis)',
    confidence: 94,
    severity: 'moderate',
    severityScore: 6,
    prevalence: 'common',
    affectedPopulation: '10-20%',
    ageGroup: 'All ages, most common in children',
    description: 'Atopic dermatitis (eczema) is a condition that causes dry, itchy and inflamed skin. It\'s common in young children but can occur at any age.',
  };

  return (
    <div className="space-y-6">
      {/* Diagnosis Overview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-gray-900">{diagnosis.condition}</h2>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                {diagnosis.confidence}% Confidence
              </span>
            </div>
            <p className="text-gray-600">{diagnosis.description}</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-lg border border-orange-200">
            <AlertTriangle className="w-8 h-8 text-orange-600 flex-shrink-0" />
            <div>
              <div className="text-gray-600">Severity</div>
              <div className="text-gray-900 capitalize">{diagnosis.severity}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
            <TrendingUp className="w-8 h-8 text-purple-600 flex-shrink-0" />
            <div>
              <div className="text-gray-600">Prevalence</div>
              <div className="text-gray-900 capitalize">{diagnosis.prevalence}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <Activity className="w-8 h-8 text-blue-600 flex-shrink-0" />
            <div>
              <div className="text-gray-600">Affected Population</div>
              <div className="text-gray-900">{diagnosis.affectedPopulation}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
            <Shield className="w-8 h-8 text-green-600 flex-shrink-0" />
            <div>
              <div className="text-gray-600">Common in</div>
              <div className="text-gray-900">{diagnosis.ageGroup}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Severity Indicator */}
      <SeverityIndicator severity={diagnosis.severity} score={diagnosis.severityScore} />

      {/* Prevalence Information */}
      <PrevalenceCard 
        prevalence={diagnosis.prevalence}
        affectedPopulation={diagnosis.affectedPopulation}
      />

      {/* Recommended Actions */}
      <RecommendedActions severity={diagnosis.severity} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Symptoms */}
        <SymptomsList />

        {/* Risk Factors */}
        <RiskFactors />
      </div>

      {/* Treatment Options */}
      <TreatmentOptions />

      {/* Similar Conditions */}
      <SimilarConditions />

      {/* Disclaimer */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex gap-3">
          <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-red-900 mb-2">Important Medical Disclaimer</h3>
            <p className="text-red-800">
              This analysis is provided for informational purposes only and should not be considered as medical advice, diagnosis, or treatment. 
              Always seek the advice of a qualified healthcare provider with any questions you may have regarding a medical condition. 
              Never disregard professional medical advice or delay in seeking it because of something you have read here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
