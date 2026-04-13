import React from 'react';

export const Card = ({ children, className = '', title, titleRight }) => {
  if (title) {
    return (
      <div className={`bg-white shadow-sm rounded-2xl border border-gray-100 ${className}`}>
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic">{title}</p>
          {titleRight && <div>{titleRight}</div>}
        </div>
        <div className="px-5 pb-5">
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className={`bg-white shadow-sm rounded-2xl border border-gray-100 ${className}`}>
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '' }) => (
  <div className={`px-4 py-5 border-b border-gray-200 sm:px-6 ${className}`}>
    {children}
  </div>
);

export const CardContent = ({ children, className = '' }) => (
  <div className={`px-4 py-5 sm:p-6 ${className}`}>
    {children}
  </div>
);
