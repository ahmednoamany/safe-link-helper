import { useState } from 'react';
import { Video, Mic, Camera, Square, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIncidentRecording } from '@/hooks/useIncidentRecording';

interface RecordingControlsProps {
  onRecordingComplete?: (path: string | null) => void;
  compact?: boolean;
}

export const RecordingControls = ({ onRecordingComplete, compact = false }: RecordingControlsProps) => {
  const {
    isRecording,
    recordingType,
    duration,
    startRecording,
    stopRecording,
    takePhoto,
  } = useIncidentRecording();

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStop = async () => {
    const path = await stopRecording();
    onRecordingComplete?.(path);
  };

  const handlePhoto = async () => {
    const path = await takePhoto();
    onRecordingComplete?.(path);
  };

  if (isRecording) {
    return (
      <div className="flex items-center gap-3 p-4 bg-destructive/10 rounded-2xl">
        <div className="flex items-center gap-2 flex-1">
          <Circle className="w-4 h-4 text-destructive fill-destructive animate-pulse" />
          <span className="font-mono text-lg font-semibold text-destructive">
            {formatDuration(duration)}
          </span>
          <span className="text-sm text-muted-foreground">
            {recordingType === 'video' ? '🎥 فيديو' : '🎤 صوت'}
          </span>
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={handleStop}
          className="gap-2"
        >
          <Square className="w-4 h-4 fill-current" />
          إيقاف
        </Button>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => startRecording('video')}
          className="h-10 w-10"
        >
          <Video className="w-5 h-5 text-destructive" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => startRecording('audio')}
          className="h-10 w-10"
        >
          <Mic className="w-5 h-5 text-primary" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={handlePhoto}
          className="h-10 w-10"
        >
          <Camera className="w-5 h-5 text-success" />
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-3">
      <Button
        variant="outline"
        onClick={() => startRecording('video')}
        className="flex-col h-20 gap-2"
      >
        <Video className="w-6 h-6 text-destructive" />
        <span className="text-xs">تسجيل فيديو</span>
      </Button>
      <Button
        variant="outline"
        onClick={() => startRecording('audio')}
        className="flex-col h-20 gap-2"
      >
        <Mic className="w-6 h-6 text-primary" />
        <span className="text-xs">تسجيل صوت</span>
      </Button>
      <Button
        variant="outline"
        onClick={handlePhoto}
        className="flex-col h-20 gap-2"
      >
        <Camera className="w-6 h-6 text-success" />
        <span className="text-xs">التقاط صورة</span>
      </Button>
    </div>
  );
};
