import React, { useState } from 'react';
import { AssetItem } from '../types';
import { AssetPerformanceAnalysis, AssetTimelinePoint } from '../services/valuation';
import { ArrowRight, TrendingUp, TrendingDown, Award, AlertTriangle, DollarSign, Coins, Gauge } from 'lucide-react';

interface AssetProfitChartViewProps {
  asset: AssetItem;
  analysis: AssetPerformanceAnalysis;
  onBack: () => void;
}

function formatTomanShort(toman: number): string {
  const abs = Math.abs(toman);
  if (abs >= 1000000000) {
    const billions = (abs / 1000000000).toFixed(2).replace(/\.00$/, '').replace('.', '٫');
    return `${toman < 0 ? '-' : ''}${billions} میلیارد تومان`;
  }
  if (abs >= 1000000) {
    const millions = Math.round(abs / 1000000).toLocaleString('fa-IR');
    return `${toman < 0 ? '-' : ''}${millions} میلیون تومان`;
  }
  return `${toman.toLocaleString('fa-IR')} تومان`;
}

export const AssetProfitChartView: React.FC<AssetProfitChartViewProps> = ({
  asset,
  analysis,
  onBack,
}) => {
  const { timeline } = analysis;
  const [selectedIndex, setSelectedIndex] = useState<number>(timeline.length - 1);

  const activePoint: AssetTimelinePoint = timeline[selectedIndex] || timeline[timeline.length - 1];
  const isOverallProfit = analysis.realProfitLossToman >= 0;

  // محاسبه مختصات نمودار SVG
  const svgW = 360;
  const svgH = 210;
  const padL = 38;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const percents = timeline.map(p => p.profitLossPercent);
  const rawMin = Math.min(0, ...percents);
  const rawMax = Math.max(0, ...percents);
  const span = Math.max(20, rawMax - rawMin);
  const minVal = rawMin - span * 0.12;
  const maxVal = rawMax + span * 0.12;
  const totalRange = Math.max(1, maxVal - minVal);

  const getX = (idx: number) => {
    if (timeline.length <= 1) return padL + plotW / 2;
    return padL + (idx / (timeline.length - 1)) * plotW;
  };

  const getY = (val: number) => {
    const ratio = (val - minVal) / totalRange;
    return padT + plotH - ratio * plotH;
  };

  const zeroY = getY(0);

  const coords = timeline.map((pt, idx) => ({
    x: getX(idx),
    y: getY(pt.profitLossPercent),
    pt,
  }));

  // ساخت مسیر خطی و نواحی سبز (بالای صفر) و قرمز (پایین صفر)
  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath = coords.length > 0
    ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${zeroY.toFixed(1)} L ${coords[0].x.toFixed(1)} ${zeroY.toFixed(1)} Z`
    : '';

  const activeCoord = coords[selectedIndex] || coords[coords.length - 1];

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/90 backdrop-blur-lg animate-fadeIn">
      <div
        dir="rtl"
        className="relative w-full sm:max-w-md max-h-[94vh] overflow-y-auto bg-[#070b18]/98 border border-white/20 rounded-t-[32px] sm:rounded-[32px] p-5 shadow-2xl text-right space-y-4 animate-slideUp"
      >
        <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-1 sm:hidden" />

        {/* هدر صفحه جدید نمودار */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold active:scale-95 transition-all cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به دارایی</span>
          </button>

          <div className="text-left">
            <span className="text-[10px] text-slate-400 block">روند سود و زیان طی زمان</span>
            <h3 className="text-xs font-black text-white truncate max-w-[180px]">{asset.name}</h3>
          </div>
        </div>

        {/* کارت خلاصه نقطه انتخاب‌شده روی نمودار */}
        <div
          className={`p-3.5 rounded-2xl border transition-all duration-300 ${
            activePoint.profitLossToman >= 0
              ? 'bg-emerald-500/12 border-emerald-500/35'
              : 'bg-rose-500/12 border-rose-500/35'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-200">
              وضعیت در تاریخ: <span className="text-white font-black">{activePoint.date}</span> ({activePoint.label})
            </span>
            <span
              dir="ltr"
              className={`inline-block text-xs font-black px-2.5 py-0.5 rounded-full ${
                activePoint.profitLossPercent >= 0
                  ? 'bg-emerald-500/25 text-emerald-300'
                  : 'bg-rose-500/25 text-rose-300'
              }`}
            >
              {activePoint.profitLossPercent > 0 ? `+${activePoint.profitLossPercent}٪` : `${activePoint.profitLossPercent}٪`}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2 rounded-xl bg-black/35 border border-white/10">
              <span className="text-[10px] text-slate-400 block">ارزش پول خریدت در آن زمان:</span>
              <span className="font-bold text-slate-100 block mt-0.5">
                {formatTomanShort(activePoint.adjustedCostToman)}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-black/35 border border-white/10">
              <span className="text-[10px] text-slate-400 block">قیمت بازار دارایی در آن زمان:</span>
              <span className="font-bold text-amber-300 block mt-0.5">
                {formatTomanShort(activePoint.marketValueToman)}
              </span>
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">نتیجه در آن زمان:</span>
            <span className={`font-black flex items-center gap-1 ${activePoint.profitLossToman >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
              {activePoint.profitLossToman >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {activePoint.profitLossToman >= 0
                ? `${formatTomanShort(activePoint.profitLossToman)} در سود`
                : `${formatTomanShort(Math.abs(activePoint.profitLossToman))} در ضرر`}
            </span>
          </div>
        </div>

        {/* نمودار تعاملی سود و ضرر طی زمان (بالای خط = سبز، پایین خط = قرمز) */}
        <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-white">نمودار سود و زیان واقعی در طول زمان</span>
            <div className="flex items-center gap-2.5 text-[10px]">
              <span className="flex items-center gap-1 text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                سود
              </span>
              <span className="flex items-center gap-1 text-rose-300">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                ضرر
              </span>
            </div>
          </div>

          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            style={{ aspectRatio: `${svgW} / ${svgH}` }}
            className="w-full h-auto block overflow-visible select-none"
          >
            <defs>
              {/* کلیپ ناحیه سود (بالای خط صفر) */}
              <clipPath id="profitClip">
                <rect x={padL} y={0} width={plotW} height={Math.max(0, zeroY)} />
              </clipPath>
              {/* کلیپ ناحیه ضرر (پایین خط صفر) */}
              <clipPath id="lossClip">
                <rect x={padL} y={zeroY} width={plotW} height={Math.max(0, svgH - zeroY)} />
              </clipPath>

              <linearGradient id="profitFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.04" />
              </linearGradient>
              <linearGradient id="lossFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.52" />
              </linearGradient>
            </defs>

            {/* خطوط افقی راهنما */}
            {[maxVal, 0, minVal].map((val, i) => {
              const yPos = getY(val);
              const isZero = i === 1;
              return (
                <g key={`grid-${i}`}>
                  <line
                    x1={padL}
                    y1={yPos}
                    x2={svgW - padR}
                    y2={yPos}
                    stroke={isZero ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.08)'}
                    strokeDasharray={isZero ? '4 4' : '2 3'}
                    strokeWidth={isZero ? 1.2 : 0.8}
                  />
                  <text
                    x={padL - 5}
                    y={yPos + 3}
                    textAnchor="end"
                    fontSize="9"
                    fill={isZero ? '#e2e8f0' : '#94a3b8'}
                    fontWeight={isZero ? 'bold' : 'normal'}
                  >
                    {val > 0 ? `+${Math.round(val)}٪` : `${Math.round(val)}٪`}
                  </text>
                </g>
              );
            })}

            {/* ناحیه پرشده سود (بالای خط صفر) */}
            {areaPath && (
              <path d={areaPath} fill="url(#profitFill)" clipPath="url(#profitClip)" />
            )}

            {/* ناحیه پرشده ضرر (پایین خط صفر) */}
            {areaPath && (
              <path d={areaPath} fill="url(#lossFill)" clipPath="url(#lossClip)" />
            )}

            {/* خط نمودار در بخش سود (سبز) و بخش ضرر (قرمز) */}
            {linePath && (
              <>
                <path
                  d={linePath}
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  clipPath="url(#profitClip)"
                />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#fb7185"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  clipPath="url(#lossClip)"
                />
              </>
            )}

            {/* خط عمودی راهنمای نقطه انتخابی */}
            {activeCoord && (
              <line
                x1={activeCoord.x}
                y1={padT - 5}
                x2={activeCoord.x}
                y2={svgH - padB + 4}
                stroke="rgba(255,255,255,0.28)"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            )}

            {/* نقاط کلیک‌پذیر و هاورپذیر روی نمودار */}
            {coords.map((c, idx) => {
              const isSelected = idx === selectedIndex;
              const isPos = c.pt.profitLossPercent >= 0;
              const dotColor = isPos ? '#34d399' : '#fb7185';
              const showLabel = idx === 0 || idx === coords.length - 1 || idx === selectedIndex || (coords.length <= 6);

              return (
                <g
                  key={`pt-${idx}`}
                  className="cursor-pointer"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => setSelectedIndex(idx)}
                >
                  <circle cx={c.x} cy={c.y} r="13" fill="transparent" />
                  {isSelected && (
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r="8"
                      fill={dotColor}
                      opacity="0.25"
                    />
                  )}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isSelected ? 5 : 3.3}
                    fill={dotColor}
                    stroke="#070b18"
                    strokeWidth="1.5"
                  />
                  {showLabel && (
                    <text
                      x={c.x}
                      y={svgH - 12}
                      textAnchor="middle"
                      fontSize="8.5"
                      fill={isSelected ? '#ffffff' : '#94a3b8'}
                      fontWeight={isSelected ? 'bold' : 'normal'}
                    >
                      {c.pt.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <p className="text-[10px] text-slate-400 text-center">
            برای دیدن مقدار سود یا ضرر در هر تاریخ، روی نقاط نمودار بزنید یا ماوس را حرکت دهید.
          </p>
        </div>

        {/* رکورد بیشترین سود و بیشترین ضرر طی زمان */}
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-300 font-bold text-[11px]">
              <Award className="w-3.5 h-3.5" />
              <span>بیشترین سود در این مدت</span>
            </div>
            <div dir="ltr" className="text-sm font-black text-white text-right">
              {analysis.maxProfitPoint.profitLossPercent > 0
                ? `+${analysis.maxProfitPoint.profitLossPercent}٪`
                : `${analysis.maxProfitPoint.profitLossPercent}٪`}
            </div>
            <span className="text-[10px] text-slate-400 block">
              در {analysis.maxProfitPoint.date} (<span dir="ltr" className="inline-block">{formatTomanShort(analysis.maxProfitPoint.profitLossToman)}</span>)
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/25 space-y-1">
            <div className="flex items-center gap-1.5 text-rose-300 font-bold text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>بیشترین ضرر در این مدت</span>
            </div>
            <div dir="ltr" className="text-sm font-black text-white text-right">
              {analysis.maxLossPoint.profitLossPercent > 0
                ? `+${analysis.maxLossPoint.profitLossPercent}٪`
                : `${analysis.maxLossPoint.profitLossPercent}٪`}
            </div>
            <span className="text-[10px] text-slate-400 block">
              در {analysis.maxLossPoint.date} (<span dir="ltr" className="inline-block">{formatTomanShort(analysis.maxLossPoint.profitLossToman)}</span>)
            </span>
          </div>
        </div>

        {/* مقایسه ساده با دلار، طلا و تورم */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
          <span className="text-[11px] font-bold text-sky-300 block">
            مقایسه ساده: اگر همان پول خرید را جای دیگر می‌گذاشتی چقدر می‌شد؟
          </span>

          <div className="space-y-2 text-[11px]">
            <div className="flex items-center justify-between p-2 rounded-xl bg-black/30">
              <span className="flex items-center gap-1.5 text-slate-300">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                اگر دلار خریده بودی:
              </span>
              <div className="text-left">
                <span className="font-bold text-white block">{formatTomanShort(analysis.dollarEquivalentToman)}</span>
                <span className={`text-[9.5px] ${analysis.currentValToman >= analysis.dollarEquivalentToman ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {analysis.currentValToman >= analysis.dollarEquivalentToman ? 'این دارایی جلوتر بوده' : 'از دلار عقب مانده'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl bg-black/30">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                اگر طلا خریده بودی:
              </span>
              <div className="text-left">
                <span className="font-bold text-white block">{formatTomanShort(analysis.goldEquivalentToman)}</span>
                <span className={`text-[9.5px] ${analysis.currentValToman >= analysis.goldEquivalentToman ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {analysis.currentValToman >= analysis.goldEquivalentToman ? 'این دارایی جلوتر بوده' : 'از طلا عقب مانده'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl bg-black/30">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Gauge className="w-3.5 h-3.5 text-sky-400" />
                اگر فقط هم‌پای تورم بالا می‌رفت:
              </span>
              <div className="text-left">
                <span className="font-bold text-white block">{formatTomanShort(analysis.inflationOnlyEquivalentToman)}</span>
                <span className={`text-[9.5px] ${analysis.currentValToman >= analysis.inflationOnlyEquivalentToman ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {analysis.currentValToman >= analysis.inflationOnlyEquivalentToman ? 'سپر تورمی موفق' : 'کمتر از تورم رشد کرده'}
                </span>
              </div>
            </div>
          </div>

          <div className={`p-2.5 rounded-xl text-[11px] font-bold text-center ${isOverallProfit ? 'bg-emerald-500/15 text-emerald-200' : 'bg-rose-500/15 text-rose-200'}`}>
            {isOverallProfit
              ? `در مجموع، ارزش فعلی این دارایی ${formatTomanShort(analysis.realProfitLossToman)} از ارزش واقعی پول اولیه‌ات بیشتر شده است.`
              : `در مجموع، ارزش فعلی این دارایی ${formatTomanShort(Math.abs(analysis.realProfitLossToman))} کمتر از ارزش واقعی پول اولیه‌ات به نرخ امروز است.`}
          </div>
        </div>

      </div>
    </div>
  );
};
