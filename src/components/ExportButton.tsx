import jsPDF from 'jspdf';
import { getPerson, getEntriesByPersonSorted } from '../db';
import { getTacticById } from '../data/tactics';

interface ExportButtonProps {
  personId: string;
  personName: string;
}

export default function ExportButton({ personId, personName: _personName }: ExportButtonProps) {
  const handleExport = async () => {
    try {
      const person = await getPerson(personId);
      const entries = await getEntriesByPersonSorted(personId);
      
      if (!person) return;

      const doc = new jsPDF();
      
      // Title
      doc.setFontSize(20);
      doc.setTextColor(63, 110, 100); // teal
      doc.text(`Red Flag Radar - ${person.name}`, 20, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(38, 34, 32); // ink
      doc.text(`Relationship: ${person.relationshipType}`, 20, 30);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 37);
      
      // Entries
      let yPosition = 50;
      
      if (entries.length === 0) {
        doc.text('No entries recorded.', 20, yPosition);
      } else {
        entries.forEach((entry) => {
          if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
          }
          
          doc.setFontSize(12);
          doc.setTextColor(38, 34, 32);
          doc.text(`${new Date(entry.date).toLocaleDateString()}`, 20, yPosition);
          yPosition += 7;
          
          doc.setFontSize(10);
          doc.text(entry.freeTextDescription, 20, yPosition);
          yPosition += 5;
          
          if (entry.flagType === 'red' && entry.tacticTag) {
            const tactic = getTacticById(entry.tacticTag);
            if (tactic) {
              doc.setTextColor(177, 80, 58); // red-flag
              doc.text(`Pattern: ${tactic.name}`, 20, yPosition);
              yPosition += 5;
              doc.setFontSize(9);
              doc.setTextColor(38, 34, 32);
              doc.text(`"${tactic.script}"`, 20, yPosition);
              yPosition += 5;
            }
          }
          
          if (entry.flagType === 'green') {
            doc.setTextColor(94, 124, 79); // green-flag
            doc.text('Green flag', 20, yPosition);
            yPosition += 5;
          }
          
          if (entry.outcome) {
            doc.setTextColor(38, 34, 32);
            doc.setFontSize(9);
            doc.text(`Outcome: ${entry.outcome}`, 20, yPosition);
            yPosition += 5;
          }
          
          if (entry.feeling) {
            doc.text(`Feeling: ${entry.feeling}`, 20, yPosition);
            yPosition += 5;
          }
          
          yPosition += 8;
        });
      }
      
      // Generate PDF blob
      const pdfBlob = doc.output('blob');
      
      // Try Web Share API only on touch devices (mobile)
      if (navigator.share && navigator.maxTouchPoints > 0) {
        const file = new File([pdfBlob], `${person.name}-red-flag-radar.pdf`, {
          type: 'application/pdf',
        });
        
        try {
          await navigator.share({
            files: [file],
            title: `${person.name} - Red Flag Radar`,
            text: 'Pattern timeline export',
          });
          return;
        } catch (shareError) {
          // Fall back to download if share fails or is cancelled
        }
      }
      
      // Download directly
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${person.name}-red-flag-radar.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export. Please try again.');
    }
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center justify-center gap-2 w-full sm:w-auto whitespace-nowrap px-4 py-2 rounded-lg border border-ink/20 text-ink tap-target font-medium text-sm"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
      Export PDF
    </button>
  );
}
