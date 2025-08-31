
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { generateVirtualTryOn } from './services/geminiService';

interface ImageData {
  base64: string;
  mimeType: string;
}

const App: React.FC = () => {
  const [userImage, setUserImage] = useState<ImageData | null>(null);
  const [outfitImage, setOutfitImage] = useState<ImageData | null>(null);
  const [generatedImage, setGeneratedImage] = useState<ImageData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!userImage || !outfitImage) {
      setError('Please upload both your photo and an outfit photo.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateVirtualTryOn(
        userImage.base64,
        userImage.mimeType,
        outfitImage.base64,
        outfitImage.mimeType
      );
      if (result) {
        setGeneratedImage(result);
      } else {
        setError('Failed to generate image. The AI could not process the request.');
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [userImage, outfitImage]);

  const downloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    const fileExtension = generatedImage.mimeType.split('/')[1] || 'png';
    link.href = `data:${generatedImage.mimeType};base64,${generatedImage.base64}`;
    link.download = `virtual-try-on.${fileExtension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const canGenerate = userImage && outfitImage && !isLoading;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            AI Virtual Try-On
          </h1>
          <p className="mt-2 text-lg text-gray-400 max-w-2xl mx-auto">
            Upload your photo and an outfit to see the magic. Our AI fits the clothes to you and creates a matching background.
          </p>
        </header>

        <main className="flex flex-col items-center">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full mb-8">
            <ImageUploader
              id="user-photo"
              title="Your Photo"
              onImageUpload={setUserImage}
              imageSrc={userImage ? `data:${userImage.mimeType};base64,${userImage.base64}` : null}
            />
            <ImageUploader
              id="outfit-photo"
              title="Outfit Photo"
              onImageUpload={setOutfitImage}
              imageSrc={outfitImage ? `data:${outfitImage.mimeType};base64,${outfitImage.base64}` : null}
            />
            <div className="md:col-span-2 lg:col-span-1 bg-gray-800/50 rounded-2xl shadow-lg flex flex-col items-center justify-center p-6 h-full min-h-[300px] md:min-h-[400px]">
              <h3 className="text-xl font-bold text-gray-200 mb-4">Result</h3>
              <div className="w-full h-full flex items-center justify-center rounded-lg bg-gray-900/70 border-2 border-dashed border-gray-700">
                {isLoading ? (
                  <div className="flex flex-col items-center">
                    <Spinner />
                    <p className="mt-4 text-gray-400 animate-pulse">Generating your new look...</p>
                  </div>
                ) : generatedImage ? (
                  <img
                    src={`data:${generatedImage.mimeType};base64,${generatedImage.base64}`}
                    alt="Generated try-on"
                    className="object-contain max-w-full max-h-full rounded-lg"
                  />
                ) : (
                  <div className="text-center text-gray-500">
                    <p>Your generated image will appear here.</p>
                  </div>
                )}
              </div>
              {generatedImage && !isLoading && (
                 <button
                    onClick={downloadImage}
                    className="mt-6 w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-500 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105"
                  >
                   <DownloadIcon />
                    Download Image
                  </button>
              )}
            </div>
          </div>
          
          <div className="w-full max-w-4xl flex flex-col items-center">
            <button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="w-full md:w-1/2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-bold py-4 px-8 rounded-lg text-xl shadow-lg transform hover:scale-105 transition-all duration-300"
            >
              {isLoading ? 'Generating...' : 'Generate Try-On'}
            </button>
            {error && <p className="mt-4 text-red-400">{error}</p>}
          </div>
        </main>
      </div>
    </div>
  );
};

const Spinner: React.FC = () => (
  <svg className="animate-spin h-12 w-12 text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

const DownloadIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);


export default App;
