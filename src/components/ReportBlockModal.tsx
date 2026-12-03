import React, { useState } from 'react';
import { X } from 'lucide-react';
import { apiFetch } from '../lib/api.ts';
import { useApp } from '../context/AppContext.tsx';

interface ReportBlockModalProps {
  profileId: string;
  profileName: string;
  mode: 'report' | 'block';
  onClose: () => void;
  onCompleted?: () => void;
}

export function ReportBlockModal({
  profileId,
  profileName,
  mode,
  onClose,
  onCompleted,
}: ReportBlockModalProps) {
  const { toast } = useApp();
  const [category, setCategory] = useState<
    'Spam' | 'Impersonation' | 'Harassment' | 'Commercial Solicitation' | 'Inappropriate Content'
  >('Harassment');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'block') {
        await apiFetch('/api/discover/block', {
          method: 'POST',
          body: JSON.stringify({ profileId, reason: details || 'Member block' }),
        });
        toast(`${profileName} has been blocked and excluded from discovery.`, 'success');
      } else {
        await apiFetch('/api/reports', {
          method: 'POST',
          body: JSON.stringify({
            targetProfileId: profileId,
            targetType: 'profile',
            category,
            details,
          }),
        });
        toast('Safety report submitted to the moderation queue.', 'success');
      }
      onCompleted?.();
      onClose();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to complete action', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-display text-xl font-semibold">
            {mode === 'block' ? `Block ${profileName}` : `Report ${profileName}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-md hover:bg-[#F7F1E8] dark:hover:bg-[#26211E]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'report' && (
            <div>
              <label className="block text-sm font-medium mb-1">Reason category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as typeof category)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-white dark:bg-[#141110]"
              >
                <option value="Spam">Spam</option>
                <option value="Impersonation">Impersonation</option>
                <option value="Harassment">Harassment</option>
                <option value="Commercial Solicitation">Commercial Solicitation</option>
                <option value="Inappropriate Content">Inappropriate Content</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">
              {mode === 'block' ? 'Optional note (private)' : 'Details for moderation review'}
            </label>
            <textarea
              required={mode === 'report'}
              minLength={mode === 'report' ? 5 : 0}
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={
                mode === 'block'
                  ? 'You will no longer see each other in discovery or chat.'
                  : 'Describe what happened clearly so our team can review...'
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-white dark:bg-[#141110]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-[#EAE0D5] dark:border-[#322B27]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#B22234] hover:bg-[#961B2B] text-white disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : mode === 'block' ? 'Confirm Block' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
