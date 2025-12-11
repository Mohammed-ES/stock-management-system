'use client';

import { useEffect } from 'react';

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        backgroundImage: 'url(https://images.unsplash.com/photo-1565793298595-6a879b1d9492?w=1920&auto=format&fit=crop)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 px-4">
        {/* Text with shimmer effect */}
        <div className="text-center space-y-4 animate-in fade-in slide-in-from-bottom duration-700">
          <h1 className="text-6xl md:text-7xl font-bold text-white animate-text-shimmer bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text">
            Welcome to StockMaster
          </h1>
          <p className="text-2xl text-white/90">
            Professional Warehouse Management System
          </p>
        </div>

        {/* Dots animation */}
        <div className="flex gap-3 mt-8 animate-in fade-in duration-500 delay-500">
          <div className="h-3 w-3 rounded-full bg-white animate-bounce" />
          <div className="h-3 w-3 rounded-full bg-white animate-bounce" style={{ animationDelay: '0.1s' }} />
          <div className="h-3 w-3 rounded-full bg-white animate-bounce" style={{ animationDelay: '0.2s' }} />
        </div>
      </div>
    </div>
  );
}
