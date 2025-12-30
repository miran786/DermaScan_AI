import { Upload, Camera, Image as ImageIcon } from 'lucide-react';
import { useRef } from 'react';

interface ImageUploaderProps {
  onImageUpload: (imageUrl: string) => void;
}

export function ImageUploader({ onImageUpload }: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        onImageUpload(imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-12 hover:border-blue-400 transition-colors">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-blue-50 rounded-full">
              <Upload className="w-12 h-12 text-blue-600" />
            </div>
          </div>
          
          <h2 className="text-gray-900 mb-2">Upload Skin Image</h2>
          <p className="text-gray-600 mb-6">
            Click to upload or drag and drop an image of the affected skin area
          </p>
          
          <button
            onClick={handleClick}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
          >
            <Camera className="w-5 h-5" />
            Choose Image
          </button>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-gray-500 mb-3">Supported formats: JPG, PNG, HEIC</p>
            <div className="flex items-center justify-center gap-6 text-gray-600">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4" />
                <span>Clear image</span>
              </div>
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4" />
                <span>Good lighting</span>
              </div>
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                <span>Close-up view</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <h3 className="text-gray-900">Privacy First</h3>
          </div>
          <p className="text-gray-600">Your images are analyzed securely and not stored</p>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <h3 className="text-gray-900">AI-Powered</h3>
          </div>
          <p className="text-gray-600">Advanced machine learning for accurate analysis</p>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
            <h3 className="text-gray-900">Instant Results</h3>
          </div>
          <p className="text-gray-600">Get detailed analysis within seconds</p>
        </div>
      </div>
    </div>
  );
}
