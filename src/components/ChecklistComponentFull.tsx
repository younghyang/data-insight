import React from 'react';
import { ChecklistComponent, ChecklistItem } from './ChecklistComponent';

interface ChecklistSectionProps {
  items: ChecklistItem[];
  onItemsChange: (items: ChecklistItem[]) => void;
}

export function ChecklistSection({ items, onItemsChange }: ChecklistSectionProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium">Checklist</h3>
      </div>
      
      <ChecklistComponent
        items={items}
        onItemsChange={onItemsChange}
      />
    </div>
  );
}