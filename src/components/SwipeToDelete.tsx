import { useState, useRef } from 'react';

interface SwipeToDeleteProps {
  children: React.ReactNode;
  onDelete: () => void;
  deleteText?: string;
  threshold?: number;
}

export default function SwipeToDelete({
  children,
  onDelete,
  deleteText = 'Delete',
  threshold = 100,
}: SwipeToDeleteProps) {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const hapticTriggered = useRef(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX);
    setIsDragging(true);
    hapticTriggered.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;

    const currentX = e.touches[0].clientX;
    const diff = currentX - startX;

    // Only allow left swipe (negative values)
    if (diff < 0) {
      const newOffset = Math.max(diff, -150);
      setOffsetX(newOffset);

      // Haptic feedback when crossing threshold
      if (!hapticTriggered.current && Math.abs(newOffset) >= threshold) {
        hapticTriggered.current = true;
        if (navigator.vibrate) {
          navigator.vibrate(10);
        }
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);

    if (Math.abs(offsetX) >= threshold) {
      // Show delete confirmation
      setIsDeleting(true);
      if (navigator.vibrate) {
        navigator.vibrate([10, 50, 10]);
      }
    } else {
      // Snap back
      setOffsetX(0);
    }
  };

  const handleConfirmDelete = () => {
    if (navigator.vibrate) {
      navigator.vibrate(20);
    }
    onDelete();
  };

  const handleCancelDelete = () => {
    setIsDeleting(false);
    setOffsetX(0);
  };

  // Handle mouse events for desktop
  const handleMouseDown = (e: React.MouseEvent) => {
    setStartX(e.clientX);
    setIsDragging(true);
    hapticTriggered.current = false;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;

    const diff = e.clientX - startX;

    if (diff < 0) {
      const newOffset = Math.max(diff, -150);
      setOffsetX(newOffset);

      if (!hapticTriggered.current && Math.abs(newOffset) >= threshold) {
        hapticTriggered.current = true;
        if (navigator.vibrate) {
          navigator.vibrate(10);
        }
      }
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);

    if (Math.abs(offsetX) >= threshold) {
      setIsDeleting(true);
      if (navigator.vibrate) {
        navigator.vibrate([10, 50, 10]);
      }
    } else {
      setOffsetX(0);
    }
  };

  const handleMouseLeave = () => {
    if (isDragging) {
      setIsDragging(false);
      setOffsetX(0);
    }
  };

  const progress = Math.min(Math.abs(offsetX) / threshold, 1);

  return (
    <div className="relative overflow-hidden rounded-[10px]">
      {/* Delete background */}
      <div
        className="absolute inset-0 flex items-center justify-end px-4 rounded-[10px]"
        style={{
          background: `rgb(${Math.round(177 - progress * 30)}, ${Math.round(80 + progress * 20)}, ${Math.round(58 + progress * 10)})`,
        }}
      >
        <div className="flex items-center gap-2 text-white">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          <span className="text-sm font-medium">{deleteText}</span>
        </div>
      </div>

      {/* Swipeable content */}
      <div
        ref={containerRef}
        className="relative z-10 touch-pan-y"
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: isDragging ? 'none' : 'transform 0.2s ease-out',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        {children}
      </div>

      {/* Delete confirmation overlay */}
      {isDeleting && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 rounded-[10px]">
          <div className="bg-white rounded-xl p-4 mx-4 shadow-xl max-w-[280px] w-full">
            <div className="text-sm font-semibold text-[#262220] mb-1">Delete entry?</div>
            <div className="text-xs text-[#655C54] mb-4">This cannot be undone.</div>
            <div className="flex gap-2">
              <button
                onClick={handleCancelDelete}
                className="flex-1 py-2.5 rounded-lg border border-[#E4DDCE] bg-transparent text-[#655C54] text-sm font-medium cursor-pointer hover:bg-[#F7F4EE] transition-colors"
                style={{ minHeight: '40px' }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-lg border-none bg-[#B1503A] text-white text-sm font-medium cursor-pointer hover:bg-[#9A4531] transition-colors"
                style={{ minHeight: '40px' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
