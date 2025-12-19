import React, { useRef, useState } from 'react';
import { MeetingData } from '../types';
import { Download, FileText, List, CheckCircle, Clock } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface ResultViewProps {
  data: MeetingData;
  onReset: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ data, onReset }) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'transcript'>('summary');
  const [isDownloading, setIsDownloading] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const handleDownloadPdf = async () => {
    if (!reportRef.current) return;
    setIsDownloading(true);

    try {
      // We use html2canvas to capture the DOM including Myanmar fonts correctly
      const canvas = await html2canvas(reportRef.current, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Meeting-Minutes-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
      console.error("PDF generation failed", error);
      alert("Failed to generate PDF");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-slate-800 font-myanmar">အစည်းအဝေးမှတ်တမ်း</h2>
        <div className="flex space-x-3">
          <button 
            onClick={onReset}
            className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            New Recording
          </button>
          <button 
            onClick={handleDownloadPdf}
            disabled={isDownloading}
            className="flex items-center px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-70"
          >
            {isDownloading ? (
              <span className="animate-pulse">Generating PDF...</span>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6">
        <button
          onClick={() => setActiveTab('summary')}
          className={`flex items-center px-6 py-3 font-medium text-sm transition-colors border-b-2 ${
            activeTab === 'summary' 
              ? 'border-emerald-500 text-emerald-600' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <List className="w-4 h-4 mr-2" />
          Summary (အနှစ်ချုပ်)
        </button>
        <button
          onClick={() => setActiveTab('transcript')}
          className={`flex items-center px-6 py-3 font-medium text-sm transition-colors border-b-2 ${
            activeTab === 'transcript' 
              ? 'border-emerald-500 text-emerald-600' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileText className="w-4 h-4 mr-2" />
          Transcript (အသံဖိုင်စာသား)
        </button>
      </div>

      {/* Report Container (Hidden/Shown based on tab, but always rendered for PDF capture logic if we wanted hidden capture, but here we just capture the visible one or wrap both. For simplicity, we capture what is displayed, but to capture FULL report for PDF we usually render a dedicated hidden view. Here we will render the FULL report in a wrapper referenced by reportRef to capture EVERYTHING for the PDF, but visually toggle visibility of sections for the user.) 
      
      Wait, if we hide elements with display:none, html2canvas won't render them. 
      Trick: We will render the content the user SEES. 
      BUT the user wants "Export Both Summary and transcript". 
      So the PDF should probably contain both regardless of the active tab.
      
      Solution: I will render a specific div for "Print/PDF" that is visible only to the PDF generator (off-screen) OR I will just render everything in the view but use conditional styling.
      
      Simpler approach for this specific request: Render the "Document View" which contains everything sequentially, and let the user scroll. Tabs might be better for mobile, but for a "Meeting Minute" tool, a vertical document view is often superior. 
      However, I'll stick to tabs for UI but render a hidden "Printable Area" for the PDF generation that contains everything.
      */}

      {/* Visible Content Area */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 min-h-[500px]">
        {activeTab === 'summary' ? (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div>
              <h3 className="text-sm uppercase tracking-wider text-slate-400 font-semibold mb-2">Title</h3>
              <p className="text-xl font-bold text-slate-800 font-myanmar">{data.title}</p>
            </div>
            
            <div className="bg-slate-50 p-6 rounded-lg border border-slate-100">
              <h3 className="text-sm uppercase tracking-wider text-slate-400 font-semibold mb-3">Executive Summary</h3>
              <p className="text-slate-700 leading-relaxed font-myanmar whitespace-pre-wrap">{data.summary}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="flex items-center text-emerald-700 font-semibold mb-4">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Key Points (အဓိကအချက်များ)
                </h3>
                <ul className="space-y-3">
                  {data.keyPoints.map((point, i) => (
                    <li key={i} className="flex items-start text-slate-700 font-myanmar">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h3 className="flex items-center text-blue-700 font-semibold mb-4">
                  <Clock className="w-5 h-5 mr-2" />
                  Action Items (လုပ်ဆောင်ရန်များ)
                </h3>
                <ul className="space-y-3">
                  {data.actionItems.map((item, i) => (
                    <li key={i} className="flex items-start text-slate-700 font-myanmar">
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {data.decisions.length > 0 && (
               <div>
               <h3 className="flex items-center text-purple-700 font-semibold mb-4">
                 Decisions (ဆုံးဖြတ်ချက်များ)
               </h3>
               <ul className="space-y-3">
                 {data.decisions.map((item, i) => (
                   <li key={i} className="flex items-start text-slate-700 font-myanmar">
                     <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                     {item}
                   </li>
                 ))}
               </ul>
             </div>
            )}
          </div>
        ) : (
          <div className="animate-in fade-in duration-300">
            <h3 className="text-sm uppercase tracking-wider text-slate-400 font-semibold mb-4">Full Transcript</h3>
            <div className="prose prose-slate max-w-none font-myanmar">
              <p className="whitespace-pre-wrap leading-loose text-slate-700">{data.transcript}</p>
            </div>
          </div>
        )}
      </div>

      {/* Hidden container for PDF generation that includes ALL content */}
      <div className="absolute top-0 left-[-9999px] w-[210mm] bg-white p-10 text-black" ref={reportRef}>
        <div className="mb-8 border-b pb-4">
          <h1 className="text-3xl font-bold font-myanmar mb-2">{data.title}</h1>
          <p className="text-gray-500">Date: {data.date}</p>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-bold uppercase text-gray-700 mb-2 border-l-4 border-emerald-500 pl-3">Summary</h2>
          <p className="font-myanmar leading-relaxed text-gray-800 text-justify">{data.summary}</p>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-bold uppercase text-gray-700 mb-4 border-l-4 border-emerald-500 pl-3">Key Points</h2>
          <ul className="space-y-2">
            {data.keyPoints.map((point, i) => (
              <li key={i} className="flex items-start font-myanmar text-gray-800">
                <span className="mr-2">•</span> {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-bold uppercase text-gray-700 mb-4 border-l-4 border-blue-500 pl-3">Action Items</h2>
          <ul className="space-y-2">
            {data.actionItems.map((item, i) => (
              <li key={i} className="flex items-start font-myanmar text-gray-800">
                <span className="mr-2">□</span> {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mb-8">
           <h2 className="text-lg font-bold uppercase text-gray-700 mb-4 border-l-4 border-purple-500 pl-3">Decisions</h2>
           <ul className="space-y-2">
            {data.decisions.map((item, i) => (
              <li key={i} className="flex items-start font-myanmar text-gray-800">
                <span className="mr-2">✓</span> {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 pt-8 border-t">
          <h2 className="text-lg font-bold uppercase text-gray-700 mb-4">Full Transcript</h2>
          <p className="font-myanmar leading-loose text-gray-800 text-justify whitespace-pre-wrap text-sm">{data.transcript}</p>
        </div>
      </div>

    </div>
  );
};

export default ResultView;
