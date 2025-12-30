import { useState } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { DiagnosticResults } from './components/DiagnosticResults';

export default function App() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const handleImageUpload = (imageUrl: string) => {
    setUploadedImage(imageUrl);
    setIsAnalyzing(true);
    setShowResults(false);

    // Simulate analysis time
    setTimeout(() => {
      setIsAnalyzing(false);
      setShowResults(true);
    }, 2500);
  };

  const handleReset = () => {
    setUploadedImage(null);
    setShowResults(false);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <h1 className="text-gray-900">Skin Condition Diagnostic Analysis</h1>
            <p className="text-gray-600 mt-2">
              Upload an image for AI-powered skin condition assessment
            </p>
            <div className="mt-3 inline-block px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800">
                ⚠️ For informational purposes only. Always consult a healthcare professional for medical advice.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!uploadedImage ? (
          <ImageUploader onImageUpload={handleImageUpload} />
        ) : (
          <div className="space-y-6">
            {/* Uploaded Image Preview */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-gray-900">Uploaded Image</h2>
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Upload New Image
                </button>
              </div>
              <div className="flex justify-center">
                <img
                  src={uploadedImage}
                  alt="Uploaded skin condition"
                  className="max-w-md max-h-96 rounded-lg border border-gray-300 object-cover"
                />
              </div>
            </div>

            {/* Analysis Status */}
            {isAnalyzing && (
              <div className="bg-white rounded-lg border border-gray-200 p-8">
                <div className="flex flex-col items-center justify-center space-y-4">
                  <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <div className="text-center">
                    <h3 className="text-gray-900 mb-2">Analyzing Image...</h3>
                    <p className="text-gray-600">
                      Our AI is examining the image and comparing it with thousands of skin conditions
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Diagnostic Results */}
            {showResults && <DiagnosticResults />}
          </div>
        )}
      </main>
    </div>
  );
}
