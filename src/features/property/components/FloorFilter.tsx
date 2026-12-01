import React from 'react';
import { cn } from '../../../utils/classNames';

interface FloorFilterProps {
  selectedFloor: number | null;
  onSelectFloor: (floor: number | null) => void;
  floors: number[];
  floorCounts?: Record<number, number>;
  totalRooms?: number;
}

export const FloorFilter: React.FC<FloorFilterProps> = ({
  selectedFloor,
  onSelectFloor,
  floors,
  floorCounts = {},
  totalRooms,
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 select-none no-scrollbar">
      <button
        onClick={() => onSelectFloor(null)}
        className={cn(
          'px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer',
          selectedFloor === null
            ? 'bg-blue-600 text-white shadow-xs'
            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
        )}
      >
        <span>Tất cả các tầng</span>
        {totalRooms !== undefined && (
          <span
            className={cn(
              'px-1.5 py-0.2 rounded-full text-[10px] font-bold',
              selectedFloor === null ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
            )}
          >
            {totalRooms}
          </span>
        )}
      </button>

      {floors.map((floor) => {
        const isSelected = selectedFloor === floor;
        const count = floorCounts[floor];

        return (
          <button
            key={floor}
            onClick={() => onSelectFloor(floor)}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer',
              isSelected
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
            )}
          >
            <span>Tầng {floor}</span>
            {count !== undefined && (
              <span
                className={cn(
                  'px-1.5 py-0.2 rounded-full text-[10px] font-bold',
                  isSelected ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
