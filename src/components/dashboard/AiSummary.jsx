'use client';
import { useState } from 'react';
import { Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { generateFeedbackSummary } from '@/ai/flows/generate-feedback-summary';

export function AiSummary({ feedbackTexts }) {
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerateSummary = async () => {
    if (!feedbackTexts || feedbackTexts.length === 0) {
        setError("No feedback available to summarize.");
        return;
    }
    setLoading(true);
    setError('');
    setSummary('');

    try {
      const combinedText = feedbackTexts.join('\\n\\n---\\n\\n');
      const result = await generateFeedbackSummary({ feedbackText: combinedText });
      if (result && result.summary) {
        setSummary(result.summary);
      } else {
        setError('Could not generate summary.');
      }
    } catch (e) {
      console.error(e);
      setError('An error occurred while generating the summary.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="h-5 w-5 text-primary" />
          AI-Powered Feedback Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Button onClick={handleGenerateSummary} disabled={loading || !feedbackTexts || feedbackTexts.length === 0}>
          {loading ? 'Generating...' : 'Generate Summary'}
        </Button>

        {error && <p className="mt-4 text-sm font-medium text-destructive">{error}</p>}
        
        {summary && (
          <div className="mt-4 rounded-lg border bg-muted/50 p-4">
            <p className="text-sm text-foreground whitespace-pre-wrap">{summary}</p>
          </div>
        )}
         {!summary && !loading && (
            <p className="mt-4 text-sm text-muted-foreground">
                Click the button to generate an AI summary of all open-ended feedback for this course.
            </p>
        )}
      </CardContent>
    </Card>
  );
}
