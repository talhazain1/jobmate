'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Calendar, CheckCircle, AlertCircle } from 'lucide-react';

interface ParsedBlock {
  title: string;
  description?: string;
  startsAt: string;
  endsAt: string;
  tags?: string[];
}

interface SchedulePreviewProps {
  uploadId: string;
  projectId: string;
  scheduleDate: string;
  tz: string;
  blocks: ParsedBlock[];
  importHash?: string;
  onCommit: (blocks: ParsedBlock[]) => Promise<void>;
  onCancel: () => void;
}

export function SchedulePreview({
  uploadId,
  projectId,
  scheduleDate,
  tz,
  blocks: initialBlocks,
  importHash,
  onCommit,
  onCancel,
}: SchedulePreviewProps) {
  const [blocks, setBlocks] = useState<ParsedBlock[]>(initialBlocks);
  const [isCommitting, setIsCommitting] = useState(false);
  const [errors, setErrors] = useState<Record<number, string>>({});

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const validateBlock = (block: ParsedBlock, index: number): string | null => {
    if (!block.title.trim()) {
      return 'Title is required';
    }
    
    const start = new Date(block.startsAt);
    const end = new Date(block.endsAt);
    
    if (end <= start) {
      return 'End time must be after start time';
    }
    
    return null;
  };

  const updateBlock = (index: number, field: keyof ParsedBlock, value: string) => {
    const newBlocks = [...blocks];
    (newBlocks[index] as any)[field] = value;
    setBlocks(newBlocks);
    
    // Clear error for this block
    const newErrors = { ...errors };
    delete newErrors[index];
    setErrors(newErrors);
  };

  const updateTime = (index: number, field: 'startsAt' | 'endsAt', timeStr: string) => {
    const block = blocks[index];
    const currentDate = new Date(block[field]);
    const [hours, minutes] = timeStr.split(':').map(Number);
    
    const newDate = new Date(currentDate);
    newDate.setHours(hours, minutes, 0, 0);
    
    updateBlock(index, field, newDate.toISOString());
  };

  const handleCommit = async () => {
    // Validate all blocks
    const newErrors: Record<number, string> = {};
    blocks.forEach((block, index) => {
      const error = validateBlock(block, index);
      if (error) {
        newErrors[index] = error;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsCommitting(true);
    try {
      await onCommit(blocks);
    } catch (error) {
      console.error('Failed to commit schedule:', error);
    } finally {
      setIsCommitting(false);
    }
  };

  const calculateDuration = (startsAt: string, endsAt: string) => {
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    const minutes = (end.getTime() - start.getTime()) / (1000 * 60);
    
    if (minutes < 60) {
      return `${minutes}min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}min` : `${hours}h`;
    }
  };

  const getReminderTime = (startsAt: string, endsAt: string) => {
    const start = new Date(startsAt);
    const duration = (new Date(endsAt).getTime() - start.getTime()) / (1000 * 60);
    const leadTime = duration >= 30 ? 15 : 5;
    
    const reminderTime = new Date(start.getTime() - leadTime * 60 * 1000);
    return formatTime(reminderTime.toISOString());
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Schedule Preview
          </CardTitle>
          <div className="text-sm text-muted-foreground">
            <p>Schedule for {formatDate(scheduleDate)} • {blocks.length} events</p>
            {importHash && (
              <p className="font-mono text-xs">Import ID: {importHash.substring(0, 8)}...</p>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="space-y-4">
        {blocks.map((block, index) => (
          <Card key={index} className={errors[index] ? 'border-red-500' : ''}>
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                {/* Time Column */}
                <div className="md:col-span-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Clock className="h-4 w-4" />
                    <span>{formatTime(block.startsAt)} - {formatTime(block.endsAt)}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Duration: {calculateDuration(block.startsAt, block.endsAt)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Reminder: {getReminderTime(block.startsAt, block.endsAt)}
                  </div>
                  
                  {/* Time inputs for editing */}
                  <div className="space-y-1">
                    <Input
                      type="time"
                      value={new Date(block.startsAt).toTimeString().substring(0, 5)}
                      onChange={(e) => updateTime(index, 'startsAt', e.target.value)}
                      className="text-xs"
                    />
                    <Input
                      type="time"
                      value={new Date(block.endsAt).toTimeString().substring(0, 5)}
                      onChange={(e) => updateTime(index, 'endsAt', e.target.value)}
                      className="text-xs"
                    />
                  </div>
                </div>

                {/* Content Column */}
                <div className="md:col-span-7 space-y-3">
                  <Input
                    value={block.title}
                    onChange={(e) => updateBlock(index, 'title', e.target.value)}
                    placeholder="Event title"
                    className={errors[index] ? 'border-red-500' : ''}
                  />
                  
                  <Textarea
                    value={block.description || ''}
                    onChange={(e) => updateBlock(index, 'description', e.target.value)}
                    placeholder="Description (optional)"
                    rows={2}
                    className="resize-none"
                  />
                  
                  {errors[index] && (
                    <div className="flex items-center gap-2 text-sm text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      {errors[index]}
                    </div>
                  )}
                </div>

                {/* Tags Column */}
                <div className="md:col-span-2">
                  <div className="space-y-2">
                    {block.tags?.map((tag, tagIndex) => (
                      <Badge key={tagIndex} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center pt-6 border-t">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => handleCommit()}
            disabled={isCommitting}
          >
            Preview Only
          </Button>
          
          <Button
            onClick={handleCommit}
            disabled={isCommitting}
            className="flex items-center gap-2"
          >
            {isCommitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Creating...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4" />
                Create {blocks.length} Events & Reminders
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Summary */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="text-sm text-muted-foreground">
            <p>
              This will create <strong>{blocks.length} calendar events</strong> and{' '}
              <strong>{blocks.length} reminders</strong> in your project.
            </p>
            <p className="mt-1">
              Reminders will be sent 15 minutes before meetings (≥30min) or 5 minutes before short tasks.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}