import React, { useState, useRef } from 'react';
import { Mic, Square, FileAudio } from 'lucide-react';

interface VoiceRecorderProps {
  onAudioAttached: (name: string, file?: File) => void;
  attachedAudioName?: string | null;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onAudioAttached,
  attachedAudioName,
}) => {
  const [recording, setRecording] = useState(false);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const handleToggleRecord = () => {
    if (recording) {
      setRecording(false);
      onAudioAttached('live_voice_report.webm');
    } else {
      setRecording(true);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAudioAttached(file.name, file);
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 text-center">
        <button
          type="button"
          onClick={handleToggleRecord}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white shadow-sm transition-colors ${
            recording ? 'bg-slate-900 hover:bg-slate-800' : 'bg-red-600 hover:bg-red-700'
          }`}
        >
          {recording ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop Recording</span>
            </>
          ) : (
            <>
              <Mic className="w-3.5 h-3.5" />
              <span>Start Voice Recording</span>
            </>
          )}
        </button>
        <div className="text-[11px] text-slate-500 mt-2.5">
          {recording
            ? 'Recording live audio... Click Stop when finished'
            : 'Ready • Supports English & Hindi speech'}
        </div>
      </div>

      <input
        ref={audioInputRef}
        type="file"
        accept=".mp3,.wav,.m4a,audio/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <button
        type="button"
        onClick={() => audioInputRef.current?.click()}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
      >
        <FileAudio className="w-3.5 h-3.5 text-slate-500" />
        <span>
          {attachedAudioName
            ? `Attached: ${attachedAudioName}`
            : 'Upload Audio Recording (.mp3, .wav, .m4a)'}
        </span>
      </button>
    </div>
  );
};
