import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from './ui/button';
import { 
  Bold, 
  Italic, 
  Type,
  List,
  CheckSquare,
  Quote,
  Code,
  Sparkles,
  Check,
  Mic,
  ChevronRight,
  ChevronLeft,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MeetingNotesRedesignedProps {
  value: string;
  onChange: (value: string) => void;
  onSave?: () => void;
  meetingTitle?: string;
  participants?: Array<{ id: string; name: string; avatar?: string; color: string }>;
  isLive?: boolean;
  className?: string;
  analysisId?: string;
}

interface Task {
  id: string;
  text: string;
  completed: boolean;
  dueDate?: string;
}

export function MeetingNotesRedesigned({
  value,
  onChange,
  onSave,
  meetingTitle = 'Untitled Meeting',
  participants = [],
  isLive = false,
  className = '',
  analysisId
}: MeetingNotesRedesignedProps) {
  const [title, setTitle] = useState(meetingTitle);
  const [content, setContent] = useState(value);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [savedRecently, setSavedRecently] = useState(false);
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);
  const [showSelectionToolbar, setShowSelectionToolbar] = useState(false);
  const [toolbarPosition, setToolbarPosition] = useState({ x: 0, y: 0 });
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{ text: string; position: number } | null>(null);
  
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  // Sync with parent value
  useEffect(() => {
    if (value !== content) {
      setContent(value);
    }
  }, [value]);

  // Auto-save mechanism
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onSave && content !== value) {
        onSave();
        setSavedRecently(true);
        setTimeout(() => setSavedRecently(false), 2000);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [content, title, onSave, value]);

  // Sync content with parent
  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    onChange(newContent);
  };

  // Auto-detect tasks from content
  useEffect(() => {
    const taskPatterns = [
      /- \[ \] (.*)/g,
      /☐ (.*)/g,
      /TODO: (.*)/gi,
      /Action: (.*)/gi,
      /Follow up: (.*)/gi,
      /We should (.*)/gi
    ];

    const detectedTasks: Task[] = [];
    taskPatterns.forEach((pattern) => {
      const matches = [...content.matchAll(pattern)];
      matches.forEach((match) => {
        if (match[1] && match[1].trim()) {
          detectedTasks.push({
            id: `task-${Date.now()}-${Math.random()}`,
            text: match[1].trim(),
            completed: false
          });
        }
      });
    });

    // Only update if tasks have changed
    if (detectedTasks.length > 0 && JSON.stringify(detectedTasks) !== JSON.stringify(tasks)) {
      setTasks(detectedTasks.slice(0, 10)); // Limit to 10 tasks
    }
  }, [content]);

  // Handle text selection for floating toolbar
  const handleSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setToolbarPosition({
        x: rect.left + rect.width / 2,
        y: rect.top - 60
      });
      setShowSelectionToolbar(true);
    } else {
      setShowSelectionToolbar(false);
    }
  }, []);

  // Format commands
  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Focus mode toggle: Cmd/Ctrl + Shift + F
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'f') {
        e.preventDefault();
        setIsFocusMode(!isFocusMode);
      }

      // Save: Cmd/Ctrl + S
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        if (onSave) {
          onSave();
          setSavedRecently(true);
          setTimeout(() => setSavedRecently(false), 2000);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusMode, onSave]);

  // AI suggestion simulation (would be real AI in production)
  const triggerAiSuggestion = () => {
    const lowercaseContent = content.toLowerCase();
    if (lowercaseContent.includes('we should') || 
        lowercaseContent.includes('let\'s') || 
        lowercaseContent.includes('need to')) {
      setAiSuggestion({
        text: 'Convert to task',
        position: content.length
      });
    }
  };

  // Toggle task completion
  const toggleTask = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  const completedTasksCount = tasks.filter(t => t.completed).length;
  const totalTasksCount = tasks.length;

  return (
    <div className={`relative min-h-screen bg-[#FAFAFC] ${className}`}>
      {/* Focus Mode Overlay */}
      {isFocusMode && (
        <div className="fixed inset-0 bg-black/40 z-10 pointer-events-none transition-all duration-300" />
      )}

      {/* Top Bar - Ultra Minimal */}
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200/50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Left: Editable Title */}
          <input
            ref={titleRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-2xl font-medium text-slate-900 bg-transparent border-none outline-none focus:ring-0 placeholder:text-slate-400 flex-1 max-w-md"
            placeholder="Meeting title..."
          />

          {/* Right: Participants + Live + Save */}
          <div className="flex items-center gap-4">
            {/* Participants */}
            {participants.length > 0 && (
              <div className="flex -space-x-2">
                {participants.slice(0, 3).map((participant) => (
                  <div
                    key={participant.id}
                    className="w-8 h-8 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-xs font-medium text-white"
                    style={{ backgroundColor: participant.color }}
                    title={participant.name}
                  >
                    {participant.avatar ? (
                      <img src={participant.avatar} alt={participant.name} className="w-full h-full rounded-full" />
                    ) : (
                      participant.name.charAt(0).toUpperCase()
                    )}
                  </div>
                ))}
                {participants.length > 3 && (
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 shadow-sm flex items-center justify-center text-xs font-medium text-slate-600">
                    +{participants.length - 3}
                  </div>
                )}
              </div>
            )}

            {/* Live Indicator */}
            {isLive && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-full border border-green-200">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs font-medium text-green-700">Live</span>
              </div>
            )}

            {/* Save Indicator */}
            <AnimatePresence>
              {savedRecently && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex items-center gap-2 text-slate-600"
                >
                  <Check className="w-4 h-4 text-green-600" />
                  <span className="text-sm">Saved</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 py-8 flex gap-6 relative z-10">
        {/* Main Editor Canvas */}
        <div className={`transition-all duration-300 ${isPanelCollapsed ? 'flex-1' : 'flex-1 max-w-[800px]'}`}>
          <textarea
            ref={editorRef}
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            onMouseUp={handleSelection}
            onKeyUp={handleSelection}
            placeholder="Start typing…"
            className={`
              w-full min-h-[600px] outline-none text-slate-900 leading-[1.65]
              bg-transparent resize-none border-none
              focus:ring-0 placeholder:text-slate-400
              ${isFocusMode ? 'relative z-20' : ''}
            `}
            style={{
              fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
              fontSize: '16px'
            }}
          />
        </div>

        {/* Right Panel - Task List (Collapsible) */}
        <AnimatePresence>
          {!isPanelCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="w-80 flex-shrink-0"
            >
              <div className="sticky top-24 bg-white/60 backdrop-blur-md rounded-2xl border border-slate-200/50 p-6 shadow-sm">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">Tasks</h3>
                    {totalTasksCount > 0 && (
                      <p className="text-xs text-slate-500 mt-1">
                        {totalTasksCount} {totalTasksCount === 1 ? 'task' : 'tasks'} • {completedTasksCount} completed
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsPanelCollapsed(true)}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>

                {/* Progress Ring */}
                {totalTasksCount > 0 && (
                  <div className="mb-6">
                    <div className="relative w-16 h-16 mx-auto">
                      <svg className="w-16 h-16 transform -rotate-90">
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="#E2E8F0"
                          strokeWidth="6"
                          fill="none"
                        />
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="#6366F1"
                          strokeWidth="6"
                          fill="none"
                          strokeDasharray={`${(completedTasksCount / totalTasksCount) * 175.93} 175.93`}
                          className="transition-all duration-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-semibold text-slate-900">
                          {Math.round((completedTasksCount / totalTasksCount) * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Task List */}
                <div className="space-y-2">
                  {tasks.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-sm text-slate-500">No tasks detected yet</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Type "TODO:" or "- [ ]" to create tasks
                      </p>
                    </div>
                  ) : (
                    tasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer"
                        onClick={() => toggleTask(task.id)}
                      >
                        <div className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                          task.completed 
                            ? 'bg-indigo-500 border-indigo-500' 
                            : 'border-slate-300 group-hover:border-indigo-400'
                        }`}>
                          {task.completed && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <span className={`text-sm flex-1 ${task.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                          {task.text}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {/* Quick Actions */}
                {tasks.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-slate-200">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-xs text-slate-600 hover:text-slate-900"
                    >
                      Export to calendar
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapsed Panel Toggle */}
        {isPanelCollapsed && (
          <button
            onClick={() => setIsPanelCollapsed(false)}
            className="fixed right-6 top-32 bg-white border border-slate-200 rounded-full p-2 shadow-lg hover:shadow-xl transition-all z-30"
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
        )}
      </div>

      {/* Floating Selection Toolbar */}
      <AnimatePresence>
        {showSelectionToolbar && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'fixed',
              left: toolbarPosition.x,
              top: toolbarPosition.y,
              transform: 'translateX(-50%)',
              zIndex: 50
            }}
            className="bg-slate-900 text-white rounded-xl px-2 py-2 shadow-2xl flex items-center gap-1"
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('bold')}
              className="h-8 w-8 p-0 hover:bg-white/10"
            >
              <Bold className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('italic')}
              className="h-8 w-8 p-0 hover:bg-white/10"
            >
              <Italic className="w-4 h-4" />
            </Button>
            <div className="w-px h-6 bg-white/20 mx-1" />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('formatBlock', 'h1')}
              className="h-8 px-2 hover:bg-white/10 text-xs font-semibold"
            >
              H1
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('formatBlock', 'h2')}
              className="h-8 px-2 hover:bg-white/10 text-xs font-semibold"
            >
              H2
            </Button>
            <div className="w-px h-6 bg-white/20 mx-1" />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('insertUnorderedList')}
              className="h-8 w-8 p-0 hover:bg-white/10"
            >
              <List className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('insertHTML', '<input type="checkbox" /> ')}
              className="h-8 w-8 p-0 hover:bg-white/10"
            >
              <CheckSquare className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('formatBlock', 'blockquote')}
              className="h-8 w-8 p-0 hover:bg-white/10"
            >
              <Quote className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('formatBlock', 'pre')}
              className="h-8 w-8 p-0 hover:bg-white/10"
            >
              <Code className="w-4 h-4" />
            </Button>
            <div className="w-px h-6 bg-white/20 mx-1" />
            <Button
              variant="ghost"
              size="sm"
              onClick={triggerAiSuggestion}
              className="h-8 w-8 p-0 hover:bg-white/10"
            >
              <Sparkles className="w-4 h-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Input Button */}
      <button
        onClick={() => setIsRecording(!isRecording)}
        className={`fixed bottom-8 right-8 p-4 rounded-full shadow-2xl transition-all z-30 ${
          isRecording 
            ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
            : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'
        }`}
      >
        <Mic className="w-5 h-5" />
      </button>

      {/* AI Suggestion Inline */}
      <AnimatePresence>
        {aiSuggestion && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-24 right-8 bg-indigo-50 border border-indigo-200 rounded-lg px-4 py-3 shadow-lg max-w-xs z-30"
          >
            <div className="flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-indigo-600 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-slate-700 mb-2">{aiSuggestion.text}</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="h-7 text-xs bg-indigo-600 hover:bg-indigo-700"
                    onClick={() => setAiSuggestion(null)}
                  >
                    Apply
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs"
                    onClick={() => setAiSuggestion(null)}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
              <button onClick={() => setAiSuggestion(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Focus Mode Hint */}
      {isFocusMode && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-2 rounded-full text-sm z-30">
          Focus Mode • Press <kbd className="bg-white/20 px-2 py-0.5 rounded">⌘⇧F</kbd> to exit
        </div>
      )}
    </div>
  );
}