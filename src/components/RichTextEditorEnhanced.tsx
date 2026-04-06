import React, { useRef, useState, useCallback } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { 
  Bold, 
  Italic, 
  Underline, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  List,
  ListOrdered,
  Type,
  Palette,
  Maximize2,
  Minimize2,
  Save,
  Eye,
  Lightbulb,
  FileText,
  Zap,
  ChevronDown,
  ChevronRight,
  Trash2,
  MoveUp,
  MoveDown
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export interface Participant {
  id: string;
  name: string;
  email: string;
  photoUrl?: string;
}

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSave?: () => void;
  placeholder?: string;
  className?: string;
  additionalToolbarButtons?: React.ReactNode;
  onGenerateInsights?: () => void;
  generatingInsights?: boolean;
  onAISuggest?: () => void;
  analysisId?: string;
  meetingTitle?: string;
  meetingDate?: string;
  onTitleChange?: (title: string) => void;
  onDateChange?: (date: string) => void;
  participants?: Participant[];
}

export function RichTextEditorEnhanced({ 
  value, 
  onChange, 
  onSave, 
  placeholder = "Start writing your notes...",
  className = "",
  additionalToolbarButtons,
  onGenerateInsights,
  generatingInsights = false,
  onAISuggest,
  analysisId,
  meetingTitle,
  meetingDate,
  onTitleChange,
  onDateChange,
  participants = []
}: RichTextEditorProps) {
  console.log('🎨 RichTextEditorEnhanced props:', { meetingTitle, meetingDate, onTitleChange: !!onTitleChange, onDateChange: !!onDateChange });
  
  const editorRef = useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = useState('16px');
  const [fontFamily, setFontFamily] = useState('system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [aiStep, setAiStep] = useState<'idle' | 'analyzing' | 'suggestions' | 'complete'>('idle');
  const [suggestions, setSuggestions] = useState<Array<{id: string, text: string, type: string}>>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(null);
  const savedSelectionRef = useRef<Range | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);

  // Close templates dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showTemplates && !target.closest('.template-dropdown-container')) {
        setShowTemplates(false);
      }
    };

    if (showTemplates) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showTemplates]);

  // Initialize content once
  React.useEffect(() => {
    if (editorRef.current && !editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value || '';
      updateCounts();
    }
  }, []);

  const updateCounts = useCallback(() => {
    if (editorRef.current) {
      const text = editorRef.current.innerText || '';
      setWordCount(text.trim().split(/\s+/).filter(word => word.length > 0).length);
      setCharCount(text.length);
    }
  }, []);

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      const content = editorRef.current.innerHTML;
      // Use requestAnimationFrame to avoid blocking the UI
      requestAnimationFrame(() => {
        onChange(content);
        updateCounts();
      });
    }
  }, [onChange, updateCounts]);

  const executeCommand = useCallback((command: string, value?: string) => {
    if (!editorRef.current) {
      console.log('Editor ref not available');
      return;
    }
    
    // Force focus
    editorRef.current.focus();
    
    // Wait a tiny bit for focus to be set
    requestAnimationFrame(() => {
      const selection = window.getSelection();
      console.log('Selection:', selection);
      console.log('Range count:', selection?.rangeCount);
      console.log('Is collapsed:', selection?.isCollapsed);
      console.log('Selected text:', selection?.toString());
      
      if (!selection || selection.rangeCount === 0) {
        console.log('ERROR: No selection available');
        // Try to create a selection
        const range = document.createRange();
        if (editorRef.current) {
          range.selectNodeContents(editorRef.current);
          range.collapse(false);
          selection?.removeAllRanges();
          selection?.addRange(range);
        }
      }
      
      // Try execCommand first - it's most reliable
      console.log('Executing command:', command);
      const result = document.execCommand(command, false, value);
      console.log('ExecCommand result:', result);
      
      // Force update
      setTimeout(() => {
        handleInput();
        console.log('Updated content');
      }, 10);
    });
  }, [handleInput]);

  // Keyboard shortcuts handler
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Detect if Mac (metaKey) or Windows/Linux (ctrlKey)
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modifier = isMac ? e.metaKey : e.ctrlKey;

      // Bold: Cmd/Ctrl + B
      if (modifier && e.key === 'b') {
        e.preventDefault();
        console.log('⌨️ Keyboard shortcut: Bold');
        executeCommand('bold');
        return;
      }

      // Italic: Cmd/Ctrl + I
      if (modifier && e.key === 'i') {
        e.preventDefault();
        console.log('⌨️ Keyboard shortcut: Italic');
        executeCommand('italic');
        return;
      }

      // Underline: Cmd/Ctrl + U
      if (modifier && e.key === 'u') {
        e.preventDefault();
        console.log('⌨️ Keyboard shortcut: Underline');
        executeCommand('underline');
        return;
      }

      // Bullet List: Cmd/Ctrl + Shift + 8
      if (modifier && e.shiftKey && e.key === '8') {
        e.preventDefault();
        console.log('⌨️ Keyboard shortcut: Bullet List');
        executeCommand('insertUnorderedList');
        return;
      }

      // Numbered List: Cmd/Ctrl + Shift + 7
      if (modifier && e.shiftKey && e.key === '7') {
        e.preventDefault();
        console.log('⌨️ Keyboard shortcut: Numbered List');
        executeCommand('insertOrderedList');
        return;
      }

      // Align Left: Cmd/Ctrl + Shift + L
      if (modifier && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        console.log('⌨️ Keyboard shortcut: Align Left');
        executeCommand('justifyLeft');
        return;
      }

      // Align Center: Cmd/Ctrl + Shift + E
      if (modifier && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        console.log('⌨️ Keyboard shortcut: Align Center');
        executeCommand('justifyCenter');
        return;
      }

      // Align Right: Cmd/Ctrl + Shift + R
      if (modifier && e.shiftKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        console.log('⌨️ Keyboard shortcut: Align Right');
        executeCommand('justifyRight');
        return;
      }

      // Save: Cmd/Ctrl + S
      if (modifier && e.key === 's') {
        e.preventDefault();
        console.log('⌨️ Keyboard shortcut: Save');
        if (onSave) {
          onSave();
        }
        return;
      }
    };

    const editor = editorRef.current;
    if (editor) {
      editor.addEventListener('keydown', handleKeyDown);
      return () => {
        editor.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [executeCommand, onSave]);

  // Track selection changes to update font size and family dropdowns
  React.useEffect(() => {
    const updateFormatting = () => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      // Get the parent element of the current selection
      const parentElement = selection.anchorNode?.parentElement;
      if (!parentElement) return;

      // Get computed styles
      const computedStyle = window.getComputedStyle(parentElement);
      
      // Update font size
      const currentFontSize = computedStyle.fontSize;
      if (currentFontSize) {
        // Round to nearest available option
        const sizeInPx = Math.round(parseFloat(currentFontSize));
        const availableSizes = ['10', '12', '14', '16', '18', '20', '24', '28', '32', '36', '48', '60', '72', '100'];
        const closestSize = availableSizes.reduce((prev, curr) => {
          return Math.abs(parseInt(curr) - sizeInPx) < Math.abs(parseInt(prev) - sizeInPx) ? curr : prev;
        });
        setFontSize(`${closestSize}px`);
      }

      // Update font family
      const currentFontFamily = computedStyle.fontFamily;
      if (currentFontFamily) {
        // Clean up font family (remove quotes and fallbacks)
        const cleanFamily = currentFontFamily.split(',')[0].replace(/['"]/g, '').trim();
        setFontFamily(cleanFamily);
      }
    };

    const editor = editorRef.current;
    if (editor) {
      // Listen for selection changes
      document.addEventListener('selectionchange', updateFormatting);
      
      // Also listen for clicks and keyboard navigation in the editor
      editor.addEventListener('click', updateFormatting);
      editor.addEventListener('keyup', updateFormatting);

      return () => {
        document.removeEventListener('selectionchange', updateFormatting);
        editor.removeEventListener('click', updateFormatting);
        editor.removeEventListener('keyup', updateFormatting);
      };
    }
  }, []);

  const insertTemplate = useCallback((template: string) => {
    if (editorRef.current) {
      const currentContent = editorRef.current.innerHTML;
      const hasContent = currentContent && currentContent.trim() !== '';
      
      // Add divider if there's existing content
      const divider = hasContent 
        ? '<br><br>' 
        : '';
      
      // Create a temporary container to parse the template
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = template;
      const templateElement = tempDiv.firstElementChild as HTMLElement;
      
      // Add divider if needed
      if (hasContent) {
        editorRef.current.appendChild(document.createElement('br'));
        editorRef.current.appendChild(document.createElement('br'));
      }
      
      // Append the template element
      if (templateElement) {
        editorRef.current.appendChild(templateElement);
      }
      
      handleInput();
      
      // Focus on the content area inside the template
      setTimeout(() => {
        if (editorRef.current && templateElement) {
          // Find the content div (the last div in the template structure)
          const contentDiv = templateElement.querySelector('div:last-child') as HTMLElement;
          
          if (contentDiv) {
            // Focus the editor first
            editorRef.current.focus();
            
            // Create a range and selection to place cursor in the content div
            const range = document.createRange();
            const selection = window.getSelection();
            
            // If the content div is empty, add a text node
            if (contentDiv.childNodes.length === 0) {
              contentDiv.appendChild(document.createTextNode(''));
            }
            
            // Place cursor at the start of the content div
            range.setStart(contentDiv, 0);
            range.collapse(true);
            
            selection?.removeAllRanges();
            selection?.addRange(range);
            
            // Scroll into view
            contentDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }, 100);
    }
  }, [handleInput]);

  const generateAISuggestion = useCallback(async () => {
    setShowAiPanel(true);
    setAiStep('analyzing');
    setSuggestions([]);
    setSelectedSuggestion(null);
    setAiSuggestion('');
    
    try {
      const currentText = editorRef.current?.innerText || '';
      
      // Step 1: Analyzing (1 second)
      setTimeout(() => {
        setAiStep('suggestions');
        
        // Generate multiple categorized suggestions
        const allSuggestions = [
          { id: '1', text: "Add specific metrics and KPIs to make goals measurable", type: 'Structure' },
          { id: '2', text: "Break down large sections into bullet points for better readability", type: 'Formatting' },
          { id: '3', text: "Include deadlines and timelines to create accountability", type: 'Content' },
          { id: '4', text: "Add stakeholder names and responsibilities for clarity", type: 'Content' },
          { id: '5', text: "Consider adding a summary section at the end", type: 'Structure' },
          { id: '6', text: "Use bold text to highlight key action items", type: 'Formatting' },
          { id: '7', text: "Add follow-up questions to drive deeper thinking", type: 'Content' }
        ];
        
        // Select 3-4 relevant suggestions
        const selectedSuggestions = allSuggestions
          .sort(() => Math.random() - 0.5)
          .slice(0, Math.floor(Math.random() * 2) + 3);
        
        setSuggestions(selectedSuggestions);
      }, 1000);
      
    } catch (error) {
      setAiStep('complete');
      setAiSuggestion('Unable to generate suggestions at the moment.');
    }
  }, []);

  const applySuggestion = useCallback((suggestion: {id: string, text: string, type: string}) => {
    setSelectedSuggestion(suggestion.id);
    setAiSuggestion(suggestion.text);
    
    // Auto-apply common formatting suggestions
    if (suggestion.type === 'Formatting') {
      if (suggestion.text.includes('bullet points')) {
        executeCommand('insertUnorderedList');
      } else if (suggestion.text.includes('bold')) {
        executeCommand('bold');
      }
    }
    
    // Show completion state
    setTimeout(() => {
      setAiStep('complete');
    }, 800);
  }, [executeCommand]);

  const resetAI = useCallback(() => {
    setAiStep('idle');
    setSuggestions([]);
    setSelectedSuggestion(null);
    setAiSuggestion('');
    setShowAiPanel(false);
  }, []);

  // Section management functions
  const removeSection = useCallback((sectionId: string) => {
    if (editorRef.current) {
      const section = editorRef.current.querySelector(`[data-section-id="${sectionId}"]`);
      if (section) {
        section.remove();
        handleInput();
      }
    }
  }, [handleInput]);

  const moveSection = useCallback((sectionId: string, direction: 'up' | 'down') => {
    if (editorRef.current) {
      const section = editorRef.current.querySelector(`[data-section-id="${sectionId}"]`) as HTMLElement;
      if (section) {
        if (direction === 'up') {
          const prevSection = section.previousElementSibling as HTMLElement;
          if (prevSection && prevSection.hasAttribute('data-section-id')) {
            editorRef.current.insertBefore(section, prevSection);
            handleInput();
          }
        } else {
          const nextSection = section.nextElementSibling as HTMLElement;
          if (nextSection && nextSection.hasAttribute('data-section-id')) {
            editorRef.current.insertBefore(nextSection, section);
            handleInput();
          }
        }
      }
    }
  }, [handleInput]);

  // Setup section controls after template insertion
  React.useEffect(() => {
    const setupSectionControls = () => {
      if (!editorRef.current) return;
      
      const sections = editorRef.current.querySelectorAll('[data-section-id]');
      sections.forEach((section) => {
        const sectionId = section.getAttribute('data-section-id');
        if (!sectionId) return;
        
        // Check if controls already exist for this section
        const existingControls = section.querySelector('.section-controls');
        if (existingControls) {
          return; // Controls already exist, skip
        }
        
        // Create control buttons container
        const controls = document.createElement('div');
        controls.className = 'section-controls';
        controls.contentEditable = 'false';
        controls.style.cssText = 'position: absolute; top: 16px; right: 0; display: flex; gap: 4px; opacity: 0; transition: opacity 0.2s; z-index: 10;';
        
        // Move Up button
        const moveUpBtn = document.createElement('button');
        moveUpBtn.innerHTML = '<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M18 15l-6-6-6 6\"/></svg>';
        moveUpBtn.style.cssText = 'width: 24px; height: 24px; padding: 4px; background: white; border: 1px solid #E2E8F0; border-radius: 4px; cursor: pointer; color: #64748B; display: flex; align-items: center; justify-content: center; transition: all 0.2s;';
        moveUpBtn.onmouseover = () => {
          moveUpBtn.style.background = '#F1F5F9';
          moveUpBtn.style.borderColor = '#CBD5E1';
        };
        moveUpBtn.onmouseout = () => {
          moveUpBtn.style.background = 'white';
          moveUpBtn.style.borderColor = '#E2E8F0';
        };
        moveUpBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          moveSection(sectionId, 'up');
        };
        
        // Move Down button
        const moveDownBtn = document.createElement('button');
        moveDownBtn.innerHTML = '<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M6 9l6 6 6-6\"/></svg>';
        moveDownBtn.style.cssText = 'width: 24px; height: 24px; padding: 4px; background: white; border: 1px solid #E2E8F0; border-radius: 4px; cursor: pointer; color: #64748B; display: flex; align-items: center; justify-content: center; transition: all 0.2s;';
        moveDownBtn.onmouseover = () => {
          moveDownBtn.style.background = '#F1F5F9';
          moveDownBtn.style.borderColor = '#CBD5E1';
        };
        moveDownBtn.onmouseout = () => {
          moveDownBtn.style.background = 'white';
          moveDownBtn.style.borderColor = '#E2E8F0';
        };
        moveDownBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          moveSection(sectionId, 'down');
        };
        
        // Remove button
        const removeBtn = document.createElement('button');
        removeBtn.innerHTML = '<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/></svg>';
        removeBtn.style.cssText = 'width: 24px; height: 24px; padding: 4px; background: white; border: 1px solid #E2E8F0; border-radius: 4px; cursor: pointer; color: #EF4444; display: flex; align-items: center; justify-content: center; transition: all 0.2s;';
        removeBtn.onmouseover = () => {
          removeBtn.style.background = '#FEE2E2';
          removeBtn.style.borderColor = '#FCA5A5';
        };
        removeBtn.onmouseout = () => {
          removeBtn.style.background = 'white';
          removeBtn.style.borderColor = '#E2E8F0';
        };
        removeBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (confirm('Remove this section?')) {
            removeSection(sectionId);
          }
        };
        
        controls.appendChild(moveUpBtn);
        controls.appendChild(moveDownBtn);
        controls.appendChild(removeBtn);
        
        // Add hover effect to section
        const sectionElement = section as HTMLElement;
        sectionElement.onmouseenter = () => {
          const ctrl = sectionElement.querySelector('.section-controls') as HTMLElement;
          if (ctrl) ctrl.style.opacity = '1';
        };
        sectionElement.onmouseleave = () => {
          const ctrl = sectionElement.querySelector('.section-controls') as HTMLElement;
          if (ctrl) ctrl.style.opacity = '0';
        };
        
        // Find the header div and make it relative positioned
        const headerDiv = section.querySelector('div[style*=\"border-top\"]') as HTMLElement;
        if (headerDiv) {
          headerDiv.style.position = 'relative';
          headerDiv.appendChild(controls);
        }
      });
    };
    
    // Run on mount and after content changes
    setupSectionControls();
    
    // Observer to detect new sections
    if (editorRef.current) {
      const observer = new MutationObserver((mutations) => {
        // Only check if new sections were added (not replaced)
        const hasNewSections = mutations.some(mutation => {
          return Array.from(mutation.addedNodes).some(node => {
            return node instanceof HTMLElement && 
                   node.hasAttribute('data-section-id') &&
                   !node.querySelector('.section-controls');
          });
        });
        
        if (hasNewSections) {
          // Use timeout to avoid calling during DOM manipulation
          setTimeout(() => {
            setupSectionControls();
          }, 0);
        }
      });
      
      observer.observe(editorRef.current, {
        childList: true,
        subtree: false // Only watch direct children, not all descendants
      });
      
      return () => observer.disconnect();
    }
  }, [removeSection, moveSection]);

  const commonTemplates = [
    {
      name: "Overview",
      template: `<div data-section-id="${Date.now()}" style="margin: 32px 0 24px 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; position: relative;">
        <div style="border-top: 1px solid #E2E8F0; padding-top: 16px; margin-bottom: 12px;">
          <div style="font-size: 15px; font-weight: 500; color: #64748B; margin-bottom: 8px;">Overview</div>
          <div style="font-size: 13px; color: #94A3B8; font-style: italic; margin-bottom: 10px;">What changed since last meeting?</div>
        </div>
        <div style="min-height: 40px; padding: 0; border: none; outline: none; font-size: 15px; line-height: 1.6; color: #1E293B;"></div>
      </div>`
    },
    {
      name: "Paid Media",
      template: `<div data-section-id="${Date.now()}" style="margin: 32px 0 24px 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; position: relative;">
        <div style="border-top: 1px solid #E2E8F0; padding-top: 16px; margin-bottom: 12px;">
          <div style="font-size: 15px; font-weight: 500; color: #64748B; margin-bottom: 8px;">Paid Media</div>
          <div style="font-size: 13px; color: #94A3B8; font-style: italic; margin-bottom: 10px;">What changed since last meeting?</div>
        </div>
        <div style="min-height: 40px; padding: 0; border: none; outline: none; font-size: 15px; line-height: 1.6; color: #1E293B;"></div>
      </div>`
    },
    {
      name: "Email / Lifecycle",
      template: `<div data-section-id="${Date.now()}" style="margin: 32px 0 24px 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; position: relative;">
        <div style="border-top: 1px solid #E2E8F0; padding-top: 16px; margin-bottom: 12px;">
          <div style="font-size: 15px; font-weight: 500; color: #64748B; margin-bottom: 8px;">Email / Lifecycle</div>
          <div style="font-size: 13px; color: #94A3B8; font-style: italic; margin-bottom: 10px;">What changed since last meeting?</div>
        </div>
        <div style="min-height: 40px; padding: 0; border: none; outline: none; font-size: 15px; line-height: 1.6; color: #1E293B;"></div>
      </div>`
    },
    {
      name: "SEO / Organic",
      template: `<div data-section-id="${Date.now()}" style="margin: 32px 0 24px 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; position: relative;">
        <div style="border-top: 1px solid #E2E8F0; padding-top: 16px; margin-bottom: 12px;">
          <div style="font-size: 15px; font-weight: 500; color: #64748B; margin-bottom: 8px;">SEO / Organic</div>
          <div style="font-size: 13px; color: #94A3B8; font-style: italic; margin-bottom: 10px;">What changed since last meeting?</div>
        </div>
        <div style="min-height: 40px; padding: 0; border: none; outline: none; font-size: 15px; line-height: 1.6; color: #1E293B;"></div>
      </div>`
    },
    {
      name: "Social",
      template: `<div data-section-id="${Date.now()}" style="margin: 32px 0 24px 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; position: relative;">
        <div style="border-top: 1px solid #E2E8F0; padding-top: 16px; margin-bottom: 12px;">
          <div style="font-size: 15px; font-weight: 500; color: #64748B; margin-bottom: 8px;">Social</div>
          <div style="font-size: 13px; color: #94A3B8; font-style: italic; margin-bottom: 10px;">What changed since last meeting?</div>
        </div>
        <div style="min-height: 40px; padding: 0; border: none; outline: none; font-size: 15px; line-height: 1.6; color: #1E293B;"></div>
      </div>`
    },
    {
      name: "Experiments / Tests",
      template: `<div data-section-id="${Date.now()}" style="margin: 32px 0 24px 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; position: relative;">
        <div style="border-top: 1px solid #E2E8F0; padding-top: 16px; margin-bottom: 12px;">
          <div style="font-size: 15px; font-weight: 500; color: #64748B; margin-bottom: 8px;">Experiments / Tests</div>
          <div style="font-size: 13px; color: #94A3B8; font-style: italic; margin-bottom: 10px;">What changed since last meeting?</div>
        </div>
        <div style="min-height: 40px; padding: 0; border: none; outline: none; font-size: 15px; line-height: 1.6; color: #1E293B;"></div>
      </div>`
    },
    {
      name: "Decisions",
      template: `<div data-section-id="${Date.now()}" style="margin: 32px 0 24px 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; position: relative;">
        <div style="border-top: 1px solid #E2E8F0; padding-top: 16px; margin-bottom: 12px;">
          <div style="font-size: 15px; font-weight: 500; color: #64748B; margin-bottom: 8px;">Decisions</div>
          <div style="font-size: 13px; color: #94A3B8; font-style: italic; margin-bottom: 10px;">What changed since last meeting?</div>
        </div>
        <div style="min-height: 40px; padding: 0; border: none; outline: none; font-size: 15px; line-height: 1.6; color: #1E293B;"></div>
      </div>`
    }
  ];

  return (
    <Card className={`richtext-container relative flex flex-col border-slate-200 ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''} ${className}`}>
      {/* Advanced Toolbar */}
      <div className="richtext-toolbar bg-white border-b border-slate-200">
        <div className="p-2 md:p-3 space-y-1.5 md:space-y-2">
          {/* Row 1: Formatting Tools - Full Width */}
          <div className="flex flex-wrap items-center gap-2 w-full">
            {/* Text Formatting Group */}
            <div className="flex items-center bg-slate-50 rounded-md p-1 border border-slate-200 gap-0.5">
              <Button
                variant="ghost" 
                size="sm"
                onMouseDown={(e) => {
                  console.log('🔴 BOLD BUTTON CLICKED!');
                  e.preventDefault();
                  executeCommand('bold');
                }}
                className="h-8 w-8 p-0 hover:bg-slate-200 transition-colors rounded"
                title="Bold (Ctrl+B)"
              >
                <Bold className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost" 
                size="sm"
                onMouseDown={(e) => {
                  console.log('🔴 ITALIC BUTTON CLICKED!');
                  e.preventDefault();
                  executeCommand('italic');
                }}
                className="h-8 w-8 p-0 hover:bg-slate-200 transition-colors rounded"
                title="Italic (Ctrl+I)"
              >
                <Italic className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost" 
                size="sm"
                onMouseDown={(e) => {
                  console.log('🔴 UNDERLINE BUTTON CLICKED!');
                  e.preventDefault();
                  executeCommand('underline');
                }}
                className="h-8 w-8 p-0 hover:bg-slate-200 transition-colors rounded"
                title="Underline (Ctrl+U)"
              >
                <Underline className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* Lists Group */}
            <div className="flex items-center bg-slate-50 rounded-md p-1 border border-slate-200 gap-0.5">
              <Button
                variant="ghost" 
                size="sm"
                onMouseDown={(e) => {
                  console.log('🔴 BULLET LIST BUTTON CLICKED!');
                  e.preventDefault();
                  executeCommand('insertUnorderedList');
                }}
                className="h-8 w-8 p-0 hover:bg-slate-200 transition-colors rounded"
                title="Bullet List"
              >
                <List className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost" 
                size="sm"
                onMouseDown={(e) => {
                  console.log('🔴 NUMBERED LIST BUTTON CLICKED!');
                  e.preventDefault();
                  executeCommand('insertOrderedList');
                }}
                className="h-8 w-8 p-0 hover:bg-slate-200 transition-colors rounded"
                title="Numbered List"
              >
                <ListOrdered className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* Alignment Group */}
            <div className="flex items-center bg-slate-50 rounded-md p-1 border border-slate-200 gap-0.5">
              <Button
                variant="ghost" 
                size="sm"
                onMouseDown={(e) => {
                  console.log('🔴 ALIGN LEFT BUTTON CLICKED!');
                  e.preventDefault();
                  executeCommand('justifyLeft');
                }}
                className="h-8 w-8 p-0 hover:bg-slate-200 transition-colors rounded"
                title="Align Left"
              >
                <AlignLeft className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost" 
                size="sm"
                onMouseDown={(e) => {
                  console.log('🔴 ALIGN CENTER BUTTON CLICKED!');
                  e.preventDefault();
                  executeCommand('justifyCenter');
                }}
                className="h-8 w-8 p-0 hover:bg-slate-200 transition-colors rounded"
                title="Align Center"
              >
                <AlignCenter className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost" 
                size="sm"
                onMouseDown={(e) => {
                  console.log('🔴 ALIGN RIGHT BUTTON CLICKED!');
                  e.preventDefault();
                  executeCommand('justifyRight');
                }}
                className="h-8 w-8 p-0 hover:bg-slate-200 transition-colors rounded"
                title="Align Right"
              >
                <AlignRight className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* Spacer to push font controls to the right */}
            <div className="flex-1 hidden lg:block"></div>

            {/* Font Controls - Aligned Right on Large Screens, HIDDEN ON MOBILE */}
            <div className="hidden md:flex items-center gap-2">
              <select
                value={fontSize}
                onChange={(e) => {
                  const newSize = e.target.value;
                  setFontSize(newSize);
                  
                  if (editorRef.current) {
                    editorRef.current.focus();
                    
                    const selection = window.getSelection();
                    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
                      console.log('No text selected for font size change');
                      // Reset dropdown to default if no selection
                      setTimeout(() => setFontSize('16px'), 100);
                      return;
                    }
                    
                    // Only apply to selected text
                    const range = selection.getRangeAt(0);
                    const span = document.createElement('span');
                    span.style.fontSize = newSize;
                    
                    try {
                      range.surroundContents(span);
                      handleInput();
                    } catch (e) {
                      // If surroundContents fails (crossing element boundaries), 
                      // extract contents and wrap them
                      const fragment = range.extractContents();
                      span.appendChild(fragment);
                      range.insertNode(span);
                      handleInput();
                    }
                    
                    // Reset dropdown to default after applying
                    setTimeout(() => setFontSize('16px'), 100);
                  }
                }}
                className="h-8 px-2 bg-slate-50 border border-slate-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-slate-300 min-w-[65px]"
              >
                <option value="10px">10px</option>
                <option value="12px">12px</option>
                <option value="14px">14px</option>
                <option value="16px">16px</option>
                <option value="18px">18px</option>
                <option value="20px">20px</option>
                <option value="24px">24px</option>
                <option value="28px">28px</option>
                <option value="32px">32px</option>
                <option value="36px">36px</option>
                <option value="48px">48px</option>
                <option value="60px">60px</option>
                <option value="72px">72px</option>
                <option value="100px">100px</option>
              </select>

              <select
                value={fontFamily}
                onChange={(e) => {
                  const newFont = e.target.value;
                  setFontFamily(newFont);
                  if (editorRef.current) {
                    editorRef.current.focus();
                    document.execCommand('fontName', false, newFont);
                  }
                }}
                className="h-8 px-2 bg-slate-50 border border-slate-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-slate-300 min-w-[100px]"
              >
                <option value="Inter">Inter</option>
                <option value="Arial">Arial</option>
                <option value="Helvetica">Helvetica</option>
                <option value="Georgia">Georgia</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Courier New">Courier New</option>
                <option value="Verdana">Verdana</option>
                <option value="Trebuchet MS">Trebuchet MS</option>
                <option value="Comic Sans MS">Comic Sans MS</option>
                <option value="Impact">Impact</option>
                <option value="Palatino">Palatino</option>
                <option value="Garamond">Garamond</option>
                <option value="Bookman">Bookman</option>
                <option value="Avant Garde">Avant Garde</option>
                <option value="Brush Script MT">Brush Script MT</option>
              </select>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
              className="h-8 px-2.5 hover:bg-slate-100 transition-colors text-xs hidden md:flex"
              title="Toggle Preview"
            >
              <Eye className="w-3.5 h-3.5 mr-1.5" />
              Preview
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
              className="h-8 w-8 p-0 hover:bg-slate-100 transition-colors md:hidden"
              title="Toggle Preview"
            >
              <Eye className="w-3.5 h-3.5" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="h-8 w-8 p-0 hover:bg-slate-100 transition-colors"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </Button>
          </div>

          {/* Row 2: Templates and AI Tools - Full Width */}
          <div className="flex flex-wrap items-center gap-2 md:gap-3 w-full relative">
            {/* Template Button - Shows dropdown */}
            <div className="relative template-dropdown-container">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowTemplates(!showTemplates)}
                className="h-8 px-3 bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 transition-colors text-xs"
              >
                <FileText className="w-3 h-3 md:mr-1.5" />
                <span className="hidden md:inline">Templates</span>
                <ChevronDown className="w-3 h-3 ml-1" />
              </Button>

              {/* Dropdown for templates */}
              {showTemplates && (
                <div className="absolute left-0 top-full mt-1 bg-white border border-slate-200 shadow-lg rounded-md z-50 min-w-[200px] overflow-hidden">
                  <div className="p-1 max-h-64 overflow-y-auto">
                    {commonTemplates.map((template, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          insertTemplate(template.template);
                          setShowTemplates(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 transition-colors rounded-sm text-slate-700 hover:text-slate-900"
                      >
                        {template.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* AI Suggestion Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={generateAISuggestion}
              disabled={aiStep === 'analyzing'}
              className={`h-8 px-3 bg-[#3B82F6] hover:bg-[#2563EB] text-white border-[#3B82F6] transition-all duration-200 text-xs shadow-sm ${
                aiStep === 'analyzing' ? 'opacity-75 cursor-not-allowed' : ''
              }`}
            >
              {aiStep === 'analyzing' ? (
                <>
                  <div className="animate-spin w-3.5 h-3.5 border border-white border-t-transparent rounded-full md:mr-1.5"></div>
                  <span className="hidden md:inline">Analyzing...</span>
                </>
              ) : (
                <>
                  <Lightbulb className="w-3.5 h-3.5 md:mr-1.5" />
                  <span className="hidden md:inline">{showAiPanel && aiStep !== 'idle' ? 'Get More Ideas' : 'AI Suggest'}</span>
                </>
              )}
            </Button>

            {/* Additional Toolbar Buttons (Google Drive, AI Blueprint, Generate Insights) */}
            {additionalToolbarButtons && additionalToolbarButtons}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 min-h-0">
        {/* Editor Content */}
        <div className="flex-1 flex flex-col relative bg-white">
          {/* Meeting Title & Date Header */}
          {!showPreview && (
            <div className="px-4 md:px-8 pt-3 md:pt-4 pb-2 md:pb-3 border-b border-slate-100" onMouseDown={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <input
                    type="text"
                    value={meetingTitle || ''}
                    onChange={(e) => {
                      console.log('Title changing to:', e.target.value);
                      console.log('onTitleChange exists?', !!onTitleChange);
                      console.log('onTitleChange type:', typeof onTitleChange);
                      if (onTitleChange) {
                        onTitleChange(e.target.value);
                      }
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onFocus={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    placeholder="Meeting title"
                    className="flex-1 text-base md:text-lg font-normal text-slate-900 bg-transparent border-0 outline-none focus:outline-none placeholder:text-slate-300 px-0"
                  />
                  <span className="text-slate-300 select-none text-sm">•</span>
                  <input
                    type="date"
                    value={meetingDate || ''}
                    onChange={(e) => {
                      console.log('Date changing to:', e.target.value);
                      console.log('onDateChange exists?', !!onDateChange);
                      if (onDateChange) {
                        onDateChange(e.target.value);
                      }
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onFocus={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    className="text-sm text-slate-500 bg-transparent border-0 outline-none cursor-pointer hover:text-slate-600 transition-colors flex-shrink-0"
                    style={{ colorScheme: 'light' }}
                  />
                </div>
                
                {/* Participants List */}
                {/* Removed - participants now shown in main header via ActiveCollaborators */}
              </div>
            </div>
          )}

          {showPreview ? (
            <div className="h-full overflow-y-auto bg-white">
              {/* Print Preview Mode - Clean Professional Layout */}
              <div className="max-w-4xl mx-auto my-8 p-12 bg-white shadow-2xl border border-gray-200">
                <div className="mb-8 pb-6 border-b border-gray-300">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">Meeting Notes</h1>
                  <div className="text-sm text-gray-600">
                    {new Date().toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                </div>
                <div 
                  className="prose prose-lg max-w-none"
                  style={{ 
                    fontSize: '16px',
                    lineHeight: '1.75',
                    color: '#1f2937'
                  }}
                  dangerouslySetInnerHTML={{ __html: editorRef.current?.innerHTML || '<p class="text-gray-400 italic">No content to preview</p>' }} 
                />
              </div>
            </div>
          ) : (
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInput}
              onBlur={handleInput}
              className="richtext-content flex-1 px-4 md:px-8 py-4 md:py-6 focus:outline-none overflow-y-auto bg-transparent relative"
              style={{ 
                fontSize, 
                fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
              }}
              data-placeholder={placeholder}
            />
          )}
          
          {/* Floating Placeholder */}
          {!editorRef.current?.innerHTML && !showPreview && (
            <div className="absolute top-[72px] md:top-[88px] left-4 md:left-8 text-slate-400 pointer-events-none select-none text-sm md:text-base italic">
              {placeholder}
            </div>
          )}
        </div>

        {/* Enhanced AI Suggestions Panel - Hidden on Mobile */}
        {showAiPanel && (
          <div className="hidden md:block w-96 border-l border-slate-200/60 bg-gradient-to-br from-slate-50/80 via-blue-50/40 to-purple-50/20 backdrop-blur-sm">
            <div className="p-4 border-b border-slate-200/60 bg-white/50">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-medium text-sm flex items-center">
                    <Lightbulb className="w-4 h-4 mr-2 text-blue-500" />
                    AI Writing Assistant
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    {/* Progress Steps */}
                    <div className={`w-2 h-2 rounded-full transition-all ${aiStep === 'analyzing' ? 'bg-blue-500 animate-pulse' : aiStep !== 'idle' ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                    <div className={`w-8 h-0.5 transition-all ${aiStep === 'suggestions' || aiStep === 'complete' ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                    <div className={`w-2 h-2 rounded-full transition-all ${aiStep === 'suggestions' ? 'bg-blue-500 animate-pulse' : aiStep === 'complete' ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                    <div className={`w-8 h-0.5 transition-all ${aiStep === 'complete' ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                    <div className={`w-2 h-2 rounded-full transition-all ${aiStep === 'complete' ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                    <span className="text-xs text-slate-500 ml-2">
                      {aiStep === 'analyzing' && 'Analyzing...'}
                      {aiStep === 'suggestions' && 'Choose suggestion'}
                      {aiStep === 'complete' && 'Applied!'}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetAI}
                  className="h-6 w-6 p-0 hover:bg-slate-100 rounded-full"
                >
                  ×
                </Button>
              </div>
            </div>
            
            <div className="p-4">
              {aiStep === 'analyzing' && (
                <div className="bg-white/80 rounded-lg p-4 text-sm shadow-sm border border-slate-200/50 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="animate-spin w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                    <div>
                      <p className="text-slate-700 font-medium">Analyzing your content...</p>
                      <p className="text-slate-500 text-xs mt-1">Looking for ways to improve your writing</p>
                    </div>
                  </div>
                </div>
              )}

              {aiStep === 'suggestions' && (
                <div className="space-y-3">
                  <p className="text-sm font-medium text-slate-700">✨ Here are some suggestions to improve your notes:</p>
                  
                  {suggestions.map((suggestion, index) => (
                    <div
                      key={suggestion.id}
                      className={`bg-white/80 rounded-lg p-4 text-sm shadow-sm border border-slate-200/50 backdrop-blur-sm cursor-pointer transition-all hover:shadow-md hover:border-blue-300 ${
                        selectedSuggestion === suggestion.id ? 'ring-2 ring-blue-500 bg-blue-50/50' : ''
                      }`}
                      onClick={() => applySuggestion(suggestion)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                              {suggestion.type}
                            </span>
                          </div>
                          <p className="text-slate-700 leading-relaxed">{suggestion.text}</p>
                        </div>
                        <div className="text-slate-400 text-lg ml-2">→</div>
                      </div>
                    </div>
                  ))}
                  
                  <div className="mt-4 pt-3 border-t border-slate-200/60">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={generateAISuggestion}
                      className="h-8 px-3 text-xs bg-white/60 hover:bg-white border-slate-200 w-full"
                    >
                      🔄 Get more suggestions
                    </Button>
                  </div>
                </div>
              )}

              {aiStep === 'complete' && (
                <div className="bg-green-50/80 rounded-lg p-4 text-sm shadow-sm border border-green-200/50 backdrop-blur-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">✓</div>
                    <div className="flex-1">
                      <p className="text-green-800 font-medium mb-1">Suggestion applied!</p>
                      <p className="text-green-700 text-xs mb-3">{aiSuggestion}</p>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={generateAISuggestion}
                          className="h-7 px-2 text-xs bg-white hover:bg-green-50 border-green-300"
                        >
                          More suggestions
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={resetAI}
                          className="h-7 px-2 text-xs hover:bg-green-100"
                        >
                          Close
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}