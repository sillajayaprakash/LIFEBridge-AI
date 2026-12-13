import React, { useRef } from 'react';
import { UploadCloud, Image as ImageIcon, X } from 'lucide-react';

interface EvidenceUploaderProps {
  files: { name: string; sizeLabel: string; previewUrl?: string }[];
  onAddFile: (file: File) => void;
  onRemoveFile: (index: number) => void;
}

export const EvidenceUploader: React.FC<EvidenceUploaderProps> = ({
  files,
  onAddFile,
  onRemoveFile,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAddFile(file);
    }
  };

  return (
    <div className="space-y-3">
      <div
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-colors"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={handleChange}
        />
        <UploadCloud className="w-7 h-7 text-blue-600 mx-auto mb-2" />
        <div className="text-xs font-semibold text-slate-800">
          Drag & drop image or click to browse
        </div>
        <div className="text-[11px] text-slate-400 mt-1">PNG, JPG, WEBP up to 15 MB</div>
      </div>

      {files.map((file, idx) => (
        <div
          key={`${file.name}-${idx}`}
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
        >
          <div className="flex items-center gap-2 min-w-0">
            <ImageIcon className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-medium text-slate-700 truncate">
              {file.name} (Attached)
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-slate-400">{file.sizeLabel}</span>
            <button
              type="button"
              onClick={() => onRemoveFile(idx)}
              className="text-slate-400 hover:text-red-600"
              aria-label="Remove file"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
