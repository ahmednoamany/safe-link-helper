import { useState, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client-safe';
import { useToast } from '@/hooks/use-toast';

interface RecordingState {
  isRecording: boolean;
  recordingType: 'video' | 'audio' | null;
  duration: number;
  hasPermission: boolean;
}

export const useIncidentRecording = () => {
  const [state, setState] = useState<RecordingState>({
    isRecording: false,
    recordingType: null,
    duration: 0,
    hasPermission: false,
  });
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { toast } = useToast();

  const requestPermission = useCallback(async (type: 'video' | 'audio') => {
    try {
      const constraints = type === 'video' 
        ? { video: true, audio: true }
        : { audio: true };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      stream.getTracks().forEach(track => track.stop());
      setState(prev => ({ ...prev, hasPermission: true }));
      return true;
    } catch (error) {
      console.error('Permission denied:', error);
      toast({
        title: 'تم رفض الإذن',
        description: 'يرجى السماح بالوصول للكاميرا/الميكروفون',
        variant: 'destructive',
      });
      return false;
    }
  }, [toast]);

  const startRecording = useCallback(async (type: 'video' | 'audio', incidentId?: string) => {
    try {
      const constraints = type === 'video' 
        ? { video: { facingMode: 'environment' }, audio: true }
        : { audio: true };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      const mimeType = type === 'video' ? 'video/webm' : 'audio/webm';
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.start(1000);
      
      setState(prev => ({
        ...prev,
        isRecording: true,
        recordingType: type,
        duration: 0,
      }));

      timerRef.current = setInterval(() => {
        setState(prev => ({ ...prev, duration: prev.duration + 1 }));
      }, 1000);

      toast({
        title: type === 'video' ? '🎥 بدأ التسجيل' : '🎤 بدأ التسجيل الصوتي',
        description: 'يتم تسجيل الأدلة تلقائياً',
      });
    } catch (error) {
      console.error('Failed to start recording:', error);
      toast({
        title: 'خطأ',
        description: 'فشل في بدء التسجيل',
        variant: 'destructive',
      });
    }
  }, [toast]);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    return new Promise((resolve) => {
      if (!mediaRecorderRef.current || !streamRef.current) {
        resolve(null);
        return;
      }

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(chunksRef.current, { 
          type: state.recordingType === 'video' ? 'video/webm' : 'audio/webm' 
        });
        
        streamRef.current?.getTracks().forEach(track => track.stop());
        
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (!session?.user) {
            resolve(null);
            return;
          }

          const fileName = `${session.user.id}/${Date.now()}.webm`;
          
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('incident-recordings')
            .upload(fileName, blob);

          if (uploadError) {
            console.error('Upload error:', uploadError);
            toast({
              title: 'خطأ في الرفع',
              description: 'فشل في حفظ التسجيل',
              variant: 'destructive',
            });
            resolve(null);
            return;
          }

          // Save metadata to database
          const { error: dbError } = await supabase
            .from('incident_recordings')
            .insert({
              user_id: session.user.id,
              type: state.recordingType,
              storage_path: uploadData.path,
              duration_seconds: state.duration,
            });

          if (dbError) {
            console.error('DB error:', dbError);
          }

          toast({
            title: '✅ تم حفظ التسجيل',
            description: `مدة التسجيل: ${state.duration} ثانية`,
          });

          resolve(uploadData.path);
        } catch (error) {
          console.error('Error saving recording:', error);
          resolve(null);
        }

        setState({
          isRecording: false,
          recordingType: null,
          duration: 0,
          hasPermission: true,
        });
      };

      mediaRecorderRef.current.stop();
    });
  }, [state.recordingType, state.duration, toast]);

  const takePhoto = useCallback(async (): Promise<string | null> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });

      const video = document.createElement('video');
      video.srcObject = stream;
      await video.play();

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d')?.drawImage(video, 0, 0);

      stream.getTracks().forEach(track => track.stop());

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.8);
      });

      if (!blob) return null;

      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return null;

      const fileName = `${session.user.id}/${Date.now()}.jpg`;
      
      const { data: uploadData, error } = await supabase.storage
        .from('incident-recordings')
        .upload(fileName, blob);

      if (error) {
        console.error('Upload error:', error);
        return null;
      }

      await supabase
        .from('incident_recordings')
        .insert({
          user_id: session.user.id,
          type: 'photo',
          storage_path: uploadData.path,
        });

      toast({
        title: '📷 تم التقاط الصورة',
        description: 'تم حفظ الصورة كدليل',
      });

      return uploadData.path;
    } catch (error) {
      console.error('Photo error:', error);
      return null;
    }
  }, [toast]);

  return {
    ...state,
    requestPermission,
    startRecording,
    stopRecording,
    takePhoto,
  };
};
