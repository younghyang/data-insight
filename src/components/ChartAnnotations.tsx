import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Pencil, Circle, Square, ArrowRight, Type, Eraser, Trash2, Save, X } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export interface Annotation {
  id: string;
  type: 'draw' | 'circle' | 'arrow' | 'text';
  points?: { x: number; y: number }[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  text?: string;
  color: string;
  timestamp: number;
}

interface ChartAnnotationsProps {
  chartId: string;
  width: number;
  height: number;
  onAnnotationsChange?: (annotations: Annotation[]) => void;
  initialAnnotations?: Annotation[];
  isDrawingMode?: boolean;
  onDrawingModeChange?: (mode: boolean) => void;
  currentTool?: 'draw' | 'circle' | 'arrow' | 'text' | 'eraser' | null; // 🎯 NEW: Tool from global toolbar
  selectedColor?: string; // 🎯 NEW: Color from global toolbar
  showToolbar?: boolean; // 🎯 NEW: Whether to show the toolbar (false for global mode)
  refreshKey?: number; // 🎯 NEW: Force refresh annotations when this changes
}

export function ChartAnnotations({
  chartId,
  width,
  height,
  onAnnotationsChange,
  initialAnnotations = [],
  isDrawingMode = false,
  onDrawingModeChange,
  currentTool: externalTool,
  selectedColor: externalColor,
  showToolbar = true,
  refreshKey
}: ChartAnnotationsProps) {
  const [currentTool, setCurrentTool] = useState<'draw' | 'circle' | 'arrow' | 'text' | 'eraser' | null>(null);
  const [annotations, setAnnotations] = useState<Annotation[]>(initialAnnotations);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<{ x: number; y: number }[]>([]);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [textInput, setTextInput] = useState('');
  const [textPosition, setTextPosition] = useState<{ x: number; y: number } | null>(null);
  const [selectedColor, setSelectedColor] = useState('#EF4444');
  
  // 🎯 Use external tool and color if provided (global mode)
  const activeTool = externalTool !== undefined ? externalTool : currentTool;
  const activeColor = externalColor !== undefined ? externalColor : selectedColor;
  
  // 🎯 NEW: Draggable toolbar state
  const [toolbarPosition, setToolbarPosition] = useState({ x: 0, y: 8 }); // Start at top-right (0 = right-aligned)
  const [isDraggingToolbar, setIsDraggingToolbar] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isToolbarInitialized, setIsToolbarInitialized] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Initialize toolbar position to top-right when it first appears
  useEffect(() => {
    if (isDrawingMode && !isToolbarInitialized && toolbarRef.current) {
      const rect = toolbarRef.current.getBoundingClientRect();
      setToolbarPosition({ x: width - rect.width - 16, y: 8 }); // 16px from right edge
      setIsToolbarInitialized(true);
    }
    if (!isDrawingMode) {
      setIsToolbarInitialized(false);
    }
  }, [isDrawingMode, width, isToolbarInitialized]);

  // Debug logging for annotation mode
  useEffect(() => {
    console.log('🎨 [ChartAnnotations] Drawing mode changed:', {
      chartId,
      isDrawingMode,
      currentTool,
      externalTool,
      activeTool,
      willShowToolbar: isDrawingMode === true,
      typeOfIsDrawingMode: typeof isDrawingMode
    });
  }, [isDrawingMode, chartId, currentTool, externalTool, activeTool]);

  // Load annotations from localStorage when component mounts or chartId changes
  useEffect(() => {
    console.log('🎨 [ChartAnnotations] Loading annotations for chartId:', chartId);
    const saved = localStorage.getItem(`chart-annotations-${chartId}`);
    console.log('🎨 [ChartAnnotations] Loaded from localStorage:', {
      chartId,
      storageKey: `chart-annotations-${chartId}`,
      hasData: !!saved,
      dataLength: saved ? JSON.parse(saved).length : 0
    });
    if (saved) {
      try {
        const parsedAnnotations = JSON.parse(saved);
        console.log('🎨 [ChartAnnotations] Setting annotations:', {
          chartId,
          count: parsedAnnotations.length,
          annotations: parsedAnnotations
        });
        setAnnotations(parsedAnnotations);
      } catch (error) {
        console.error('🎨 [ChartAnnotations] Error parsing annotations:', error);
      }
    } else {
      // 🎯 FIX: Clear annotations if nothing in localStorage
      console.log('🎨 [ChartAnnotations] No saved annotations, clearing state for chartId:', chartId);
      setAnnotations([]);
    }
  }, [chartId, refreshKey]); // 🎯 FIX: Add refreshKey as dependency to reload when cleared

  // Save annotations to localStorage whenever they change
  useEffect(() => {
    if (annotations.length > 0) {
      localStorage.setItem(`chart-annotations-${chartId}`, JSON.stringify(annotations));
      onAnnotationsChange?.(annotations);
    }
  }, [annotations, chartId, onAnnotationsChange]);

  // Redraw canvas whenever annotations change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw all annotations
    annotations.forEach(annotation => {
      ctx.strokeStyle = annotation.color;
      ctx.fillStyle = annotation.color;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (annotation.type === 'draw' && annotation.points) {
        ctx.beginPath();
        annotation.points.forEach((point, i) => {
          if (i === 0) {
            ctx.moveTo(point.x, point.y);
          } else {
            ctx.lineTo(point.x, point.y);
          }
        });
        ctx.stroke();
      } else if (annotation.type === 'circle' && annotation.x && annotation.y && annotation.width && annotation.height) {
        ctx.beginPath();
        ctx.ellipse(
          annotation.x + annotation.width / 2,
          annotation.y + annotation.height / 2,
          Math.abs(annotation.width) / 2,
          Math.abs(annotation.height) / 2,
          0,
          0,
          2 * Math.PI
        );
        ctx.stroke();
      } else if (annotation.type === 'arrow' && annotation.points && annotation.points.length === 2) {
        const [start, end] = annotation.points;
        
        // Draw line
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();

        // Draw arrowhead
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        const arrowLength = 15;
        const arrowAngle = Math.PI / 6;

        ctx.beginPath();
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(
          end.x - arrowLength * Math.cos(angle - arrowAngle),
          end.y - arrowLength * Math.sin(angle - arrowAngle)
        );
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(
          end.x - arrowLength * Math.cos(angle + arrowAngle),
          end.y - arrowLength * Math.sin(angle + arrowAngle)
        );
        ctx.stroke();
      }
    });
  }, [annotations, width, height]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    console.log('🖱️ [ChartAnnotations] Mouse down on canvas:', {
      chartId,
      activeTool,
      hasCanvas: !!canvasRef.current
    });
    
    if (!activeTool || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (activeTool === 'text') {
      setTextPosition({ x, y });
      setTimeout(() => textInputRef.current?.focus(), 100);
      return;
    }

    if (activeTool === 'eraser') {
      // Find and remove annotation near click
      const clickRadius = 20;
      const newAnnotations = annotations.filter(annotation => {
        if (annotation.points) {
          return !annotation.points.some(point => 
            Math.sqrt(Math.pow(point.x - x, 2) + Math.pow(point.y - y, 2)) < clickRadius
          );
        }
        if (annotation.x && annotation.y) {
          return !(
            x >= annotation.x && 
            x <= annotation.x + (annotation.width || 0) &&
            y >= annotation.y && 
            y <= annotation.y + (annotation.height || 0)
          );
        }
        return true;
      });
      
      if (newAnnotations.length < annotations.length) {
        setAnnotations(newAnnotations);
        toast.success('Annotation removed');
      }
      return;
    }

    setIsDrawing(true);
    setStartPoint({ x, y });
    
    if (activeTool === 'draw') {
      setCurrentPath([{ x, y }]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPoint || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear and redraw
    ctx.clearRect(0, 0, width, height);
    
    // Redraw existing annotations
    annotations.forEach(annotation => {
      ctx.strokeStyle = annotation.color;
      ctx.fillStyle = annotation.color;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (annotation.type === 'draw' && annotation.points) {
        ctx.beginPath();
        annotation.points.forEach((point, i) => {
          if (i === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
      } else if (annotation.type === 'circle' && annotation.x && annotation.y && annotation.width && annotation.height) {
        ctx.beginPath();
        ctx.ellipse(
          annotation.x + annotation.width / 2,
          annotation.y + annotation.height / 2,
          Math.abs(annotation.width) / 2,
          Math.abs(annotation.height) / 2,
          0,
          0,
          2 * Math.PI
        );
        ctx.stroke();
      } else if (annotation.type === 'arrow' && annotation.points && annotation.points.length === 2) {
        const [start, end] = annotation.points;
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
        
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        const arrowLength = 15;
        const arrowAngle = Math.PI / 6;
        ctx.beginPath();
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(end.x - arrowLength * Math.cos(angle - arrowAngle), end.y - arrowLength * Math.sin(angle - arrowAngle));
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(end.x - arrowLength * Math.cos(angle + arrowAngle), end.y - arrowLength * Math.sin(angle + arrowAngle));
        ctx.stroke();
      }
    });

    // Draw current shape
    ctx.strokeStyle = activeColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (activeTool === 'draw') {
      const newPath = [...currentPath, { x, y }];
      setCurrentPath(newPath);
      
      ctx.beginPath();
      newPath.forEach((point, i) => {
        if (i === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
    } else if (activeTool === 'circle') {
      ctx.beginPath();
      const radiusX = Math.abs(x - startPoint.x) / 2;
      const radiusY = Math.abs(y - startPoint.y) / 2;
      const centerX = Math.min(startPoint.x, x) + radiusX;
      const centerY = Math.min(startPoint.y, y) + radiusY;
      ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
      ctx.stroke();
    } else if (activeTool === 'arrow') {
      ctx.beginPath();
      ctx.moveTo(startPoint.x, startPoint.y);
      ctx.lineTo(x, y);
      ctx.stroke();

      // Draw arrowhead
      const angle = Math.atan2(y - startPoint.y, x - startPoint.x);
      const arrowLength = 15;
      const arrowAngle = Math.PI / 6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - arrowLength * Math.cos(angle - arrowAngle), y - arrowLength * Math.sin(angle - arrowAngle));
      ctx.moveTo(x, y);
      ctx.lineTo(x - arrowLength * Math.cos(angle + arrowAngle), y - arrowLength * Math.sin(angle + arrowAngle));
      ctx.stroke();
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPoint || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let newAnnotation: Annotation | null = null;

    if (activeTool === 'draw' && currentPath.length > 1) {
      newAnnotation = {
        id: Date.now().toString(),
        type: 'draw',
        points: currentPath,
        color: activeColor,
        timestamp: Date.now()
      };
    } else if (activeTool === 'circle') {
      newAnnotation = {
        id: Date.now().toString(),
        type: 'circle',
        x: Math.min(startPoint.x, x),
        y: Math.min(startPoint.y, y),
        width: Math.abs(x - startPoint.x),
        height: Math.abs(y - startPoint.y),
        color: activeColor,
        timestamp: Date.now()
      };
    } else if (activeTool === 'arrow') {
      newAnnotation = {
        id: Date.now().toString(),
        type: 'arrow',
        points: [startPoint, { x, y }],
        color: activeColor,
        timestamp: Date.now()
      };
    }

    if (newAnnotation) {
      setAnnotations([...annotations, newAnnotation]);
    }

    setIsDrawing(false);
    setCurrentPath([]);
    setStartPoint(null);
  };

  const handleTextSubmit = () => {
    if (textInput.trim() && textPosition) {
      const newAnnotation: Annotation = {
        id: Date.now().toString(),
        type: 'text',
        x: textPosition.x,
        y: textPosition.y,
        text: textInput,
        color: activeColor,
        timestamp: Date.now()
      };
      
      setAnnotations([...annotations, newAnnotation]);
      setTextInput('');
      setTextPosition(null);
      toast.success('Comment added');
    }
  };

  const handleClearAll = () => {
    if (annotations.length > 0) {
      setAnnotations([]);
      localStorage.removeItem(`chart-annotations-${chartId}`);
      toast.success('All annotations cleared');
    }
  };

  // Reset tool when exiting drawing mode
  useEffect(() => {
    if (!isDrawingMode) {
      setCurrentTool(null);
    }
  }, [isDrawingMode]);

  const colors = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

  // 🎯 NEW: Handle toolbar drag
  const handleToolbarMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!toolbarRef.current) return;
    const rect = toolbarRef.current.getBoundingClientRect();
    setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setIsDraggingToolbar(true);
    e.preventDefault();
    e.stopPropagation();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingToolbar) return;
      
      // Allow free movement with no restrictions
      setToolbarPosition({ 
        x: e.clientX - dragOffset.x, 
        y: e.clientY - dragOffset.y 
      });
    };

    const handleMouseUp = () => {
      setIsDraggingToolbar(false);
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
    <div className="relative">
      {/* Drawing Controls - Only show tools when in drawing mode AND showToolbar is true */}
      {isDrawingMode && showToolbar && (
        <div
          ref={toolbarRef}
          className="absolute z-50"
          style={{
            left: `${toolbarPosition.x}px`,
            top: `${toolbarPosition.y}px`
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            <Card className="p-2 shadow-xl border-slate-200 select-none">
              <div className="space-y-2">
                {/* 🎯 Drag Handle - Separate clickable area */}
                <div 
                  onMouseDown={handleToolbarMouseDown}
                  className="text-center text-[10px] text-gray-400 font-medium -mb-1 cursor-grab active:cursor-grabbing py-1 -mt-1 bg-slate-50/50 rounded-t hover:bg-slate-100/50 transition-colors"
                >
                  ⋮⋮ DRAG TO MOVE
                </div>
                
                {/* Tool Selection */}
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant={currentTool === 'draw' ? 'default' : 'ghost'}
                    onClick={() => setCurrentTool('draw')}
                    className="h-8 w-8 p-0"
                    title="Free Draw"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={currentTool === 'circle' ? 'default' : 'ghost'}
                    onClick={() => setCurrentTool('circle')}
                    className="h-8 w-8 p-0"
                    title="Circle"
                  >
                    <Circle className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={currentTool === 'arrow' ? 'default' : 'ghost'}
                    onClick={() => setCurrentTool('arrow')}
                    className="h-8 w-8 p-0"
                    title="Arrow"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={currentTool === 'text' ? 'default' : 'ghost'}
                    onClick={() => setCurrentTool('text')}
                    className="h-8 w-8 p-0"
                    title="Add Comment"
                  >
                    <Type className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={currentTool === 'eraser' ? 'default' : 'ghost'}
                    onClick={() => setCurrentTool('eraser')}
                    className="h-8 w-8 p-0"
                    title="Eraser"
                  >
                    <Eraser className="h-4 w-4" />
                  </Button>
                </div>

                {/* Color Picker */}
                <div className="flex items-center gap-1 pt-1 border-t border-slate-200">
                  {colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`h-6 w-6 rounded-full transition-transform ${
                        selectedColor === color ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : ''
                      }`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 pt-1 border-t border-slate-200">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleClearAll}
                    className="h-8 flex-1 text-xs"
                    disabled={annotations.length === 0}
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Clear
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onDrawingModeChange?.(false)}
                    className="h-8 w-8 p-0"
                    title="Close"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      )}

      {/* Canvas for Drawing */}
      {isDrawingMode && (
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            setIsDrawing(false);
            setCurrentPath([]);
          }}
          className="absolute inset-0 z-40"
          style={{
            cursor: activeTool === 'eraser' ? 'crosshair' : activeTool ? 'crosshair' : 'default'
          }}
        />
      )}

      {/* Text Annotations Overlay */}
      {annotations.filter(a => a.type === 'text').map(annotation => (
        <div
          key={annotation.id}
          className="absolute z-40 pointer-events-none"
          style={{
            left: annotation.x,
            top: annotation.y,
          }}
        >
          <div 
            className="bg-white px-3 py-2 rounded-lg shadow-lg border-2 text-sm font-medium max-w-xs"
            style={{ 
              borderColor: annotation.color,
              color: annotation.color 
            }}
          >
            {annotation.text}
          </div>
        </div>
      ))}

      {/* Text Input Modal */}
      <AnimatePresence>
        {textPosition && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute z-50"
            style={{
              left: textPosition.x,
              top: textPosition.y,
            }}
          >
            <Card className="p-3 shadow-xl border-2" style={{ borderColor: activeColor }}>
              <div className="space-y-2">
                <input
                  ref={textInputRef}
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleTextSubmit();
                    if (e.key === 'Escape') {
                      setTextInput('');
                      setTextPosition(null);
                    }
                  }}
                  placeholder="Enter comment..."
                  className="w-64 px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleTextSubmit}
                    className="flex-1 bg-[#3B82F6] hover:bg-[#2563EB]"
                  >
                    Add
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setTextInput('');
                      setTextPosition(null);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}