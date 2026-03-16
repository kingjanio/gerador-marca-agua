/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, ChangeEvent } from 'react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export default function App() {
  const [images, setImages] = useState<File[]>([]);
  const [logo, setLogo] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files));
    }
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogo(e.target.files[0]);
    }
  };

  const processImages = async (format: 'jpeg' | 'webp') => {
    if (images.length === 0 || !logo) return;
    setIsProcessing(true);

    const zip = new JSZip();
    const logoUrl = URL.createObjectURL(logo);
    const logoImg = new Image();
    logoImg.src = logoUrl;
    await new Promise((resolve) => { logoImg.onload = resolve; });

    for (const imageFile of images) {
      const imageUrl = URL.createObjectURL(imageFile);
      const img = new Image();
      img.src = imageUrl;
      await new Promise((resolve) => { img.onload = resolve; });

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;

      ctx.drawImage(img, 0, 0);

      // Draw watermark in the center
      const watermarkSize = Math.min(canvas.width, canvas.height) * 0.2;
      ctx.drawImage(
        logoImg,
        (canvas.width - watermarkSize) / 2,
        (canvas.height - watermarkSize) / 2,
        watermarkSize,
        watermarkSize
      );

      const dataUrl = canvas.toDataURL(`image/${format === 'jpeg' ? 'jpeg' : 'webp'}`, 0.9);
      const blob = await (await fetch(dataUrl)).blob();
      zip.file(`${imageFile.name.split('.')[0]}.${format}`, blob);
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, `imagens_com_marca_dagua_${format}.zip`);
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Gerador de Marca d'Água</h1>
        <button 
          onClick={() => {}} // Placeholder for downloadProject
          className="bg-gray-800 text-white px-4 py-2 rounded text-sm hover:bg-gray-700 transition-colors"
        >
          Baixar Código Fonte (.zip)
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Upload de Imagens</h2>
          <input type="file" multiple accept="image/*" onChange={handleImageUpload} ref={fileInputRef} className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className="bg-blue-500 text-white px-4 py-2 rounded">Escolher arquivos</button>
          <p className="mt-2">{images.length} imagens selecionadas</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Upload da Logo</h2>
          <input type="file" accept="image/*" onChange={handleLogoUpload} ref={logoInputRef} className="hidden" />
          <button onClick={() => logoInputRef.current?.click()} className="bg-blue-500 text-white px-4 py-2 rounded">Escolher arquivo</button>
          <p className="mt-2">{logo ? logo.name : 'Nenhuma logo selecionada'}</p>
        </div>
      </div>
      <div className="mt-8 flex gap-4">
        <button 
          onClick={() => processImages('jpeg')} 
          disabled={isProcessing || images.length === 0 || !logo}
          className="bg-green-600 text-white px-6 py-3 rounded disabled:opacity-50"
        >
          {isProcessing ? 'Processando...' : 'Gerar (JPEG)'}
        </button>
        <button 
          onClick={() => processImages('webp')} 
          disabled={isProcessing || images.length === 0 || !logo}
          className="bg-green-600 text-white px-6 py-3 rounded disabled:opacity-50"
        >
          {isProcessing ? 'Processando...' : 'Gerar (WebP)'}
        </button>
      </div>
    </div>
  );
}