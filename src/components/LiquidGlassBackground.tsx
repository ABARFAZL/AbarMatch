import React from 'react';

export const LiquidGlassBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-[#060913]">
      {/* مش گرادیان اورورا نئونی */}
      <div 
        className="absolute -top-[25%] -right-[15%] w-[650px] h-[650px] rounded-full blur-[140px] opacity-45 animate-blob-1"
        style={{
          background: 'radial-gradient(circle, rgba(99,102,241,0.85) 0%, rgba(56,189,248,0.4) 50%, transparent 70%)'
        }}
      />
      <div 
        className="absolute top-[35%] -left-[20%] w-[600px] h-[600px] rounded-full blur-[150px] opacity-40 animate-blob-2"
        style={{
          background: 'radial-gradient(circle, rgba(236,72,153,0.7) 0%, rgba(168,85,247,0.4) 50%, transparent 70%)'
        }}
      />
      <div 
        className="absolute -bottom-[20%] right-[10%] w-[700px] h-[700px] rounded-full blur-[160px] opacity-35 animate-blob-3"
        style={{
          background: 'radial-gradient(circle, rgba(16,185,129,0.7) 0%, rgba(56,189,248,0.3) 50%, transparent 70%)'
        }}
      />

      {/* بافت شیشه‌ای و نویز محو */}
      <div 
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.4) 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      />

      {/* هاله‌های نور شیشه‌ای در گوشه‌ها */}
      <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
    </div>
  );
};
