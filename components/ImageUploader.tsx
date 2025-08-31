
import React, { useRef, useCallback } from 'react';

interface ImageData {
  base64: string;
  mimeType: string;
}

interface ImageUploaderProps {
  id: string;
  title: string;
  onImageUpload: (imageData: ImageData) => void;
  imageSrc: string | null;
}

const convertFileToBase64 = (file: File): Promise<ImageData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const base64String = reader.result.split(',')[1];
        resolve({ base64: base64String, mimeType: file.type });
      } else {
        reject(new Error('Failed to read file as string.'));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};


export const ImageUploader: React.FC<ImageUploaderProps> = ({ id, title, onImageUpload, imageSrc }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const imageData = await convertFileToBase64(file);
        onImageUpload(imageData);
      } catch (error) {
        console.error("Error converting file:", error);
        // Optionally, show an error message to the user
      }
    }
  }, [onImageUpload]);

  const handleBoxClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="bg-gray-800/50 rounded-2xl shadow-lg flex flex-col p-6 h-full min-h-[300px] md:min-h-[400px]">
      <h3 className="text-xl font-bold text-gray-200 mb-4 text-center">{title}</h3>
      <div
        onClick={handleBoxClick}
        className="flex-grow flex items-center justify-center border-2 border-dashed border-gray-700 rounded-lg cursor-pointer hover:border-purple-400 hover:bg-gray-800 transition-all duration-300"
      >
        <input
          type="file"
          id={id}
          ref={inputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
        />
        {imageSrc ? (
          <img src={imageSrc} alt={title} className="object-contain max-w-full max-h-full rounded-lg" />
        ) : (
          <div className="text-center text-gray-500">
            <UploadIcon />
            <p className="mt-2">Click to upload an image</p>
            <p className="text-xs">PNG, JPG, WEBP</p>
          </div>
        )}
      </div>
    </div>
  );
};


const UploadIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-4-4V7a4 4 0 014-4h1.586a1 1 0 01.707.293l1.414 1.414a1 1 0 00.707.293H12a4 4 0 014 4v1m-6 9v-5m0 0l-2 2m2-2l2 2" />
  </svg>
);
