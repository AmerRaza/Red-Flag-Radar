import { useRef, useState } from 'react';
import { exportAllData, importAllData, type BackupData } from '../db';
import { useToast } from './Toast';
import { haptic } from '../utils/haptics';

export default function BackupRestore() {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const handleExport = async () => {
    try {
      haptic('light');
      const data = await exportAllData();
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `red-flag-radar-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      haptic('success');
      showToast('Backup downloaded');
    } catch (error) {
      console.error('Export failed:', error);
      showToast('Failed to export backup');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingFile(file);
    setConfirmRestore(true);
    e.target.value = '';
  };

  const handleRestore = async () => {
    if (!pendingFile) return;
    setImporting(true);
    try {
      const text = await pendingFile.text();
      const data: BackupData = JSON.parse(text);

      if (!data.version || !data.people || !data.entries) {
        showToast('Invalid backup file');
        setImporting(false);
        setConfirmRestore(false);
        return;
      }

      haptic('medium');
      await importAllData(data);
      haptic('success');
      showToast(`Restored ${data.people.length} people and ${data.entries.length} entries`);
      setConfirmRestore(false);
      setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      console.error('Restore failed:', error);
      showToast('Failed to restore — file may be corrupted');
    } finally {
      setImporting(false);
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleExport}
          className="flex-1 py-3 px-4 rounded-xl border-2 border-[#3F6E64] text-[#3F6E64] font-semibold text-sm bg-transparent hover:bg-[#DCE8E4] transition-colors"
          style={{ minHeight: '48px' }}
        >
          Download Backup
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 py-3 px-4 rounded-xl border-2 border-[#E4DDCE] text-[#655C54] font-semibold text-sm bg-transparent hover:bg-[#F7F4EE] transition-colors"
          style={{ minHeight: '48px' }}
        >
          Restore Backup
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {confirmRestore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl animate-fade-in">
            <div className="text-base font-semibold text-[#262220] mb-2" style={{ fontFamily: "'Fraunces', serif" }}>
              Restore Backup?
            </div>
            <div className="text-sm text-[#655C54] mb-1">
              This will <strong>replace all current data</strong> with:
            </div>
            {pendingFile && (
              <div className="text-xs text-[#655C54] bg-[#F7F4EE] rounded-lg p-3 mb-4 font-mono">
                {pendingFile.name}
              </div>
            )}
            <div className="text-xs text-[#B1503A] mb-4">
              This action cannot be undone. Consider downloading a backup first.
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmRestore(false)}
                className="flex-1 py-3 rounded-xl border border-[#E4DDCE] text-[#655C54] font-semibold text-sm"
                style={{ minHeight: '48px' }}
              >
                Cancel
              </button>
              <button
                onClick={handleRestore}
                disabled={importing}
                className="flex-1 py-3 rounded-xl bg-[#B1503A] text-white font-semibold text-sm disabled:opacity-50"
                style={{ minHeight: '48px' }}
              >
                {importing ? 'Restoring...' : 'Yes, Restore'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
