import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Pencil, Circle, ArrowRight, Type, Eraser, Trash2, X, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export type AnnotationTool = 'draw' | 'circle' | 'arrow' | 'text' | 'eraser' | null;

interface GlobalAnnotationToolbarProps {
  onToolChange: (tool: AnnotationTool) => void;
  onColorChange: (color: string) => void;
  onClearAll: () => void;
  onClearChart?: (chartId: string) => void; // 🎯 NEW: Clear specific chart
  onClose: () => void;
  currentTool: AnnotationTool;
  selectedColor: string;
  availableCharts?: Array<{ id: string; fileName?: string; analysisId?: string }>; // 🎯 NEW: Available charts
}

export function GlobalAnnotationToolbar({
  onToolChange,
  onColorChange,
  onClearAll,
  onClearChart,
  onClose,
  currentTool,
  selectedColor,
  availableCharts,
}: GlobalAnnotationToolbarProps) {
  const [toolbarPosition, setToolbarPosition] = useState({ x: 20, y: 80 });
  const [isDraggingToolbar, setIsDraggingToolbar] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const toolbarRef = useRef<HTMLDivElement>(null);

  const colors = [
    { value: '#EF4444', label: 'Red' },
    { value: '#F59E0B', label: 'Orange' },
    { value: '#10B981', label: 'Green' },
    { value: '#3B82F6', label: 'Blue' },
    { value: '#8B5CF6', label: 'Purple' },
    { value: '#000000', label: 'Black' },
  ];

  const tools = [
    { type: 'draw' as const, icon: Pencil, label: 'Draw' },
    { type: 'circle' as const, icon: Circle, label: 'Circle' },
    { type: 'arrow' as const, icon: ArrowRight, label: 'Arrow' },
    { type: 'text' as const, icon: Type, label: 'Text' },
    { type: 'eraser' as const, icon: Eraser, label: 'Eraser' },
  ];

  // Dragging handlers
  const handleToolbarMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDraggingToolbar(true);
    const rect = toolbarRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingToolbar) {
        setToolbarPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y
        });
      }
    };

    const handleMouseUp = () => {
      if (isDraggingToolbar) {
        setIsDraggingToolbar(false);
      }
    };

    if (isDraggingToolbar) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingToolbar, dragOffset]);

  return (
    <div
      ref={toolbarRef}
      className="fixed z-[9999]"
      style={{
        left: `${toolbarPosition.x}px`,
        top: `${toolbarPosition.y}px`,
        pointerEvents: 'auto'
      }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <Card className="p-2 shadow-2xl border-slate-300 select-none bg-white/95 backdrop-blur-sm max-w-[90vw]">
          <div className="space-y-2">
            {/* Drag Handle */}
            <div 
              onMouseDown={handleToolbarMouseDown}
              className="text-center text-[10px] text-gray-400 font-medium -mb-1 cursor-grab active:cursor-grabbing py-1 -mt-1 bg-slate-50/50 rounded-t hover:bg-slate-100/50 transition-colors"
            >
              ⋮⋮ DRAG TO MOVE
            </div>
            
            {/* Tools */}
            <div className="flex gap-1 flex-wrap">
              {tools.map(({ type, icon: Icon, label }) => (
                <Button
                  key={type}
                  variant={currentTool === type ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onToolChange(type)}
                  className={`h-8 w-8 p-0 sm:h-9 sm:w-9 ${
                    currentTool === type
                      ? 'bg-[#3B82F6] hover:bg-[#2563EB] text-white border-[#3B82F6]'
                      : 'hover:bg-slate-100'
                  }`}
                  title={label}
                >
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Button>
              ))}
            </div>

            {/* Color Palette */}
            <div className="flex gap-1 pt-1 border-t border-slate-200 flex-wrap">
              {colors.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => onColorChange(value)}
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 transition-all hover:scale-110 ${
                    selectedColor === value
                      ? 'border-slate-800 ring-2 ring-[#3B82F6] ring-offset-1'
                      : 'border-slate-300 hover:border-slate-400'
                  }`}
                  style={{ backgroundColor: value }}
                  title={label}
                />
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-1 pt-1 border-t border-slate-200 flex-wrap">
              {/* Clear Specific Chart Dropdown */}
              {availableCharts && availableCharts.length > 0 && onClearChart && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-8 text-xs hover:bg-red-50 hover:text-red-600 hover:border-red-300"
                      title="Clear specific chart"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Clear
                      <ChevronDown className="h-3 w-3 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56">
                    {availableCharts.map((chart, index) => (
                      <DropdownMenuItem
                        key={chart.id}
                        onClick={() => {
                          console.log('🎯 Clearing chart:', {
                            id: chart.id,
                            analysisId: chart.analysisId,
                            fileName: chart.fileName
                          });
                          onClearChart(chart.id || chart.analysisId); // 🎯 FIX: Use unique chart.id first, not analysisId
                        }}
                      >
                        {chart.fileName || `Chart ${index + 1}`}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0 hover:bg-slate-100"
                title="Exit annotation mode"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}