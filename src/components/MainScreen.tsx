import React from 'react';
import { AssetItem, DebtItem, BankTransaction, AssetCategory, AppNavTab } from '../types';
import { OrbitalAssetCircle } from './OrbitalAssetCircle';

interface MainScreenProps {
  assets: AssetItem[];
  transactions: BankTransaction[];
  debts: DebtItem[];
  futureCount?: number;
  resetSignal?: number;
  formationSignal?: number;
  onOpenAddAsset: (category?: AssetCategory, isLocked?: boolean) => void;
  onOpenAddDebt: () => void;
  onOpenCoach: () => void;
  onUpdateAsset?: (asset: AssetItem) => void;
  onDeleteAsset: (id: string) => void;
  onDrillDownCategory?: (category: AssetCategory) => void;
  onNavigateTab?: (tab: AppNavTab) => void;
}

export const MainScreen: React.FC<MainScreenProps> = ({
  assets,
  transactions,
  resetSignal,
  formationSignal,
  onOpenAddAsset,
  onUpdateAsset,
  onDeleteAsset,
}) => {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full select-none overflow-hidden">
      {/* فقط دایره ثروت در صفحه خانه */}
      <div className="w-full h-full flex items-center justify-center">
        <OrbitalAssetCircle
          assets={assets}
          transactions={transactions}
          resetSignal={resetSignal}
          formationSignal={formationSignal}
          onOpenAddModal={(cat, locked) => onOpenAddAsset(cat, locked !== undefined ? locked : true)}
          onUpdateAsset={onUpdateAsset}
          onDeleteAsset={onDeleteAsset}
        />
      </div>
    </div>
  );
};
