import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { 
  Bold, 
  Italic, 
  Underline, 
  Strikethrough,
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Code,
  Link,
  Image,
  Table,
  Highlighter,
  Type,
  Save,
  Undo,
  Redo,
  ChevronDown,
  Palette,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Copy,
  Scissors,
  Clipboard,
  Search,
  Hash,
  Calendar,
  Clock,
  Zap,
  Sparkles,
  Brain,
  Target,
  FileText,
  Download,
  Upload,
  X
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { motion, AnimatePresence } from 'motion/react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSave?: () => void;
  placeholder?: string;
  className?: string;
}

interface EditorAction {
  id: string;
  timestamp: Date;
  action: string;
  content: string;
}

const FONT_FAMILIES = [
  { value: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif', label: 'System' },
  { value: 'Inter', label: 'Inter' },
  { value: 'Georgia', label: 'Georgia' },
  { value: 'Times New Roman', label: 'Times' },
  { value: 'Arial', label: 'Arial' },
  { value: 'Helvetica', label: 'Helvetica' },
  { value: 'Monaco', label: 'Monaco (Code)' },
  { value: 'Consolas', label: 'Consolas (Code)' }
];

const FONT_SIZES = [
  { value: '10px', label: '10px' },
  { value: '12px', label: '12px' },
  { value: '14px', label: '14px' },
  { value: '16px', label: '16px' },
  { value: '18px', label: '18px' },
  { value: '20px', label: '20px' },
  { value: '24px', label: '24px' },
  { value: '28px', label: '28px' },
  { value: '32px', label: '32px' },
  { value: '36px', label: '36px' }
];

const TEXT_COLORS = [
  '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00', 
  '#ff00ff', '#00ffff', '#ff8000', '#8000ff', '#0080ff', '#80ff00',
  '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'
];

const HIGHLIGHT_COLORS = [
  '#ffff00', '#00ff00', '#ff00ff', '#00ffff', '#ff8000', '#8000ff',
  '#ffe6e6', '#e6ffe6', '#e6e6ff', '#fff0e6', '#f0e6ff', '#e6f0ff'
];

export function RichTextEditor({ 
  value, 
  onChange, 
  onSave, 
  placeholder = "Start writing your notes...",
  className = ""
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = useState('16px');
  const [fontFamily, setFontFamily] = useState('system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [history, setHistory] = useState<EditorAction[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [showAiPanel, setShowAiPanel] = useState(false);

  // Auto-save functionality
  useEffect(() => {
    const autoSaveInterval = setInterval(() => {
      if (value && onSave) {
        onSave();
      }
    }, 30000); // Auto-save every 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [value, onSave]);

  // Update word and character count
  useEffect(() => {
    const text = editorRef.current?.innerText || '';
    setWordCount(text.trim().split(/\s+/).filter(word => word.length > 0).length);
    setCharCount(text.length);
  }, [value]);

  const executeCommand = useCallback((command: string, value?: string) => {
    document.execCommand(command, false, value);
    updateContent();
  }, []);

  const updateContent = useCallback(() => {
    if (editorRef.current) {
      const content = editorRef.current.innerHTML;
      onChange(content);
      
      // Add to history
      setHistory(prev => [...prev.slice(-9), {
        id: Date.now().toString(),
        timestamp: new Date(),
        action: 'edit',
        content: content.substring(0, 50) + '...'
      }]);
    }
  }, [onChange]);

  const handleFontChange = (property: string, value: string) => {
    if (property === 'size') {
      setFontSize(value);
    } else if (property === 'family') {
      setFontFamily(value);
    }
    
    if (editorRef.current) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        if (!range.collapsed) {
          const span = document.createElement('span');
          if (property === 'size') {
            span.style.fontSize = value;
          } else if (property === 'family') {
            span.style.fontFamily = value;
          }
          try {
            range.surroundContents(span);
            updateContent();
          } catch (e) {
            console.warn('Could not apply font change to selection');
          }
        }
      }
    }
  };

  const insertTable = () => {
    const tableHTML = `
      <table style="border-collapse: collapse; width: 100%; margin: 10px 0;">
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;">Cell 1</td>
          <td style="border: 1px solid #ddd; padding: 8px;">Cell 2</td>
        </tr>
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;">Cell 3</td>
          <td style="border: 1px solid #ddd; padding: 8px;">Cell 4</td>
        </tr>
      </table>
    `;
    executeCommand('insertHTML', tableHTML);
  };

  const insertLink = () => {
    const url = prompt('Enter URL:');
    if (url) {
      executeCommand('createLink', url);
    }
  };

  const applyColor = (color: string, isHighlight = false) => {
    if (isHighlight) {
      executeCommand('backColor', color);
    } else {
      executeCommand('foreColor', color);
    }
  };

  const insertTimestamp = () => {
    const timestamp = new Date().toLocaleString();
    executeCommand('insertHTML', `<span style="color: #666; font-size: 0.9em;">[${timestamp}]</span> `);
  };

  const insertTemplate = (template: string) => {
    const templates = {
      meeting: `
        <h3>Meeting Notes - ${new Date().toLocaleDateString()}</h3>
        <p><strong>Attendees:</strong> </p>
        <p><strong>Agenda:</strong></p>
        <ul><li></li></ul>
        <p><strong>Discussion:</strong></p>
        <p><strong>Action Items:</strong></p>
        <ul><li></li></ul>
        <p><strong>Next Steps:</strong></p>
      `,
      todo: `
        <h3>Task List - ${new Date().toLocaleDateString()}</h3>
        <ul>
          <li>☐ </li>
          <li>☐ </li>
          <li>☐ </li>
        </ul>
      `,
      project: `
        <h3>Project Notes - ${new Date().toLocaleDateString()}</h3>
        <p><strong>Objective:</strong> </p>
        <p><strong>Timeline:</strong> </p>
        <p><strong>Resources:</strong></p>
        <ul><li></li></ul>
        <p><strong>Milestones:</strong></p>
        <ul><li></li></ul>
        <p><strong>Risks:</strong></p>
        <ul><li></li></ul>
      `
    };
    executeCommand('insertHTML', templates[template as keyof typeof templates] || '');
  };

  const generateAiSuggestion = async () => {
    setShowAiPanel(true);
    setAiSuggestion('Analyzing your content...');
    
    // Simulate AI processing
    setTimeout(() => {
      const suggestions = [
        "Consider adding more specific metrics to support your points.",
        "Break this section into bullet points for better readability.",
        "Add a summary section at the end to reinforce key takeaways.",
        "Include actionable next steps based on your analysis.",
        "Consider adding visual elements like charts or diagrams."
      ];
      
      setAiSuggestion(suggestions[Math.floor(Math.random() * suggestions.length)]);
    }, 1500);
  };

  const exportContent = () => {
    const content = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Exported Notes</title>
          <style>
            body { font-family: ${fontFamily}; font-size: ${fontSize}; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
            h1, h2, h3 { color: #333; }
            table { border-collapse: collapse; width: 100%; }
            td, th { border: 1px solid #ddd; padding: 8px; }
          </style>
        </head>
        <body>
          ${value}
        </body>
      </html>
    `;

    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notes-${new Date().toISOString().split('T')[0]}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const EditorContent = () => (
    <div className="relative flex-1 flex flex-col">
      {/* Advanced Toolbar */}
      <div className="bg-gradient-to-r from-muted/50 to-muted/30 border-b p-3 flex flex-wrap items-center gap-2">
        {/* Font Controls */}
        <div className="flex items-center gap-2 bg-white/70 backdrop-blur-sm rounded-lg p-1">
          <Select value={fontFamily} onValueChange={(value) => handleFontChange('family', value)}>
            <SelectTrigger className="w-28 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FONT_FAMILIES.map(font => (
                <SelectItem key={font.value} value={font.value}>
                  {font.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={fontSize} onValueChange={(value) => handleFontChange('size', value)}>
            <SelectTrigger className="w-16 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FONT_SIZES.map(size => (
                <SelectItem key={size.value} value={size.value}>
                  {size.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* Text Formatting */}
        <div className="flex items-center bg-white/70 backdrop-blur-sm rounded-lg p-1">
          <Button variant="ghost" size="sm" onClick={() => executeCommand('bold')} className="h-8 w-8 p-0">
            <Bold className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => executeCommand('italic')} className="h-8 w-8 p-0">
            <Italic className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => executeCommand('underline')} className="h-8 w-8 p-0">
            <Underline className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => executeCommand('strikeThrough')} className="h-8 w-8 p-0">
            <Strikethrough className="h-4 w-4" />
          </Button>
        </div>

        {/* Colors */}
        <div className="flex items-center bg-white/70 backdrop-blur-sm rounded-lg p-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Type className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48">
              <div className="grid grid-cols-6 gap-1">
                {TEXT_COLORS.map(color => (
                  <button
                    key={color}
                    className="w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    onClick={() => applyColor(color)}
                  />
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Highlighter className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48">
              <div className="grid grid-cols-6 gap-1">
                {HIGHLIGHT_COLORS.map(color => (
                  <button
                    key={color}
                    className="w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    onClick={() => applyColor(color, true)}
                  />
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* Alignment */}
        <div className="flex items-center bg-white/70 backdrop-blur-sm rounded-lg p-1">
          <Button variant="ghost" size="sm" onClick={() => executeCommand('justifyLeft')} className="h-8 w-8 p-0">
            <AlignLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => executeCommand('justifyCenter')} className="h-8 w-8 p-0">
            <AlignCenter className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => executeCommand('justifyRight')} className="h-8 w-8 p-0">
            <AlignRight className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => executeCommand('justifyFull')} className="h-8 w-8 p-0">
            <AlignJustify className="h-4 w-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* Lists and Blocks */}
        <div className="flex items-center bg-white/70 backdrop-blur-sm rounded-lg p-1">
          <Button variant="ghost" size="sm" onClick={() => executeCommand('insertUnorderedList')} className="h-8 w-8 p-0">
            <List className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => executeCommand('insertOrderedList')} className="h-8 w-8 p-0">
            <ListOrdered className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => executeCommand('formatBlock', 'blockquote')} className="h-8 w-8 p-0">
            <Quote className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => executeCommand('formatBlock', 'pre')} className="h-8 w-8 p-0">
            <Code className="h-4 w-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* Insert Tools */}
        <div className="flex items-center bg-white/70 backdrop-blur-sm rounded-lg p-1">
          <Button variant="ghost" size="sm" onClick={insertLink} className="h-8 w-8 p-0">
            <Link className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={insertTable} className="h-8 w-8 p-0">
            <Table className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={insertTimestamp} className="h-8 w-8 p-0">
            <Clock className="h-4 w-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* Smart Tools */}
        <div className="flex items-center bg-white/70 backdrop-blur-sm rounded-lg p-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">
                <FileText className="h-4 w-4 mr-1" />
                Templates
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48">
              <div className="space-y-1">
                <Button variant="ghost" size="sm" onClick={() => insertTemplate('meeting')} className="w-full justify-start text-xs">
                  <Target className="h-4 w-4 mr-2" />
                  Meeting Notes
                </Button>
                <Button variant="ghost" size="sm" onClick={() => insertTemplate('todo')} className="w-full justify-start text-xs">
                  <Hash className="h-4 w-4 mr-2" />
                  Task List
                </Button>
                <Button variant="ghost" size="sm" onClick={() => insertTemplate('project')} className="w-full justify-start text-xs">
                  <Zap className="h-4 w-4 mr-2" />
                  Project Notes
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="ghost" size="sm" onClick={generateAiSuggestion} className="h-8 px-2 text-xs">
            <Brain className="h-4 w-4 mr-1" />
            AI Help
          </Button>
        </div>

        <div className="flex-1" />

        {/* View Controls */}
        <div className="flex items-center bg-white/70 backdrop-blur-sm rounded-lg p-1">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowSearch(!showSearch)} 
            className="h-8 w-8 p-0"
          >
            <Search className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowPreview(!showPreview)} 
            className="h-8 w-8 p-0"
          >
            {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsFullscreen(!isFullscreen)} 
            className="h-8 w-8 p-0"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>

        {/* Save & Export */}
        <div className="flex items-center bg-gradient-to-r from-primary/10 to-secondary/10 backdrop-blur-sm rounded-lg p-1">
          <Button variant="ghost" size="sm" onClick={exportContent} className="h-8 px-2 text-xs">
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
          {onSave && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onSave}
              className="h-8 px-2 text-xs bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white font-medium"
            >
              <Save className="h-4 w-4 mr-1" />
              Save
            </Button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <AnimatePresence>
        {showSearch && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-b bg-muted/30 p-2"
          >
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search in document..."
                className="flex-1 h-8"
              />
              <Button variant="ghost" size="sm" onClick={() => setShowSearch(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editor Content */}
      <div className="flex-1 flex">
        {/* Main Editor */}
        <div className={`flex-1 ${showPreview ? 'w-1/2' : 'w-full'} relative`}>
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={updateContent}
            onBlur={updateContent}
            className="h-full p-6 focus:outline-none overflow-y-auto bg-gradient-to-br from-white to-blue-50/30"
            style={{ 
              fontSize, 
              fontFamily,
              minHeight: isFullscreen ? 'calc(100vh - 200px)' : '300px'
            }}
            dangerouslySetInnerHTML={{ __html: value }}
            data-placeholder={placeholder}
          />
        </div>

        {/* Preview Panel */}
        <AnimatePresence>
          {showPreview && (
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: '50%', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="border-l bg-muted/10 overflow-y-auto"
            >
              <div className="p-6 bg-white">
                <h3 className="text-sm font-medium text-muted-foreground mb-4 flex items-center">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </h3>
                <div 
                  dangerouslySetInnerHTML={{ __html: value }}
                  className="prose prose-sm max-w-none"
                  style={{ fontSize, fontFamily }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AI Suggestion Panel */}
      <AnimatePresence>
        {showAiPanel && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t bg-gradient-to-r from-primary/5 to-secondary/5 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-gradient-to-r from-primary to-secondary rounded-lg">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-medium mb-1">AI Writing Assistant</h4>
                <p className="text-sm text-muted-foreground">{aiSuggestion}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setShowAiPanel(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status Bar */}
      <div className="border-t bg-muted/20 px-4 py-2 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>{wordCount} words</span>
          <span>{charCount} characters</span>
          <Badge variant="outline" className="text-xs">
            Auto-save enabled
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <span>Last saved: {history[history.length - 1]?.timestamp.toLocaleTimeString()}</span>
          )}
        </div>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col">
        <EditorContent />
      </div>
    );
  }

  return (
    <div className={`richtext-container border rounded-xl overflow-hidden bg-white shadow-lg ${className}`}>
      <EditorContent />

      <style>{`
        [contenteditable]:empty::before {
          content: attr(data-placeholder);
          color: #9ca3af;
          font-style: italic;
        }
        
        [contenteditable] h1 {
          font-size: 2rem;
          font-weight: 700;
          margin: 1rem 0;
          color: #1a1d29;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        [contenteditable] h2 {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 0.8rem 0;
          color: #3b82f6;
        }
        
        [contenteditable] h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 0.6rem 0;
          color: #8b5cf6;
        }
        
        [contenteditable] ul, [contenteditable] ol {
          margin: 0.5rem 0;
          padding-left: 2rem;
        }
        
        [contenteditable] li {
          margin: 0.25rem 0;
        }
        
        [contenteditable] blockquote {
          margin: 1rem 0;
          padding: 1rem 1.5rem;
          border-left: 4px solid #3b82f6;
          background: linear-gradient(to right, #f8fafc, #e2e8f0);
          font-style: italic;
        }
        
        [contenteditable] pre {
          background: #1e293b;
          color: #e2e8f0;
          padding: 1rem;
          border-radius: 0.5rem;
          overflow-x: auto;
          font-family: 'Monaco', 'Consolas', monospace;
        }
        
        [contenteditable] table {
          border-collapse: collapse;
          width: 100%;
          margin: 1rem 0;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          border-radius: 0.5rem;
          overflow: hidden;
        }
        
        [contenteditable] td, [contenteditable] th {
          border: 1px solid #e2e8f0;
          padding: 0.75rem;
          text-align: left;
        }
        
        [contenteditable] th {
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          color: white;
          font-weight: 600;
        }
        
        [contenteditable] tr:nth-child(even) {
          background: #f8fafc;
        }
        
        [contenteditable] a {
          color: #3b82f6;
          text-decoration: underline;
          font-weight: 500;
        }
        
        [contenteditable] a:hover {
          color: #8b5cf6;
        }
      `}</style>
    </div>
  );
}