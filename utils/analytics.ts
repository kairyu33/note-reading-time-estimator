/**
 * Analytics tracking utility
 * Tracks user events and sends them to the analytics API
 */

// Event types
export enum EventType {
  PAGE_VIEW = 'page_view',
  ANALYSIS_START = 'analysis_start',
  ANALYSIS_COMPLETE = 'analysis_complete',
  SAMPLE_TEXT_USED = 'sample_text_used',
  ERROR_OCCURRED = 'error_occurred'
}

// Analytics event structure
interface AnalyticsEvent {
  eventType: EventType;
  timestamp: number;
  sessionId: string;
  characterCount?: number;
  difficultyScore?: number;
  readingTimeSeconds?: number;
  sampleTextType?: 'short' | 'medium' | 'difficult';
  errorMessage?: string;
  userAgent?: string;
  platform?: string;
}

// Configuration
const ANALYTICS_API_URL = process.env.EXPO_PUBLIC_ANALYTICS_API_URL || '';
const SESSION_STORAGE_KEY = 'note_reading_session_id';

// Analytics is disabled if no API URL is configured
const ANALYTICS_ENABLED = !!ANALYTICS_API_URL;

/**
 * Get or create session ID
 */
function getSessionId(): string {
  if (typeof window === 'undefined') return 'server';

  let sessionId = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
  }
  return sessionId;
}

/**
 * Send event to analytics API
 */
async function sendEvent(event: Partial<AnalyticsEvent>): Promise<void> {
  // Skip if analytics is disabled or running on server
  if (!ANALYTICS_ENABLED || typeof window === 'undefined') return;

  const fullEvent: AnalyticsEvent = {
    sessionId: getSessionId(),
    timestamp: Date.now(),
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    ...event,
  } as AnalyticsEvent;

  try {
    await fetch(`${ANALYTICS_API_URL}/api/track`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(fullEvent),
    });
  } catch (error) {
    // Fail silently - analytics should not break the app
    if (process.env.NODE_ENV === 'development') {
      console.warn('Failed to send analytics event:', error);
    }
  }
}

/**
 * Analytics tracking functions
 */
export const analytics = {
  /**
   * Track page view
   */
  trackPageView() {
    sendEvent({ eventType: EventType.PAGE_VIEW });
  },

  /**
   * Track analysis start
   */
  trackAnalysisStart() {
    sendEvent({ eventType: EventType.ANALYSIS_START });
  },

  /**
   * Track analysis completion
   */
  trackAnalysisComplete(data: {
    characterCount: number;
    difficultyScore: number;
    readingTimeSeconds: number;
  }) {
    sendEvent({
      eventType: EventType.ANALYSIS_COMPLETE,
      ...data,
    });
  },

  /**
   * Track sample text usage
   */
  trackSampleTextUsed(type: 'short' | 'medium' | 'difficult') {
    sendEvent({
      eventType: EventType.SAMPLE_TEXT_USED,
      sampleTextType: type,
    });
  },

  /**
   * Track error
   */
  trackError(errorMessage: string) {
    sendEvent({
      eventType: EventType.ERROR_OCCURRED,
      errorMessage,
    });
  },
};
