import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { toast } from 'sonner@2.0.3';
import { 
  Bold, 
  Italic, 
  Underline, 
  List,
  ListOrdered,
  Image as ImageIcon,
  CheckSquare,
  Quote,
  Code,
  Sparkles,
  Mic,
  MoreVertical,
  Slash,
  ChevronDown,
  UserPlus,
  X,
  Plus,
  Trash2,
  Repeat,
  Table as TableIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TaskItem, TaskItemData } from './TaskItem';

interface Participant {
  id: string;
  name: string;
  initials: string;
  color: string;
}

interface DecisionEngineMeetingNotesProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  meetingTitle?: string;
  onTitleChange?: (title: string) => void;
  participants?: Participant[];
  onTaskAdd?: (taskText: string) => void;
  onTaskDelete?: (taskText: string) => void;
  onSubtaskAdd?: (parentTaskText: string, subtaskText: string) => void;
  onDecisionAdd?: () => void;
}

export function DecisionEngineMeetingNotes({
  value,
  onChange,
  placeholder = "Start typing your notes...",
  meetingTitle = "Untitled Meeting",
  onTitleChange,
  participants = [],
  onTaskAdd,
  onTaskDelete,
  onSubtaskAdd,
  onDecisionAdd
}: DecisionEngineMeetingNotesProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const taskInputRef = useRef<HTMLTextAreaElement>(null);
  const isInternalUpdate = useRef(false);
  const [isEditing, setIsEditing] = useState(false);
  const [localTitle, setLocalTitle] = useState(meetingTitle);
  const [showSmartSuggestions, setShowSmartSuggestions] = useState(true);
  const [lastSaved, setLastSaved] = useState<Date>(new Date());
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [micPermissionDenied, setMicPermissionDenied] = useState(false);
  const [showParticipantsDropdown, setShowParticipantsDropdown] = useState(false);
  // 🎯 Use passed participants if available, otherwise use default mock data
  const [localParticipants, setLocalParticipants] = useState<Participant[]>(
    participants.length > 0 
      ? participants 
      : [
          { id: '1', name: 'Alex Johnson', initials: 'AJ', color: 'bg-blue-500' },
          { id: '2', name: 'Sam Chen', initials: 'SC', color: 'bg-green-500' },
          { id: '3', name: 'Morgan Peters', initials: 'MP', color: 'bg-purple-500' },
        ]
  );
  const [newParticipantName, setNewParticipantName] = useState('');
  const [showAddParticipant, setShowAddParticipant] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [modalImageSrc, setModalImageSrc] = useState('');
  const [hasEditorContent, setHasEditorContent] = useState(false);
  const [showHeadingDropdown, setShowHeadingDropdown] = useState(false);
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashMenuPosition, setSlashMenuPosition] = useState({ top: 0, left: 0 });
  const [statusMenuOpen, setStatusMenuOpen] = useState<string | null>(null);
  const [frequencyMenuOpen, setFrequencyMenuOpen] = useState<string | null>(null);
  const [statusMenuPosition, setStatusMenuPosition] = useState({ top: 0, left: 0 });
  const [frequencyMenuPosition, setFrequencyMenuPosition] = useState({ top: 0, left: 0 });

  // NOTE: Force cache update - all broken useEffects removed
  
  // Sync value to editor when it changes from parent
  useEffect(() => {
    if (editorRef.current) {
      // Skip update if this change came from within this component
      if (isInternalUpdate.current) {
        isInternalUpdate.current = false;
        return;
      }
      
      // Only update if the value is different from current content
      if (editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value || '';
        setHasEditorContent(!!value);
      }
    }
  }, [value]);

  // Auto-save simulation
  useEffect(() => {
    const timer = setTimeout(() => {
      setLastSaved(new Date());
    }, 2000);
    return () => clearTimeout(timer);
  }, [value]);

  // 🎯 Sync participants from parent prop (live profile updates)
  useEffect(() => {
    if (participants && participants.length > 0) {
      setLocalParticipants(participants);
    }
  }, [participants]);

  // Voice recording functionality using Web Speech API
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';
        
        recognitionRef.current.onresult = (event: any) => {
          let interimTranscript = '';
          let finalTranscript = '';
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' ';
            } else {
              interimTranscript += transcript;
            }
          }
          
          // Insert the transcript into the editor
          if (finalTranscript && editorRef.current) {
            const textNode = document.createTextNode(finalTranscript);
            
            // Get current selection or append to end
            const selection = window.getSelection();
            if (selection && selection.rangeCount > 0) {
              const range = selection.getRangeAt(0);
              range.insertNode(textNode);
              // Move cursor after inserted text
              range.setStartAfter(textNode);
              range.collapse(true);
              selection.removeAllRanges();
              selection.addRange(range);
            } else {
              editorRef.current.appendChild(textNode);
            }
            
            // Trigger onChange
            const newContent = editorRef.current.innerHTML;
            isInternalUpdate.current = true;
            onChange?.(newContent);
            setHasEditorContent(!!newContent);
            setShowSmartSuggestions(false);
          }
        };
        
        recognitionRef.current.onerror = (event: any) => {
          // Handle permission denied with toast notification
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setMicPermissionDenied(true);
            setIsRecording(false);
            toast.error('Microphone Access Denied', {
              description: 'Click the 🔒 icon in your browser address bar to allow microphone access.',
              duration: 5000,
            });
            return;
          }
          
          // Log other errors
          if (event.error === 'no-speech') {
            // Don't stop recording on no-speech error - just continue listening
            return;
          }
          
          if (event.error === 'network') {
            console.error('Network error. Please check your internet connection.');
            setIsRecording(false);
          } else if (event.error === 'aborted') {
            // Silently handle abort
            setIsRecording(false);
          } else if (event.error !== 'audio-capture') {
            // Log unexpected errors (except audio-capture which is common)
            console.log('Speech recognition error:', event.error);
          }
        };
        
        recognitionRef.current.onend = () => {
          // Automatically restart if still recording
          if (isRecording) {
            try {
              recognitionRef.current?.start();
              console.log('Speech recognition restarted...');
            } catch (e) {
              console.error('Error restarting recognition:', e);
              setIsRecording(false);
            }
          }
        };
        
        recognitionRef.current.onstart = () => {
          console.log('🎤 Speech recognition started. Speak now...');
          setMicPermissionDenied(false);
        };
      } else {
        console.log('⚠️ Speech Recognition API is not supported in this browser. Please use Chrome, Edge, or Safari.');
      }
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isRecording, onChange]);

  // Note: Recording state is now handled directly in handleMicClick()
  // No useEffect needed for starting/stopping - direct click handler provides better browser permission handling

  // Auto-resize textarea for task input
  useEffect(() => {
    if (taskInputRef.current) {
      taskInputRef.current.style.height = 'auto';
      taskInputRef.current.style.height = taskInputRef.current.scrollHeight + 'px';
    }
  }, [newTaskText]);

  const handleTitleBlur = () => {
    setIsEditing(false);
    if (onTitleChange && localTitle !== meetingTitle) {
      onTitleChange(localTitle);
    }
  };

  // Handle microphone button click
  const handleMicClick = async () => {
    // If already recording, stop it
    if (isRecording) {
      try {
        recognitionRef.current?.stop();
        setIsRecording(false);
        setMicPermissionDenied(false);
        console.log('🛑 Stopping voice input...');
      } catch (e) {
        console.error('Error stopping recognition:', e);
      }
      return;
    }

    // Check if we're in a secure context (HTTPS or localhost)
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setMicPermissionDenied(true);
      toast.error('Secure Connection Required', {
        description: 'Microphone access requires HTTPS or localhost. Please use a secure connection.',
        duration: 5000,
      });
      return;
    }

    // Check if Speech Recognition is supported
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicPermissionDenied(true);
      toast.error('Speech Recognition Not Supported', {
        description: 'Please use Chrome, Edge, or Safari for voice input.',
        duration: 5000,
      });
      return;
    }

    // Check if recognition is initialized
    if (!recognitionRef.current) {
      setMicPermissionDenied(true);
      toast.error('Speech Recognition Not Initialized', {
        description: 'Please refresh the page and try again.',
        duration: 5000,
      });
      return;
    }

    // Start recording DIRECTLY in click handler (crucial for permission prompt)
    console.log('%c🎤 Starting voice input...', 'color: #10b981; font-weight: bold;');
    console.log('Your browser should show a permission prompt.');
    console.log('Please click "Allow" when prompted.');
    setMicPermissionDenied(false);
    
    try {
      // Call start() directly here - don't wait for useEffect
      await recognitionRef.current.start();
      setIsRecording(true);
      console.log('✅ Recognition started successfully');
    } catch (e: any) {
      // If already started, ignore
      if (e.name === 'InvalidStateError') {
        console.log('Recognition already started');
        setIsRecording(true);
      } else {
        console.error('❌ Error starting recognition:', e);
        setMicPermissionDenied(true);
        setIsRecording(false);
      }
    }
  };

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const insertQuoteBlock = () => {
    if (editorRef.current) {
      const selection = window.getSelection();
      const quoteBlock = document.createElement('blockquote');
      quoteBlock.className = 'border-l-4 border-slate-300 pl-4 py-2 my-4 text-slate-700 italic bg-slate-50 rounded-r';
      quoteBlock.contentEditable = 'true';
      quoteBlock.textContent = 'Enter your quote here...';
      
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.insertNode(quoteBlock);
        
        // Move cursor inside the quote
        const newRange = document.createRange();
        newRange.selectNodeContents(quoteBlock);
        newRange.collapse(false);
        selection.removeAllRanges();
        selection.addRange(newRange);
      } else {
        editorRef.current.appendChild(quoteBlock);
      }
      
      editorRef.current.focus();
      isInternalUpdate.current = true;
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertCodeBlock = () => {
    if (editorRef.current) {
      const selection = window.getSelection();
      const codeBlock = document.createElement('pre');
      codeBlock.className = 'bg-slate-900 text-slate-100 p-4 rounded-lg my-4 overflow-x-auto font-mono text-sm';
      const code = document.createElement('code');
      code.contentEditable = 'true';
      code.textContent = '// Enter your code here...';
      codeBlock.appendChild(code);
      
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.insertNode(codeBlock);
        
        // Move cursor inside the code block
        const newRange = document.createRange();
        newRange.selectNodeContents(code);
        newRange.collapse(false);
        selection.removeAllRanges();
        selection.addRange(newRange);
      } else {
        editorRef.current.appendChild(codeBlock);
      }
      
      editorRef.current.focus();
      isInternalUpdate.current = true;
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertImage = () => {
    // Create a hidden file input
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (file && editorRef.current) {
        const reader = new FileReader();
        reader.onload = (event) => {
          // Create wrapper for image with resize functionality
          const imageWrapper = document.createElement('div');
          imageWrapper.className = 'image-wrapper group';
          imageWrapper.contentEditable = 'false';
          imageWrapper.style.cursor = 'move';
          imageWrapper.style.position = 'relative';
          imageWrapper.style.display = 'inline-block';
          imageWrapper.style.margin = '16px 0';
          imageWrapper.setAttribute('data-draggable', 'true');
          
          const img = document.createElement('img');
          img.src = event.target?.result as string;
          img.alt = file.name;
          img.className = 'rounded-lg shadow-md max-w-full h-auto';
          img.style.width = '400px';
          img.style.display = 'block';
          img.draggable = false;
          img.style.cursor = 'move';
          img.style.pointerEvents = 'none';
          
          // Create resize handles
          const resizeHandles = ['nw', 'ne', 'sw', 'se'].map(position => {
            const handle = document.createElement('div');
            handle.className = `resize-handle resize-${position} absolute w-3 h-3 bg-blue-500 border-2 border-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-${position}-resize`;
            handle.contentEditable = 'false';
            
            if (position.includes('n')) handle.style.top = '-6px';
            if (position.includes('s')) handle.style.bottom = '-6px';
            if (position.includes('w')) handle.style.left = '-6px';
            if (position.includes('e')) handle.style.right = '-6px';
            
            let startX = 0, startY = 0, startWidth = 0, startHeight = 0;
            let isShiftPressed = false;
            
            const onMouseDown = (e: MouseEvent) => {
              e.preventDefault();
              e.stopPropagation();
              
              startX = e.clientX;
              startY = e.clientY;
              startWidth = img.offsetWidth;
              startHeight = img.offsetHeight;
              isShiftPressed = e.shiftKey;
              
              document.addEventListener('mousemove', onMouseMove);
              document.addEventListener('mouseup', onMouseUp);
              document.addEventListener('keydown', onKeyDown);
              document.addEventListener('keyup', onKeyUp);
            };
            
            const onKeyDown = (e: KeyboardEvent) => {
              if (e.key === 'Shift') isShiftPressed = true;
            };
            
            const onKeyUp = (e: KeyboardEvent) => {
              if (e.key === 'Shift') isShiftPressed = false;
            };
            
            const onMouseMove = (e: MouseEvent) => {
              let newWidth = startWidth;
              let newHeight = startHeight;
              
              if (position.includes('e')) {
                newWidth = startWidth + (e.clientX - startX);
              } else if (position.includes('w')) {
                newWidth = startWidth - (e.clientX - startX);
              }
              
              if (position.includes('s')) {
                newHeight = startHeight + (e.clientY - startY);
              } else if (position.includes('n')) {
                newHeight = startHeight - (e.clientY - startY);
              }
              
              if (isShiftPressed) {
                const aspectRatio = startWidth / startHeight;
                newHeight = newWidth / aspectRatio;
              }
              
              newWidth = Math.max(100, newWidth);
              newHeight = Math.max(100, newHeight);
              
              img.style.width = `${newWidth}px`;
              img.style.height = `${newHeight}px`;
              
              if (isShiftPressed && editorRef.current) {
                const editorWidth = editorRef.current.offsetWidth;
                const marginLeft = (editorWidth - newWidth) / 2;
                imageWrapper.style.marginLeft = `${Math.max(0, marginLeft)}px`;
                imageWrapper.style.marginRight = `${Math.max(0, marginLeft)}px`;
              } else {
                imageWrapper.style.marginLeft = '0';
                imageWrapper.style.marginRight = 'auto';
              }
            };
            
            const onMouseUp = () => {
              document.removeEventListener('mousemove', onMouseMove);
              document.removeEventListener('mouseup', onMouseUp);
              document.removeEventListener('keydown', onKeyDown);
              document.removeEventListener('keyup', onKeyUp);
              
              if (editorRef.current) {
                isInternalUpdate.current = true;
                onChange(editorRef.current.innerHTML);
              }
            };
            
            handle.addEventListener('mousedown', onMouseDown);
            return handle;
          });
          
          imageWrapper.appendChild(img);
          resizeHandles.forEach(handle => imageWrapper.appendChild(handle));
          
          // Note: Drag handling is now done via event delegation in the editor's useEffect
          
          const paragraphWrapper = document.createElement('div');
          paragraphWrapper.className = 'image-paragraph-wrapper';
          paragraphWrapper.style.position = 'relative';
          paragraphWrapper.style.height = '0';
          paragraphWrapper.style.overflow = 'visible';
          paragraphWrapper.appendChild(imageWrapper);
          
          const spacer = document.createElement('p');
          spacer.innerHTML = '<br>';
          
          const selection = window.getSelection();
          if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            range.deleteContents();
            range.insertNode(spacer);
            range.insertNode(paragraphWrapper);
            
            const newRange = document.createRange();
            newRange.setStartAfter(spacer);
            newRange.collapse(true);
            selection.removeAllRanges();
            selection.addRange(newRange);
          } else {
            editorRef.current?.appendChild(paragraphWrapper);
            editorRef.current?.appendChild(spacer);
          }
          
          editorRef.current?.focus();
          
          setTimeout(() => {
            if (editorRef.current) {
              isInternalUpdate.current = true;
              onChange(editorRef.current.innerHTML);
            }
          }, 100);
        };
        reader.readAsDataURL(file);
      }
    };
    fileInput.click();
  };

  const insertTable = () => {
    if (editorRef.current) {
      const selection = window.getSelection();
      
      // Create table wrapper with premium styling
      const tableWrapper = document.createElement('div');
      tableWrapper.className = 'table-wrapper my-6 border border-slate-200 rounded-xl overflow-hidden shadow-sm';
      
      // Create table
      const table = document.createElement('table');
      table.className = 'w-full border-collapse';
      table.setAttribute('data-editable-table', 'true');
      
      // Create table HTML structure (3x3 default) - PREMIUM CLEAN VERSION
      table.innerHTML = `
        <thead>
          <tr>
            <th class="border-b-2 border-slate-200 bg-slate-50 p-3 text-left font-semibold text-slate-700 text-sm">
              <div contenteditable="true" class="outline-none">Column 1</div>
            </th>
            <th class="border-b-2 border-slate-200 bg-slate-50 p-3 text-left font-semibold text-slate-700 text-sm">
              <div contenteditable="true" class="outline-none">Column 2</div>
            </th>
            <th class="border-b-2 border-slate-200 bg-slate-50 p-3 text-left font-semibold text-slate-700 text-sm">
              <div contenteditable="true" class="outline-none">Column 3</div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr class="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
            <td class="p-3 border-r border-slate-100">
              <div contenteditable="true" class="outline-none min-h-[24px] text-slate-700"></div>
            </td>
            <td class="p-3 border-r border-slate-100">
              <div contenteditable="true" class="outline-none min-h-[24px] text-slate-700"></div>
            </td>
            <td class="p-3">
              <div contenteditable="true" class="outline-none min-h-[24px] text-slate-700"></div>
            </td>
          </tr>
          <tr class="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
            <td class="p-3 border-r border-slate-100">
              <div contenteditable="true" class="outline-none min-h-[24px] text-slate-700"></div>
            </td>
            <td class="p-3 border-r border-slate-100">
              <div contenteditable="true" class="outline-none min-h-[24px] text-slate-700"></div>
            </td>
            <td class="p-3">
              <div contenteditable="true" class="outline-none min-h-[24px] text-slate-700"></div>
            </td>
          </tr>
        </tbody>
      `;
      
      // Add premium table controls at the bottom
      const tableControls = document.createElement('div');
      tableControls.className = 'flex items-center gap-2 px-3 py-2.5 bg-slate-50 border-t border-slate-200';
      tableControls.innerHTML = `
        <button class="add-row-btn-bottom flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-white rounded-md transition-all border border-transparent hover:border-slate-200">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
          Add Row
        </button>
        <button class="add-col-btn-bottom flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-white rounded-md transition-all border border-transparent hover:border-slate-200">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
          Add Column
        </button>
        <div class="flex-1"></div>
        <button class="delete-table-btn flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
          Delete Table
        </button>
      `;
      
      tableWrapper.appendChild(table);
      tableWrapper.appendChild(tableControls);
      
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.insertNode(tableWrapper);
      } else {
        editorRef.current.appendChild(tableWrapper);
      }
      
      editorRef.current.focus();
      isInternalUpdate.current = true;
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertDecisionBlock = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && editorRef.current) {
      const range = selection.getRangeAt(0);
      const decisionBlock = document.createElement('div');
      decisionBlock.className = 'decision-block my-4 pl-4 pr-4 py-3 rounded-lg bg-purple-50 border-l-4 border-purple-500 relative group';
      decisionBlock.innerHTML = `
        <div class="flex items-start gap-3">
          <div class="flex items-center gap-2 text-purple-600 font-medium text-sm mt-0.5">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Decision
          </div>
          <div class="flex-1">
            <div contenteditable="true" class="text-slate-900 outline-none decision-input empty" data-placeholder="Type your decision here..."></div>
          </div>
          <div class="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button class="decision-status-btn w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer transition-colors" title="Set status">
              <svg class="w-3.5 h-3.5 text-slate-600" fill="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5" fill="none" />
              </svg>
            </button>
            <button class="decision-approve-btn w-6 h-6 rounded-full bg-green-100 hover:bg-green-200 flex items-center justify-center cursor-pointer transition-colors" title="Approve">
              <svg class="w-3.5 h-3.5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
              </svg>
            </button>
            <button class="decision-reject-btn w-6 h-6 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center cursor-pointer transition-colors" title="Reject">
              <svg class="w-3.5 h-3.5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      `;
      range.deleteContents();
      range.insertNode(decisionBlock);
      
      // Add a paragraph after the decision block for next line typing
      const nextParagraph = document.createElement('p');
      nextParagraph.innerHTML = '<br>';
      decisionBlock.after(nextParagraph);
      
      // Move cursor to the decision input
      const decisionInput = decisionBlock.querySelector('.decision-input');
      if (decisionInput) {
        const newRange = document.createRange();
        newRange.selectNodeContents(decisionInput);
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);
      }
    } else if (editorRef.current) {
      // If no selection, append to the end of the editor
      const decisionBlock = document.createElement('div');
      decisionBlock.className = 'decision-block my-4 pl-4 pr-4 py-3 rounded-lg bg-purple-50 border-l-4 border-purple-500 relative group';
      decisionBlock.innerHTML = `
        <div class="flex items-start gap-3">
          <div class="flex items-center gap-2 text-purple-600 font-medium text-sm mt-0.5">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Decision
          </div>
          <div class="flex-1">
            <div contenteditable="true" class="text-slate-900 outline-none decision-input empty" data-placeholder="Type your decision here..."></div>
          </div>
          <div class="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button class="decision-status-btn w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer transition-colors" title="Set status">
              <svg class="w-3.5 h-3.5 text-slate-600" fill="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5" fill="none" />
              </svg>
            </button>
            <button class="decision-approve-btn w-6 h-6 rounded-full bg-green-100 hover:bg-green-200 flex items-center justify-center cursor-pointer transition-colors" title="Approve">
              <svg class="w-3.5 h-3.5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
              </svg>
            </button>
            <button class="decision-reject-btn w-6 h-6 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center cursor-pointer transition-colors" title="Reject">
              <svg class="w-3.5 h-3.5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      `;
      editorRef.current.appendChild(decisionBlock);
      
      // Add a paragraph after for next line typing
      const nextParagraph = document.createElement('p');
      nextParagraph.innerHTML = '<br>';
      editorRef.current.appendChild(nextParagraph);
      
      // Focus the decision input
      const decisionInput = decisionBlock.querySelector('.decision-input');
      if (decisionInput) {
        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(decisionInput);
        range.collapse(true);
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
    
    // Notify parent that a decision was added
    if (onDecisionAdd) {
      onDecisionAdd();
    }
  };

  const handleAddTask = () => {
    if (newTaskText.trim() && editorRef.current) {
      const taskId = `task-${Date.now()}`;

      // Create task container (holds both task and subtasks)
      const taskContainer = document.createElement('div');
      taskContainer.className = 'task-container mb-1';
      taskContainer.setAttribute('data-task-id', taskId);

      // Create task element
      const taskElement = document.createElement('div');
      taskElement.className = 'task-wrapper flex items-center gap-3 py-2.5 hover:bg-slate-50/50 -mx-2 px-2 rounded transition-colors group';
      taskElement.innerHTML = `
        <input type="checkbox" class="task-checkbox w-5 h-5 shrink-0 rounded border-2 border-slate-300 text-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6] focus:ring-offset-0 cursor-pointer bg-white checked:bg-[#3B82F6] checked:border-[#3B82F6]" />
        <div class="flex-1 min-w-0 text-base leading-relaxed break-words text-slate-900 task-text">${newTaskText.trim()}</div>
        <button class="text-slate-400 hover:text-slate-600 transition-colors shrink-0 frequency-btn opacity-0 group-hover:opacity-100" title="Set frequency">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <polyline points="17 1 21 5 17 9"></polyline>
            <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
            <polyline points="7 23 3 19 7 15"></polyline>
            <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
          </svg>
        </button>
        <button class="text-slate-400 hover:text-slate-600 transition-colors shrink-0 status-btn opacity-0 group-hover:opacity-100" title="Set status">
          <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="1.5"></circle>
            <circle cx="12" cy="5" r="1.5"></circle>
            <circle cx="12" cy="19" r="1.5"></circle>
          </svg>
        </button>
        <button class="text-slate-400 hover:text-slate-600 transition-colors shrink-0 add-subtask-btn opacity-0 group-hover:opacity-100" title="Add subtask">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
        </button>
        <button class="text-slate-400 hover:text-red-500 transition-colors shrink-0 delete-btn opacity-0 group-hover:opacity-100" title="Delete task">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      `;

      // Append task to container, then container to editor
      taskContainer.appendChild(taskElement);
      editorRef.current.appendChild(taskContainer);
      
      // Move cursor to after the task (ready for next input)
      const range = document.createRange();
      const sel = window.getSelection();
      range.setStartAfter(taskContainer);
      range.collapse(true);
      sel?.removeAllRanges();
      sel?.addRange(range);
      
      // Update parent with new content
      isInternalUpdate.current = true;
      onChange(editorRef.current.innerHTML);
      
      // Mark that editor now has content
      setHasEditorContent(true);

      // Call onTaskAdd for syncing to TaskChecklist
      if (onTaskAdd) {
        onTaskAdd(newTaskText.trim());
      }

      // Reset task input and close the add task form
      setNewTaskText('');
      setIsAddingTask(false);
      
      // Focus back to editor
      editorRef.current.focus();
    }
  };

  // Event delegation for task interactions inside the editor
  useEffect(() => {
    const handleEditorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // Handle delete button
      if (target.closest('.delete-btn')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = target.closest('.delete-btn');
        const taskWrapper = btn?.closest('.task-wrapper[data-task-id]');
        const taskContainer = btn?.closest('.task-container');
        
        if (taskWrapper && taskContainer) {
          // Get task text before removing
          const taskTextEl = taskWrapper.querySelector('.task-text');
          const taskText = taskTextEl?.textContent?.trim();
          
          // Check if this is a subtask (inside subtask-container)
          const isSubtask = taskWrapper.closest('.subtask-container');
          
          if (isSubtask) {
            // Just remove the subtask wrapper
            taskWrapper.remove();
          } else {
            // Remove the entire container (parent task + subtasks)
            taskContainer.remove();
          }
          
          // Notify parent to sync with Task Checklist
          if (taskText && onTaskDelete) {
            onTaskDelete(taskText);
          }
          
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
          }
        }
        return;
      }

      // Handle add subtask button
      if (target.closest('.add-subtask-btn')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = target.closest('.add-subtask-btn');
        const taskContainer = btn?.closest('.task-container');
        if (taskContainer) {
          const taskId = taskContainer.getAttribute('data-task-id');
          
          // Check if there's already a subtask container
          let subtaskContainer = taskContainer.querySelector('.subtask-container');
          
          if (!subtaskContainer) {
            // Create subtask container if it doesn't exist
            subtaskContainer = document.createElement('div');
            subtaskContainer.className = 'subtask-container ml-14 space-y-1';
            taskContainer.appendChild(subtaskContainer);
          }
          
          // Create subtask input
          const subtaskInputWrapper = document.createElement('div');
          subtaskInputWrapper.className = 'flex items-center gap-2 subtask-input-wrapper';
          subtaskInputWrapper.innerHTML = `
            <input 
              type="text" 
              class="flex-1 text-xs min-h-[32px] px-2.5 py-1.5 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent subtask-input"
              placeholder="Enter subtask..."
              autofocus
            />
            <button class="text-xs h-8 px-3 bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded shrink-0 subtask-add-btn">Add</button>
            <button class="text-xs h-8 px-2 text-slate-600 hover:text-slate-800 shrink-0 subtask-cancel-btn">Cancel</button>
          `;
          
          subtaskContainer.appendChild(subtaskInputWrapper);
          
          // Focus the input
          const input = subtaskInputWrapper.querySelector('.subtask-input') as HTMLInputElement;
          input?.focus();
          
          // Handle add subtask
          const addBtn = subtaskInputWrapper.querySelector('.subtask-add-btn');
          const cancelBtn = subtaskInputWrapper.querySelector('.subtask-cancel-btn');
          
          addBtn?.addEventListener('click', () => {
            const inputValue = input?.value.trim();
            if (inputValue && subtaskContainer) {
              // Create new subtask element
              const subtaskId = `subtask-${Date.now()}`;
              const subtaskElement = document.createElement('div');
              subtaskElement.className = 'task-wrapper flex items-center gap-2.5 py-2 hover:bg-slate-50/50 px-2 rounded transition-colors group';
              subtaskElement.setAttribute('data-task-id', subtaskId);
              subtaskElement.innerHTML = `
                <input type="checkbox" class="task-checkbox w-4 h-4 shrink-0 rounded border-2 border-slate-300 text-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6] focus:ring-offset-0 cursor-pointer bg-white checked:bg-[#3B82F6] checked:border-[#3B82F6]" />
                <div class="flex-1 min-w-0 text-sm leading-relaxed break-words text-slate-900 task-text">${inputValue}</div>
                <button class="text-slate-400 hover:text-red-500 transition-colors shrink-0 delete-btn opacity-0 group-hover:opacity-100" title="Delete subtask">
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              `;
              
              // Insert before the input wrapper
              subtaskContainer.insertBefore(subtaskElement, subtaskInputWrapper);
              
              // Clear and remove input wrapper
              subtaskInputWrapper.remove();
              
              // Get parent task text for syncing
              const parentTaskWrapper = taskContainer.querySelector('.task-wrapper .task-text');
              const parentTaskText = parentTaskWrapper?.textContent?.trim();
              
              // Sync to Task Checklist
              if (parentTaskText && onSubtaskAdd) {
                onSubtaskAdd(parentTaskText, inputValue);
              }
              
              if (editorRef.current) {
                onChange(editorRef.current.innerHTML);
              }
            }
          });
          
          cancelBtn?.addEventListener('click', () => {
            subtaskInputWrapper.remove();
          });
          
          // Handle Enter key
          input?.addEventListener('keydown', (ke) => {
            if (ke.key === 'Enter') {
              ke.preventDefault();
              addBtn?.dispatchEvent(new Event('click'));
            } else if (ke.key === 'Escape') {
              subtaskInputWrapper.remove();
            }
          });
        }
        return;
      }

      // Handle frequency button clicks
      if (target.closest('.frequency-btn')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = target.closest('.frequency-btn') as HTMLElement;
        if (!btn) return;
        
        const taskWrapper = btn.closest('[data-task-id]');
        if (!taskWrapper) return;

        const taskId = taskWrapper.getAttribute('data-task-id');
        if (!taskId) return;

        // Get button position for menu placement
        const rect = btn.getBoundingClientRect();
        setFrequencyMenuPosition({ top: rect.bottom + 5, left: rect.right - 140 });
        setFrequencyMenuOpen(frequencyMenuOpen === taskId ? null : taskId);
        setStatusMenuOpen(null); // Close status menu
        return;
      }

      // Handle frequency badge clicks (to open menu)
      if (target.closest('.frequency-badge')) {
        e.preventDefault();
        e.stopPropagation();
        const badge = target.closest('.frequency-badge') as HTMLElement;
        if (!badge) return;
        
        const taskWrapper = badge.closest('[data-task-id]');
        if (!taskWrapper) return;

        const taskId = taskWrapper.getAttribute('data-task-id');
        if (!taskId) return;

        // Get badge position for menu placement
        const rect = badge.getBoundingClientRect();
        setFrequencyMenuPosition({ top: rect.bottom + 5, left: rect.left });
        setFrequencyMenuOpen(frequencyMenuOpen === taskId ? null : taskId);
        setStatusMenuOpen(null); // Close status menu
        return;
      }

      // Handle status button clicks
      if (target.closest('.status-btn')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = target.closest('.status-btn') as HTMLElement;
        if (!btn) return;
        
        const taskWrapper = btn.closest('[data-task-id]');
        if (!taskWrapper) return;

        const taskId = taskWrapper.getAttribute('data-task-id');
        if (!taskId) return;

        // Get button position for menu placement
        const rect = btn.getBoundingClientRect();
        setStatusMenuPosition({ top: rect.bottom + 5, left: rect.right - 140 });
        setStatusMenuOpen(statusMenuOpen === taskId ? null : taskId);
        setFrequencyMenuOpen(null); // Close frequency menu
        return;
      }

      // Handle decision approve button
      if (target.closest('.decision-approve-btn')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = target.closest('.decision-approve-btn');
        const decisionBlock = btn?.closest('.decision-block');
        if (decisionBlock) {
          // Change background to green and update border
          decisionBlock.classList.remove('bg-purple-50', 'border-purple-500', 'bg-red-50', 'border-red-500');
          decisionBlock.classList.add('bg-green-50', 'border-green-500');
          
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
          }
        }
        return;
      }

      // Handle decision reject button
      if (target.closest('.decision-reject-btn')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = target.closest('.decision-reject-btn');
        const decisionBlock = btn?.closest('.decision-block');
        if (decisionBlock) {
          // Change background to red and update border
          decisionBlock.classList.remove('bg-purple-50', 'border-purple-500', 'bg-green-50', 'border-green-500');
          decisionBlock.classList.add('bg-red-50', 'border-red-500');
          
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
          }
        }
        return;
      }

      // Handle decision status button (reset to default)
      if (target.closest('.decision-status-btn')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = target.closest('.decision-status-btn');
        const decisionBlock = btn?.closest('.decision-block');
        if (decisionBlock) {
          // Reset to default purple
          decisionBlock.classList.remove('bg-green-50', 'border-green-500', 'bg-red-50', 'border-red-500');
          decisionBlock.classList.add('bg-purple-50', 'border-purple-500');
          
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
          }
        }
        return;
      }

      // Handle status badge clicks (to open menu)
      if (target.closest('.status-badge')) {
        e.preventDefault();
        e.stopPropagation();
        const badge = target.closest('.status-badge') as HTMLElement;
        if (!badge) return;
        
        const taskWrapper = badge.closest('[data-task-id]');
        if (!taskWrapper) return;

        const taskId = taskWrapper.getAttribute('data-task-id');
        if (!taskId) return;

        // Get badge position for menu placement
        const rect = badge.getBoundingClientRect();
        setStatusMenuPosition({ top: rect.bottom + 5, left: rect.left });
        setStatusMenuOpen(statusMenuOpen === taskId ? null : taskId);
        setFrequencyMenuOpen(null); // Close frequency menu
        return;
      }

      // Handle table add column button (new bottom button)
      if (target.closest('.add-col-btn-bottom')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = target.closest('.add-col-btn-bottom');
        const tableWrapper = btn?.closest('.table-wrapper');
        const table = tableWrapper?.querySelector('table');
        
        if (table) {
          const thead = table.querySelector('thead tr');
          const tbody = table.querySelector('tbody');
          
          // Add new header cell
          const newHeader = document.createElement('th');
          newHeader.className = 'border-b-2 border-slate-200 bg-slate-50 p-3 text-left font-semibold text-slate-700 text-sm';
          newHeader.innerHTML = '<div contenteditable="true" class="outline-none">Column</div>';
          thead?.appendChild(newHeader);
          
          // Add new cell to each existing row
          const rows = tbody?.querySelectorAll('tr');
          rows?.forEach((row, index) => {
            const isLastRow = index === rows.length - 1;
            const newCell = document.createElement('td');
            newCell.className = isLastRow ? 'p-3' : 'p-3 border-r border-slate-100';
            newCell.innerHTML = '<div contenteditable="true" class="outline-none min-h-[24px] text-slate-700"></div>';
            row.appendChild(newCell);
          });
          
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
          }
        }
        return;
      }

      // Handle table add row button (new bottom button)
      if (target.closest('.add-row-btn-bottom')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = target.closest('.add-row-btn-bottom');
        const tableWrapper = btn?.closest('.table-wrapper');
        const table = tableWrapper?.querySelector('table');
        const tbody = table?.querySelector('tbody');
        
        if (tbody && table) {
          const colCount = table.querySelectorAll('thead th').length;
          const newRow = document.createElement('tr');
          newRow.className = 'border-b border-slate-100 hover:bg-slate-50/50 transition-colors';
          
          let rowHTML = '';
          for (let i = 0; i < colCount; i++) {
            const isLastCol = i === colCount - 1;
            rowHTML += `<td class="p-3 ${isLastCol ? '' : 'border-r border-slate-100'}">
              <div contenteditable="true" class="outline-none min-h-[24px] text-slate-700"></div>
            </td>`;
          }
          newRow.innerHTML = rowHTML;
          tbody.appendChild(newRow);
          
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
          }
        }
        return;
      }

      // Handle delete table button
      if (target.closest('.delete-table-btn')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = target.closest('.delete-table-btn');
        const tableWrapper = btn?.closest('.table-wrapper');
        
        if (tableWrapper && confirm('Delete this table?')) {
          tableWrapper.remove();
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
          }
        }
        return;
      }
    };

    // Handle checkbox changes
    const handleEditorChange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.classList.contains('task-checkbox')) {
        const taskWrapper = target.closest('[data-task-id]');
        if (taskWrapper) {
          const textEl = taskWrapper.querySelector('.task-text');
          if (textEl) {
            if (target.checked) {
              textEl.classList.add('line-through', 'text-slate-400');
              textEl.classList.remove('text-slate-900');
            } else {
              textEl.classList.remove('line-through', 'text-slate-400');
              textEl.classList.add('text-slate-900');
            }
          }
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
          }
        }
      }
    };

    // Image drag handling with event delegation - FREE MOVEMENT
    let isDraggingImage = false;
    let hasMoved = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let initialLeft = 0;
    let initialTop = 0;
    let currentImageWrapper: HTMLElement | null = null;
    
    const handleImageMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // Check if clicking on an image or image wrapper (but not resize handles)
      const imageWrapper = target.closest('.image-wrapper') as HTMLElement;
      if (!imageWrapper || target.closest('.resize-handle')) {
        return;
      }
      
      e.preventDefault();
      e.stopPropagation();
      
      isDraggingImage = true;
      hasMoved = false; // Track if user actually drags
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      currentImageWrapper = imageWrapper;
      
      // Get current absolute position
      initialLeft = parseInt(currentImageWrapper.style.left) || 0;
      initialTop = parseInt(currentImageWrapper.style.top) || 0;
      
      currentImageWrapper.style.cursor = 'grabbing';
    };
    
    const handleImageMouseMove = (e: MouseEvent) => {
      if (!isDraggingImage || !currentImageWrapper || !editorRef.current) return;
      
      const deltaX = e.clientX - dragStartX;
      const deltaY = e.clientY - dragStartY;
      
      // Check if user has moved enough to be considered a drag (not just a click)
      if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
        hasMoved = true;
        
        // Show drag feedback
        currentImageWrapper.style.opacity = '0.8';
        currentImageWrapper.style.zIndex = '20';
        
        // Calculate new position
        const newLeft = initialLeft + deltaX;
        const newTop = initialTop + deltaY;
        
        // Get editor and image dimensions for constraints
        const editorRect = editorRef.current.getBoundingClientRect();
        const imageRect = currentImageWrapper.getBoundingClientRect();
        
        // Constrain within editor bounds (with some padding)
        const minLeft = -20; // Allow slight overhang
        const maxLeft = editorRect.width - imageRect.width + 20;
        const minTop = -20;
        const maxTop = editorRect.height - imageRect.height + 20;
        
        const constrainedLeft = Math.max(minLeft, Math.min(maxLeft, newLeft));
        const constrainedTop = Math.max(minTop, Math.min(maxTop, newTop));
        
        // Apply new position - FREE MOVEMENT!
        currentImageWrapper.style.left = `${constrainedLeft}px`;
        currentImageWrapper.style.top = `${constrainedTop}px`;
      }
    };
    
    const handleImageMouseUp = () => {
      if (!isDraggingImage) return;
      
      isDraggingImage = false;
      
      if (currentImageWrapper) {
        currentImageWrapper.style.cursor = 'move';
        currentImageWrapper.style.opacity = '1';
        currentImageWrapper.style.zIndex = '10';
        
        // If user didn't drag (just clicked), open image in modal
        if (!hasMoved) {
          const img = currentImageWrapper.querySelector('img');
          if (img && img.src) {
            setModalImageSrc(img.src);
            setImageModalOpen(true);
          }
        }
      }
      
      // Save the new position if moved
      if (hasMoved && editorRef.current) {
        isInternalUpdate.current = true;
        onChange(editorRef.current.innerHTML);
      }
      
      currentImageWrapper = null;
      hasMoved = false;
    };

    const editor = editorRef.current;
    if (editor) {
      editor.addEventListener('click', handleEditorClick);
      editor.addEventListener('change', handleEditorChange, true);
      editor.addEventListener('mousedown', handleImageMouseDown);
      document.addEventListener('mousemove', handleImageMouseMove);
      document.addEventListener('mouseup', handleImageMouseUp);
    }

    return () => {
      if (editor) {
        editor.removeEventListener('click', handleEditorClick);
        editor.removeEventListener('change', handleEditorChange, true);
        editor.removeEventListener('mousedown', handleImageMouseDown);
        document.removeEventListener('mousemove', handleImageMouseMove);
        document.removeEventListener('mouseup', handleImageMouseUp);
      }
    };
  }, [onChange]);

  // Handle decision input placeholder behavior
  useEffect(() => {
    const handleInput = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('decision-input')) {
        if (target.textContent?.trim()) {
          target.classList.remove('empty');
        } else {
          target.classList.add('empty');
        }
      }
    };

    const handleFocus = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('decision-input') && target.classList.contains('empty')) {
        // Clear the placeholder-like text if present
        if (target.textContent === target.getAttribute('data-placeholder')) {
          target.textContent = '';
        }
      }
    };

    const editor = editorRef.current;
    if (editor) {
      editor.addEventListener('input', handleInput, true);
      editor.addEventListener('focus', handleFocus, true);
    }

    return () => {
      if (editor) {
        editor.removeEventListener('input', handleInput, true);
        editor.removeEventListener('focus', handleFocus, true);
      }
    };
  }, []);

  const handleCancelTask = () => {
    setIsAddingTask(false);
    setNewTaskText('');
  };

  const handleTaskKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddTask();
    } else if (e.key === 'Escape') {
      handleCancelTask();
    }
  };

  const addNewParticipant = () => {
    if (newParticipantName.trim()) {
      const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-yellow-500'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      const newParticipant: Participant = {
        id: Date.now().toString(),
        name: newParticipantName.trim(),
        initials: newParticipantName.trim().split(' ').map(name => name[0]).join('').toUpperCase().slice(0, 2),
        color: randomColor
      };
      setLocalParticipants([...localParticipants, newParticipant]);
      setNewParticipantName('');
      setShowAddParticipant(false);
    }
  };

  const removeParticipant = (id: string) => {
    setLocalParticipants(localParticipants.filter(p => p.id !== id));
  };

  const smartSuggestions = [
    { icon: <Slash className="w-3 h-3" />, label: 'Task', action: () => setIsAddingTask(true) },
    { icon: <span className="text-purple-600">◆</span>, label: '/ Decision', action: insertDecisionBlock },
    { icon: <TableIcon className="w-3 h-3" />, label: '/ Table', action: insertTable },
  ];

  // Default participants if none provided
  const defaultParticipants: Participant[] = [
    { id: '1', name: 'John Doe', initials: 'JD', color: 'bg-blue-500' },
    { id: '2', name: 'Sarah Smith', initials: 'SS', color: 'bg-green-500' },
    { id: '3', name: 'Mike Johnson', initials: 'MJ', color: 'bg-purple-500' },
  ];

  const displayParticipants = participants.length > 0 ? participants : defaultParticipants;

  // Sample tasks for placeholder
  const sampleTasks: TaskItemData[] = [
    {
      id: '1',
      text: 'Finalize Q2 marketing budget',
      completed: false,
      frequency: 'weekly'
    },
    {
      id: '2',
      text: 'Review TikTok campaign metrics',
      completed: false,
      status: 'In Progress'
    },
    {
      id: '3',
      text: 'Schedule client presentation',
      completed: false,
      frequency: 'monthly'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Ultra-minimal top bar */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="w-full px-4 md:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            {/* Meeting Title */}
            {isEditing ? (
              <input
                type="text"
                value={localTitle}
                onChange={(e) => setLocalTitle(e.target.value)}
                onBlur={handleTitleBlur}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleTitleBlur();
                  }
                }}
                className="text-lg font-medium text-slate-900 bg-transparent border-none outline-none focus:ring-0 p-0"
                autoFocus
              />
            ) : (
              <h1 
                className="text-lg font-medium text-slate-900 cursor-text hover:text-slate-700 transition-colors"
                onClick={() => setIsEditing(true)}
              >
                {localTitle}
              </h1>
            )}

            {/* Status indicators */}
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-slate-500">Last saved {lastSaved.toLocaleTimeString()}</span>
            </div>
          </div>

          {/* Right side controls */}
          <div className="flex items-center gap-3">
            {/* Participants Section - matching the mock image */}
            <div className="relative flex items-center gap-2">
              {/* Avatars */}
              <div className="flex items-center -space-x-2">
                {localParticipants.slice(0, 3).map((participant) => (
                  <div
                    key={participant.id}
                    className={`w-9 h-9 rounded-full ${participant.color} flex items-center justify-center text-xs font-semibold text-white border-2 border-white shadow-sm`}
                    title={participant.name}
                  >
                    {participant.initials}
                  </div>
                ))}
              </div>
              
              {/* Voice recording button */}
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleMicClick}
                  className={`w-9 h-9 rounded-full shadow-sm flex items-center justify-center transition-colors border-2 border-white ${
                    micPermissionDenied 
                      ? 'bg-orange-500 hover:bg-orange-600' 
                      : isRecording 
                      ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                      : 'bg-[#3B82F6] hover:bg-[#2563EB]'
                  }`}
                  title={
                    micPermissionDenied 
                      ? 'Microphone access needed - Click to grant permission' 
                      : isRecording 
                      ? 'Stop recording' 
                      : 'Start voice input'
                  }
                >
                  {isRecording ? (
                    <div className="w-3 h-3 bg-white rounded-sm" />
                  ) : (
                    <Mic className="w-4 h-4 text-white" />
                  )}
                </motion.button>
                
                {/* Permission tooltip */}
                {micPermissionDenied && (
                  <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-4 py-3 rounded-lg shadow-xl z-50 w-80">
                    <div className="font-semibold mb-2 text-sm">🚫 Microphone Access Blocked</div>
                    <div className="text-slate-300 text-left space-y-2">
                      <div className="bg-red-500/20 border border-red-500/30 rounded px-2 py-1.5 mb-2">
                        <p className="text-red-300 font-medium text-[11px]">
                          {typeof window !== 'undefined' && !window.isSecureContext 
                            ? '⚠️ Not secure: Must use HTTPS or localhost'
                            : '⚠️ Permission denied by browser'
                          }
                        </p>
                      </div>
                      <p className="font-medium">To enable voice-to-text:</p>
                      <ol className="list-decimal list-inside space-y-1 text-[11px]">
                        {typeof window !== 'undefined' && !window.isSecureContext ? (
                          <>
                            <li>Access via HTTPS (not HTTP)</li>
                            <li>Or use localhost during development</li>
                            <li>Check console for details</li>
                          </>
                        ) : (
                          <>
                            <li>Click the 🔒 icon in your address bar</li>
                            <li>Find "Microphone" permissions</li>
                            <li>Change to "Allow"</li>
                            <li>Refresh the page and try again</li>
                          </>
                        )}
                      </ol>
                    </div>
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 rotate-45" />
                  </div>
                )}
              </div>
              
              {/* Participants dropdown button */}
              <button
                onClick={() => setShowParticipantsDropdown(!showParticipantsDropdown)}
                className="flex items-center gap-1 text-sm text-slate-700 hover:text-slate-900 transition-colors px-2 py-1 rounded-md hover:bg-slate-100"
              >
                <span className="font-medium">Participants:</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {/* Participants Dropdown */}
              <AnimatePresence>
                {showParticipantsDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-12 right-0 bg-white border border-slate-200 rounded-lg shadow-xl p-4 w-72 z-50"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-slate-900">Live Participants</h3>
                      <button
                        onClick={() => setShowAddParticipant(!showAddParticipant)}
                        className="text-[#3B82F6] hover:text-[#2563EB] transition-colors"
                      >
                        <UserPlus className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Add Participant Form */}
                    {showAddParticipant && (
                      <div className="mb-4 p-3 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={newParticipantName}
                            onChange={(e) => setNewParticipantName(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                addNewParticipant();
                              }
                            }}
                            className="flex-1 text-sm px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent"
                            placeholder="Enter name..."
                            autoFocus
                          />
                          <Button
                            size="sm"
                            className="h-9 px-3 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm"
                            onClick={addNewParticipant}
                          >
                            Add
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Participants List */}
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {localParticipants.map((participant) => (
                        <div
                          key={participant.id}
                          className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg group transition-colors"
                        >
                          <div className="relative">
                            <div
                              className={`w-9 h-9 rounded-full ${participant.color} flex items-center justify-center text-xs font-semibold text-white shadow-sm`}
                            >
                              {participant.initials}
                            </div>
                            {/* Online status indicator */}
                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium text-slate-900">{participant.name}</div>
                            <div className="text-xs text-green-600">● Online</div>
                          </div>
                          <button
                            onClick={() => removeParticipant(participant.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-4 h-4 text-slate-400 hover:text-red-500 transition-colors" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Button variant="outline" size="sm" className="h-8 px-3 text-sm">
              Share
            </Button>
            <Button size="sm" className="h-8 px-4 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm">
              Save
            </Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Centered canvas */}
      <div className="w-full px-4 md:px-8 py-8">
        {/* Floating toolbar */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky top-20 z-40 mb-6"
        >
          <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-1.5 flex items-center gap-1 flex-wrap">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('bold')}
              className="h-8 w-8 p-0 hover:bg-slate-100"
              title="Bold"
            >
              <Bold className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('italic')}
              className="h-8 w-8 p-0 hover:bg-slate-100"
              title="Italic"
            >
              <Italic className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('underline')}
              className="h-8 w-8 p-0 hover:bg-slate-100"
              title="Underline"
            >
              <Underline className="w-4 h-4" />
            </Button>

            <div className="w-px h-6 bg-slate-200 mx-1" />

            {/* Heading Dropdown */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowHeadingDropdown(!showHeadingDropdown)}
                className="h-8 px-3 hover:bg-slate-100 flex items-center gap-1.5"
                title="Headings"
              >
                <span className="text-xs font-medium">Heading</span>
                <ChevronDown className="w-3 h-3" />
              </Button>

              {/* Dropdown Menu */}
              <AnimatePresence>
                {showHeadingDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-10 left-0 bg-white border border-slate-200 rounded-lg shadow-xl py-1 w-32 z-50"
                  >
                    {[1, 2, 3, 4, 5, 6].map((level) => (
                      <button
                        key={level}
                        onClick={() => {
                          execCommand('formatBlock', `<h${level}>`);
                          setShowHeadingDropdown(false);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-slate-100 transition-colors flex items-center justify-between"
                      >
                        <span className="text-sm font-medium text-slate-700">H{level}</span>
                        <span 
                          className="text-slate-400" 
                          style={{ fontSize: `${20 - level * 2}px`, fontWeight: 600 }}
                        >
                          Aa
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="w-px h-6 bg-slate-200 mx-1" />

            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('insertUnorderedList')}
              className="h-8 w-8 p-0 hover:bg-slate-100"
              title="Bullet List"
            >
              <List className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => execCommand('insertOrderedList')}
              className="h-8 w-8 p-0 hover:bg-slate-100"
              title="Numbered List"
            >
              <ListOrdered className="w-4 h-4" />
            </Button>

            <div className="w-px h-6 bg-slate-200 mx-1" />

            <Button
              variant="ghost"
              size="sm"
              onClick={() => insertImage()}
              className="h-8 w-8 p-0 hover:bg-slate-100"
              title="Insert Image"
            >
              <ImageIcon className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => insertTable()}
              className="h-8 w-8 p-0 hover:bg-slate-100"
              title="Insert Table"
            >
              <TableIcon className="w-4 h-4" />
            </Button>

            <div className="w-px h-6 bg-slate-200 mx-1" />

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsAddingTask(true)}
              className="h-8 px-3 hover:bg-slate-100 flex items-center gap-1.5"
              title="Insert Task"
            >
              <CheckSquare className="w-4 h-4" />
              <span className="text-xs font-medium">Task</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={insertDecisionBlock}
              className="h-8 px-3 hover:bg-slate-100 flex items-center gap-1.5 text-purple-600"
              title="Insert Decision"
            >
              <span className="text-sm">◆</span>
              <span className="text-xs font-medium">Decision</span>
            </Button>

            <div className="w-px h-6 bg-slate-200 mx-1" />

            <Button
              variant="ghost"
              size="sm"
              onClick={() => insertQuoteBlock()}
              className="h-8 w-8 p-0 hover:bg-slate-100"
              title="Quote"
            >
              <Quote className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => insertCodeBlock()}
              className="h-8 w-8 p-0 hover:bg-slate-100"
              title="Code"
            >
              <Code className="w-4 h-4" />
            </Button>

            <div className="w-px h-6 bg-slate-200 mx-1" />

            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-3 hover:bg-slate-100 flex items-center gap-1.5 text-purple-600"
              title="AI Assist"
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-xs font-medium">AI</span>
            </Button>
          </div>
        </motion.div>

        {/* Editor */}
        <div className="bg-white rounded-lg relative">
          {/* Add Task Input - Positioned above editor when active */}
          <AnimatePresence>
            {isAddingTask && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-start gap-2 mb-4"
              >
                <textarea
                  ref={taskInputRef}
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  onKeyDown={handleTaskKeyPress}
                  placeholder="Enter task name..."
                  rows={1}
                  className="flex-1 min-h-[36px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent resize-none overflow-hidden"
                  autoFocus
                />
                <Button
                  size="sm"
                  onClick={handleAddTask}
                  className="bg-[#3B82F6] hover:bg-[#2563EB] text-white h-9 px-4 shrink-0"
                >
                  Add
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleCancelTask}
                  className="h-9 px-3 shrink-0"
                >
                  Cancel
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main editor div - single onKeyDown handler */}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={(e) => {
              isInternalUpdate.current = true;
              const newContent = e.currentTarget.innerHTML;
              onChange(newContent);
              // Track if editor has content and hide suggestions
              setHasEditorContent(!!newContent.trim());
              if (newContent && showSmartSuggestions) {
                setShowSmartSuggestions(false);
              }

              // Detect slash commands
              const selection = window.getSelection();
              if (selection && selection.rangeCount > 0) {
                const range = selection.getRangeAt(0);
                const textBeforeCursor = range.startContainer.textContent?.slice(0, range.startOffset) || '';
                const lastWord = textBeforeCursor.split(/\s/).pop() || '';
                
                if (lastWord === '/task' || lastWord === '/decision' || lastWord === '/table') {
                  // Get cursor position for menu placement
                  const rect = range.getBoundingClientRect();
                  setSlashMenuPosition({ top: rect.bottom + 5, left: rect.left });
                  setShowSlashMenu(true);
                } else {
                  setShowSlashMenu(false);
                }
              }
            }}
            onKeyDown={(e) => {
              if (showSlashMenu && (e.key === 'Enter' || e.key === 'Tab')) {
                e.preventDefault();
                // Execute the slash command
                const selection = window.getSelection();
                if (selection && selection.rangeCount > 0) {
                  const range = selection.getRangeAt(0);
                  const textBeforeCursor = range.startContainer.textContent?.slice(0, range.startOffset) || '';
                  const lastWord = textBeforeCursor.split(/\s/).pop() || '';
                  
                  // Remove the slash command text
                  const textNode = range.startContainer;
                  if (textNode.nodeType === Node.TEXT_NODE && textNode.textContent) {
                    const beforeCommand = textNode.textContent.slice(0, range.startOffset - lastWord.length);
                    const afterCommand = textNode.textContent.slice(range.startOffset);
                    textNode.textContent = beforeCommand + afterCommand;
                    
                    // Update cursor position
                    range.setStart(textNode, beforeCommand.length);
                    range.collapse(true);
                  }
                  
                  // Execute command
                  if (lastWord === '/task') {
                    setShowSlashMenu(false);
                    setIsAddingTask(true);
                  } else if (lastWord === '/decision') {
                    setShowSlashMenu(false);
                    insertDecisionBlock();
                  } else if (lastWord === '/table') {
                    setShowSlashMenu(false);
                    insertTable();
                  }
                }
              } else if (showSlashMenu && e.key === 'Escape') {
                setShowSlashMenu(false);
              }
            }}
            className="prose prose-slate max-w-none focus:outline-none min-h-[600px] text-slate-900 leading-relaxed"
            style={{
              fontSize: '16px',
              lineHeight: '1.75',
            }}
          />

          {/* Placeholder overlay - rendered OUTSIDE contentEditable, positioned absolutely */}
          {!hasEditorContent && !isAddingTask && (
            <div className="absolute top-0 left-0 right-0 pointer-events-none">
              <div className="space-y-8 opacity-60">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-3">Today's Discussion</h2>
                  <ul className="space-y-2 ml-6">
                    <li className="text-slate-700">Reviewed Q1 growth metrics</li>
                    <li className="text-slate-700">
                      New campaign strategy for <strong>TikTok</strong> and <strong>Instagram</strong>
                    </li>
                  </ul>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-4">Action Items</h2>
                  <div className="space-y-1">
                    {sampleTasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        item={task}
                        onToggle={() => {}}
                        onDelete={() => {}}
                        readOnly={true}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-slate-700 mb-3">Next steps...</h3>
                  <ol className="space-y-2 ml-6 list-decimal">
                    <li className="text-slate-700">Finalize budget by Friday</li>
                    <li className="text-slate-700">Schedule follow-up meeting</li>
                  </ol>
                </div>

                <div className="pl-4 pr-4 py-3 rounded-lg bg-purple-50 border-l-4 border-purple-500 relative">
                  <div className="flex items-start gap-3">
                    <div className="flex items-center gap-2 text-purple-600 font-medium text-sm mt-0.5">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Decision
                    </div>
                    <div className="flex-1">
                      <div className="text-slate-900">Move forward with <strong>TikTok ads campaign</strong></div>
                    </div>
                    <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                      <svg className="w-4 h-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Smart suggestions - positioned below placeholder */}
          {!hasEditorContent && showSmartSuggestions && (
            <div className="mt-8 mb-8">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-medium text-slate-600">Smart suggestions:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {smartSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={suggestion.action}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors text-slate-700"
                  >
                    {suggestion.icon}
                    <span>{suggestion.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Slash command menu */}
          {showSlashMenu && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="fixed bg-white border border-slate-200 rounded-lg shadow-xl py-1 z-50 min-w-[200px]"
              style={{ top: slashMenuPosition.top, left: slashMenuPosition.left }}
            >
              <button
                onClick={() => {
                  const selection = window.getSelection();
                  if (selection && selection.rangeCount > 0) {
                    const range = selection.getRangeAt(0);
                    const textNode = range.startContainer;
                    if (textNode.nodeType === Node.TEXT_NODE && textNode.textContent) {
                      const textBeforeCursor = textNode.textContent.slice(0, range.startOffset);
                      const lastWord = textBeforeCursor.split(/\s/).pop() || '';
                      const beforeCommand = textNode.textContent.slice(0, range.startOffset - lastWord.length);
                      const afterCommand = textNode.textContent.slice(range.startOffset);
                      textNode.textContent = beforeCommand + afterCommand;
                      range.setStart(textNode, beforeCommand.length);
                      range.collapse(true);
                    }
                  }
                  setShowSlashMenu(false);
                  setIsAddingTask(true);
                }}
                className="w-full px-3 py-2 text-left hover:bg-slate-100 transition-colors flex items-center gap-2"
              >
                <CheckSquare className="w-4 h-4 text-slate-600" />
                <div>
                  <div className="text-sm font-medium text-slate-900">Task</div>
                  <div className="text-xs text-slate-500">/task</div>
                </div>
              </button>
              <button
                onClick={() => {
                  const selection = window.getSelection();
                  if (selection && selection.rangeCount > 0) {
                    const range = selection.getRangeAt(0);
                    const textNode = range.startContainer;
                    if (textNode.nodeType === Node.TEXT_NODE && textNode.textContent) {
                      const textBeforeCursor = textNode.textContent.slice(0, range.startOffset);
                      const lastWord = textBeforeCursor.split(/\s/).pop() || '';
                      const beforeCommand = textNode.textContent.slice(0, range.startOffset - lastWord.length);
                      const afterCommand = textNode.textContent.slice(range.startOffset);
                      textNode.textContent = beforeCommand + afterCommand;
                      range.setStart(textNode, beforeCommand.length);
                      range.collapse(true);
                    }
                  }
                  setShowSlashMenu(false);
                  insertDecisionBlock();
                }}
                className="w-full px-3 py-2 text-left hover:bg-slate-100 transition-colors flex items-center gap-2"
              >
                <span className="text-purple-600 text-lg">◆</span>
                <div>
                  <div className="text-sm font-medium text-slate-900">Decision</div>
                  <div className="text-xs text-slate-500">/decision</div>
                </div>
              </button>
              <button
                onClick={() => {
                  const selection = window.getSelection();
                  if (selection && selection.rangeCount > 0) {
                    const range = selection.getRangeAt(0);
                    const textNode = range.startContainer;
                    if (textNode.nodeType === Node.TEXT_NODE && textNode.textContent) {
                      const textBeforeCursor = textNode.textContent.slice(0, range.startOffset);
                      const lastWord = textBeforeCursor.split(/\s/).pop() || '';
                      const beforeCommand = textNode.textContent.slice(0, range.startOffset - lastWord.length);
                      const afterCommand = textNode.textContent.slice(range.startOffset);
                      textNode.textContent = beforeCommand + afterCommand;
                      range.setStart(textNode, beforeCommand.length);
                      range.collapse(true);
                    }
                  }
                  setShowSlashMenu(false);
                  insertTable();
                }}
                className="w-full px-3 py-2 text-left hover:bg-slate-100 transition-colors flex items-center gap-2"
              >
                <TableIcon className="w-4 h-4 text-slate-600" />
                <div>
                  <div className="text-sm font-medium text-slate-900">Table</div>
                  <div className="text-xs text-slate-500">/table</div>
                </div>
              </button>
            </motion.div>
          )}

          {/* Status Dropdown Menu */}
          {statusMenuOpen && (
            <div 
              className="fixed bg-white border border-slate-200 rounded-md shadow-lg py-1 min-w-[140px] z-50"
              style={{ top: statusMenuPosition.top, left: statusMenuPosition.left }}
            >
              <button
                onClick={() => {
                  const taskWrapper = document.querySelector(`[data-task-id="${statusMenuOpen}"]`);
                  if (taskWrapper && editorRef.current) {
                    const existingBadge = taskWrapper.querySelector('.status-badge');
                    if (existingBadge) {
                      existingBadge.textContent = 'In Progress';
                    } else {
                      const badge = document.createElement('button');
                      badge.className = 'px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded shrink-0 hover:bg-slate-200 transition-colors status-badge';
                      badge.textContent = 'In Progress';
                      const statusBtn = taskWrapper.querySelector('.status-btn');
                      statusBtn?.parentNode?.insertBefore(badge, statusBtn);
                      // Hide the status button icon
                      if (statusBtn) {
                        (statusBtn as HTMLElement).style.display = 'none';
                      }
                    }
                    onChange(editorRef.current.innerHTML);
                  }
                  setStatusMenuOpen(null);
                }}
                className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                In Progress
              </button>
              <button
                onClick={() => {
                  const taskWrapper = document.querySelector(`[data-task-id="${statusMenuOpen}"]`);
                  if (taskWrapper && editorRef.current) {
                    const existingBadge = taskWrapper.querySelector('.status-badge');
                    if (existingBadge) {
                      existingBadge.textContent = 'In Review';
                    } else {
                      const badge = document.createElement('button');
                      badge.className = 'px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded shrink-0 hover:bg-slate-200 transition-colors status-badge';
                      badge.textContent = 'In Review';
                      const statusBtn = taskWrapper.querySelector('.status-btn');
                      statusBtn?.parentNode?.insertBefore(badge, statusBtn);
                      // Hide the status button icon
                      if (statusBtn) {
                        (statusBtn as HTMLElement).style.display = 'none';
                      }
                    }
                    onChange(editorRef.current.innerHTML);
                  }
                  setStatusMenuOpen(null);
                }}
                className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                In Review
              </button>
              <button
                onClick={() => {
                  const taskWrapper = document.querySelector(`[data-task-id="${statusMenuOpen}"]`);
                  if (taskWrapper && editorRef.current) {
                    const existingBadge = taskWrapper.querySelector('.status-badge');
                    if (existingBadge) {
                      existingBadge.textContent = 'Blocked';
                    } else {
                      const badge = document.createElement('button');
                      badge.className = 'px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded shrink-0 hover:bg-slate-200 transition-colors status-badge';
                      badge.textContent = 'Blocked';
                      const statusBtn = taskWrapper.querySelector('.status-btn');
                      statusBtn?.parentNode?.insertBefore(badge, statusBtn);
                      // Hide the status button icon
                      if (statusBtn) {
                        (statusBtn as HTMLElement).style.display = 'none';
                      }
                    }
                    onChange(editorRef.current.innerHTML);
                  }
                  setStatusMenuOpen(null);
                }}
                className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Blocked
              </button>
              <div className="border-t border-slate-200 my-1" />
              <button
                onClick={() => {
                  const taskWrapper = document.querySelector(`[data-task-id="${statusMenuOpen}"]`);
                  if (taskWrapper && editorRef.current) {
                    const existingBadge = taskWrapper.querySelector('.status-badge');
                    const statusBtn = taskWrapper.querySelector('.status-btn');
                    if (existingBadge) {
                      existingBadge.remove();
                      // Show the status button icon again
                      if (statusBtn) {
                        (statusBtn as HTMLElement).style.display = '';
                      }
                      onChange(editorRef.current.innerHTML);
                    }
                  }
                  setStatusMenuOpen(null);
                }}
                className="w-full text-left px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-50 transition-colors"
              >
                Clear status
              </button>
            </div>
          )}

          {/* Frequency Dropdown Menu */}
          {frequencyMenuOpen && (
            <div 
              className="fixed bg-white border border-slate-200 rounded-md shadow-lg py-1 min-w-[140px] z-50"
              style={{ top: frequencyMenuPosition.top, left: frequencyMenuPosition.left }}
            >
              <button
                onClick={() => {
                  const taskWrapper = document.querySelector(`[data-task-id="${frequencyMenuOpen}"]`);
                  if (taskWrapper && editorRef.current) {
                    const existingBadge = taskWrapper.querySelector('.frequency-badge');
                    if (existingBadge) {
                      existingBadge.childNodes.forEach(node => {
                        if (node.nodeType === Node.TEXT_NODE) {
                          node.textContent = 'Daily';
                        }
                      });
                    } else {
                      const badge = document.createElement('button');
                      badge.className = 'px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded shrink-0 hover:bg-blue-100 transition-colors flex items-center gap-1 frequency-badge';
                      badge.innerHTML = `
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                          <polyline points="17 1 21 5 17 9"></polyline>
                          <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
                          <polyline points="7 23 3 19 7 15"></polyline>
                          <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
                        </svg>
                        Daily
                      `;
                      const freqBtn = taskWrapper.querySelector('.frequency-btn');
                      freqBtn?.parentNode?.insertBefore(badge, freqBtn);
                      // Hide the frequency button icon
                      if (freqBtn) {
                        (freqBtn as HTMLElement).style.display = 'none';
                      }
                    }
                    onChange(editorRef.current.innerHTML);
                  }
                  setFrequencyMenuOpen(null);
                }}
                className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Daily
              </button>
              <button
                onClick={() => {
                  const taskWrapper = document.querySelector(`[data-task-id="${frequencyMenuOpen}"]`);
                  if (taskWrapper && editorRef.current) {
                    const existingBadge = taskWrapper.querySelector('.frequency-badge');
                    const freqBtn = taskWrapper.querySelector('.frequency-btn');
                    if (existingBadge) {
                      existingBadge.childNodes.forEach(node => {
                        if (node.nodeType === Node.TEXT_NODE) {
                          node.textContent = 'Weekly';
                        }
                      });
                    } else {
                      const badge = document.createElement('button');
                      badge.className = 'px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded shrink-0 hover:bg-blue-100 transition-colors flex items-center gap-1 frequency-badge';
                      badge.innerHTML = `
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                          <polyline points="17 1 21 5 17 9"></polyline>
                          <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
                          <polyline points="7 23 3 19 7 15"></polyline>
                          <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
                        </svg>
                        Weekly
                      `;
                      freqBtn?.parentNode?.insertBefore(badge, freqBtn);
                      // Hide the frequency button icon
                      if (freqBtn) {
                        (freqBtn as HTMLElement).style.display = 'none';
                      }
                    }
                    onChange(editorRef.current.innerHTML);
                  }
                  setFrequencyMenuOpen(null);
                }}
                className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Weekly
              </button>
              <button
                onClick={() => {
                  const taskWrapper = document.querySelector(`[data-task-id="${frequencyMenuOpen}"]`);
                  if (taskWrapper && editorRef.current) {
                    const existingBadge = taskWrapper.querySelector('.frequency-badge');
                    if (existingBadge) {
                      existingBadge.childNodes.forEach(node => {
                        if (node.nodeType === Node.TEXT_NODE) {
                          node.textContent = 'Monthly';
                        }
                      });
                    } else {
                      const badge = document.createElement('button');
                      badge.className = 'px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded shrink-0 hover:bg-blue-100 transition-colors flex items-center gap-1 frequency-badge';
                      badge.innerHTML = `
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                          <polyline points="17 1 21 5 17 9"></polyline>
                          <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
                          <polyline points="7 23 3 19 7 15"></polyline>
                          <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
                        </svg>
                        Monthly
                      `;
                      const freqBtn = taskWrapper.querySelector('.frequency-btn');
                      freqBtn?.parentNode?.insertBefore(badge, freqBtn);
                      // Hide the frequency button icon
                      if (freqBtn) {
                        (freqBtn as HTMLElement).style.display = 'none';
                      }
                    }
                    onChange(editorRef.current.innerHTML);
                  }
                  setFrequencyMenuOpen(null);
                }}
                className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Monthly
              </button>
              <button
                onClick={() => {
                  const taskWrapper = document.querySelector(`[data-task-id="${frequencyMenuOpen}"]`);
                  if (taskWrapper && editorRef.current) {
                    const existingBadge = taskWrapper.querySelector('.frequency-badge');
                    const freqBtn = taskWrapper.querySelector('.frequency-btn');
                    if (existingBadge) {
                      existingBadge.childNodes.forEach(node => {
                        if (node.nodeType === Node.TEXT_NODE) {
                          node.textContent = 'Quarterly';
                        }
                      });
                    } else {
                      const badge = document.createElement('button');
                      badge.className = 'px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded shrink-0 hover:bg-blue-100 transition-colors flex items-center gap-1 frequency-badge';
                      badge.innerHTML = `
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                          <polyline points="17 1 21 5 17 9"></polyline>
                          <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
                          <polyline points="7 23 3 19 7 15"></polyline>
                          <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
                        </svg>
                        Quarterly
                      `;
                      freqBtn?.parentNode?.insertBefore(badge, freqBtn);
                      // Hide the frequency button icon
                      if (freqBtn) {
                        (freqBtn as HTMLElement).style.display = 'none';
                      }
                    }
                    onChange(editorRef.current.innerHTML);
                  }
                  setFrequencyMenuOpen(null);
                }}
                className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Quarterly
              </button>
              <div className="border-t border-slate-200 my-1" />
              <button
                onClick={() => {
                  const taskWrapper = document.querySelector(`[data-task-id="${frequencyMenuOpen}"]`);
                  if (taskWrapper && editorRef.current) {
                    const existingBadge = taskWrapper.querySelector('.frequency-badge');
                    const freqBtn = taskWrapper.querySelector('.frequency-btn');
                    if (existingBadge) {
                      existingBadge.remove();
                      // Show the frequency button icon again
                      if (freqBtn) {
                        (freqBtn as HTMLElement).style.display = '';
                      }
                      onChange(editorRef.current.innerHTML);
                    }
                  }
                  setFrequencyMenuOpen(null);
                }}
                className="w-full text-left px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-50 transition-colors"
              >
                Clear frequency
              </button>
            </div>
          )}
        </div>

        {/* Command palette hint */}
        <div className="fixed bottom-8 left-8 text-xs text-slate-400 flex items-center gap-1.5">
          <span>Press</span>
          <kbd className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-600 font-mono">/</kbd>
          <span>to see commands</span>
        </div>
      </div>

      {/* CSS for decision input placeholder */}
      <style>{`
        .decision-input.empty:before {
          content: attr(data-placeholder);
          color: #94a3b8;
          pointer-events: none;
        }
        .decision-input:focus.empty:before {
          content: '';
        }
      `}</style>

      {/* Image Modal - Full View */}
      <AnimatePresence>
        {imageModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/95 backdrop-blur-md"
            onClick={() => setImageModalOpen(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setImageModalOpen(false);
            }}
            tabIndex={0}
          >
            {/* Close button */}
            <button
              onClick={() => setImageModalOpen(false)}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 flex items-center justify-center transition-all group z-10"
            >
              <X className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
            </button>

            {/* Image container */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.19, 1, 0.22, 1] }}
              className="relative max-w-[90vw] max-h-[90vh] p-4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Glass panel container */}
              <div className="relative bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
                <img
                  src={modalImageSrc}
                  alt="Full view"
                  className="max-w-full max-h-[85vh] w-auto h-auto object-contain rounded-xl"
                  style={{
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}