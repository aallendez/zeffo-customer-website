import React, { useEffect, useState, useRef } from "react";
import ReactMarkdown from "react-markdown";

const BASE_URL = "http://localhost:8000";
const ENDPOINT = "http://localhost:8000/api/external/collect";

export function MicroAnswer({ intentId }: { intentId: string }) {
  const [state, setState] = useState<{
    loading: boolean;
    error?: string;
    content?: string | null;
    articleUrl?: string;
    articleTitle?: string;
    variant?: "control" | "treatment";
    loadingArticle?: boolean;
  }>({
    loading: true,
    loadingArticle: true,
  });

  const resolutionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const variantRef = useRef<"A" | "B" | null>(null);

  // Stable per-browser session
  function getSessionId() {
    let id = localStorage.getItem("autodoc_session");
    if (!id) {
      id = "sess_" + Math.random().toString(36).slice(2);
      localStorage.setItem("autodoc_session", id);
    }
    return id;
  }

  // Deterministic simple hash for AB assignment
  function hash(str: string) {
    let h = 0;
    for (let i = 0; i < str.length; i++)
      h = Math.imul(31, h) + str.charCodeAt(i) | 0;
    return Math.abs(h);
  }

  // Get or create variant (A/B) for analytics
  function getVariant(intentId: string): "A" | "B" {
    const key = `supportAI_variant_${intentId}`;
    let v = localStorage.getItem(key) as "A" | "B" | null;
    if (!v) {
      v = Math.random() < 0.5 ? "A" : "B";
      localStorage.setItem(key, v);
    }
    return v;
  }

  // Send event to analytics endpoint
  function sendEvent(type: string, payload: Record<string, any>) {
    const body = JSON.stringify({ type, ...payload });

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    }).catch((err) => console.error("SupportAI event failed:", type, err));
  }

  // Public API: Ticket Created
  function ticketCreated() {
    if (!intentId || !variantRef.current) return;

    // Cancel the resolution timer → user is NOT resolved
    if (resolutionTimeoutRef.current) {
      clearTimeout(resolutionTimeoutRef.current);
      resolutionTimeoutRef.current = null;
    }

    // Send explicit ticket-created event
    sendEvent("ticket_created", {
      intent_id: intentId,
      variant: variantRef.current,
    });
  }

  useEffect(() => {
    if (!intentId) return;

    const sessionId = getSessionId();
    const assignment = hash(sessionId + intentId) % 100;
    const internalVariant = assignment < 50 ? "treatment" : "control";
    
    // Get analytics variant (A/B)
    const analyticsVariant = getVariant(intentId);
    variantRef.current = analyticsVariant;

    // Expose API for customer to call
    (window as any).SupportAI = (window as any).SupportAI || {};
    (window as any).SupportAI.intent = intentId;
    (window as any).SupportAI.variant = analyticsVariant;
    (window as any).SupportAI.ticketCreated = ticketCreated;

    // Send impression immediately
    sendEvent("impression", {
      intent_id: intentId,
      variant: analyticsVariant,
    });

    // Schedule "resolution" (only if not cancelled by a ticket)
    resolutionTimeoutRef.current = setTimeout(() => {
      sendEvent("resolution", {
        intent_id: intentId,
        variant: analyticsVariant,
      });
    }, 10 * 60 * 1000); // 10 minutes

    // Always fetch content regardless of variant (for A/B testing analytics)
    console.log("Fetching content for intentId:", intentId, "variant:", internalVariant);

    // Helper function to try multiple endpoints
    const tryFetchContent = async (): Promise<Response> => {
      // Fetch latest articles using the correct endpoint
      // Try both with and without /api prefix
      const endpoints = [
        `${BASE_URL}/intents/${intentId}/articles/latest`,
        `${BASE_URL}/api/intents/${intentId}/articles/latest`,
      ];
      
      // Try endpoints in order
      for (const endpoint of endpoints) {
        try {
          console.log("Trying endpoint:", endpoint);
          const response = await fetch(endpoint, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          });
          
          if (response.ok) {
            console.log("Success with endpoint:", endpoint);
            return response;
          }
          
          if (response.status === 404) {
            console.log("404 for endpoint:", endpoint, "- trying next");
            continue;
          }
          
          // For other errors, still try next endpoint
          console.log(`Error ${response.status} for endpoint:`, endpoint, "- trying next");
        } catch (error) {
          console.error("Error fetching from endpoint:", endpoint, error);
          continue;
        }
      }
      
      throw new Error("All endpoints failed");
    };

    tryFetchContent()
      .then(async (res) => {
        if (!res.ok) {
          const errorText = await res.text();
          console.error(`API error (${res.status}):`, errorText);
          throw new Error(`Failed to fetch content: ${res.status} ${res.statusText}`);
        }
        return res.json();
      })
      .then(async (data) => {
        console.log("API response data:", data);
        
        // log exposure based on variant
        const eventType = internalVariant === "control" ? "control_view" : "micro_answer_viewed";
        fetch(`${BASE_URL}/widget/events`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: eventType,
            intentId,
            sessionId,
          }),
        });

        let markdownContent: string | null = null;

        // Choose URL based on variant: A = url_full, B = url_micro
        const urlToFetch = analyticsVariant === "A" 
          ? (data.url_full || data.presigned_url_full)
          : (data.url_micro || data.presigned_url_micro);

        if (urlToFetch) {
          try {
            console.log(`Fetching markdown from ${analyticsVariant === "A" ? "url_full" : "url_micro"}:`, urlToFetch);
            const response = await fetch(urlToFetch);
            if (response.ok) {
              markdownContent = await response.text();
              console.log("Markdown content fetched, length:", markdownContent.length);
            } else {
              console.error("Failed to fetch article content from URL:", response.status, response.statusText);
            }
          } catch (error) {
            console.error("Error fetching article content:", error);
          }
        } else if (data.presigned_url) {
          // Fallback to presigned_url if variant-specific URLs are not available
          try {
            console.log("Fetching markdown from presigned URL (fallback):", data.presigned_url);
            const response = await fetch(data.presigned_url);
            if (response.ok) {
              markdownContent = await response.text();
              console.log("Markdown content fetched, length:", markdownContent.length);
            } else {
              console.error("Failed to fetch article content from presigned URL:", response.status, response.statusText);
            }
          } catch (error) {
            console.error("Error fetching article content:", error);
          }
        } else if (data.content) {
          // If content is provided directly, use it (assume it's markdown)
          console.log("Using content directly from API response, length:", data.content.length);
          markdownContent = data.content;
        } else {
          console.warn("No content found in API response. Available keys:", Object.keys(data));
        }

        // Extract article URL and title from the response
        // The response might have different field names, so we'll try common ones
        const articleUrl = data.article_url || data.url || null;
        const articleTitle = data.article_title || data.title || `Article ${intentId}`;

        setState({
          loading: false,
          loadingArticle: false,
          variant: internalVariant,
          content: markdownContent || null,
          articleUrl: articleUrl,
          articleTitle: articleTitle,
        });
      })
      .catch((error) => {
        console.error("Error in fetch chain:", error);
        setState({ 
          loading: false, 
          loadingArticle: false,
          error: error instanceof Error ? error.message : "failed to load micro answer" 
        });
      });

    // Cleanup on unmount
    return () => {
      if (resolutionTimeoutRef.current) {
        clearTimeout(resolutionTimeoutRef.current);
        resolutionTimeoutRef.current = null;
      }
    };
  }, [intentId]);

  if (state.loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 dark:border-gray-400 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }
  
  if (state.error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
        <p className="text-red-800 dark:text-red-200 text-sm">Error: {state.error}</p>
        <p className="text-red-600 dark:text-red-300 text-xs mt-2">Check console for details</p>
      </div>
    );
  }

  // Show content regardless of variant (variant is for analytics only)
  // If variant is control, we still show content but track it differently

  return (
    <div className="autodoc-widget">
      {state.loadingArticle ? (
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-600 dark:border-gray-400 mx-auto"></div>
            <p className="mt-2 text-gray-600 dark:text-gray-400 text-xs">Loading article...</p>
          </div>
        </div>
      ) : state.content ? (
        <div className="prose prose-sm max-w-none dark:prose-invert">
          <ReactMarkdown
            components={{
              h1: ({ node, ...props }) => (
                <h1
                  className="text-2xl font-bold mt-6 mb-4 text-gray-900 dark:text-gray-100"
                  {...props}
                />
              ),
              h2: ({ node, ...props }) => (
                <h2
                  className="text-xl font-semibold mt-5 mb-3 text-gray-900 dark:text-gray-100"
                  {...props}
                />
              ),
              h3: ({ node, ...props }) => (
                <h3
                  className="text-lg font-semibold mt-4 mb-2 text-gray-900 dark:text-gray-100"
                  {...props}
                />
              ),
              p: ({ node, ...props }) => (
                <p
                  className="mb-4 text-gray-700 dark:text-gray-300 leading-relaxed"
                  {...props}
                />
              ),
              ul: ({ node, ...props }) => (
                <ul
                  className="list-disc pl-6 mb-4 space-y-1 text-gray-700 dark:text-gray-300"
                  {...props}
                />
              ),
              ol: ({ node, ...props }) => (
                <ol
                  className="list-decimal pl-6 mb-4 space-y-1 text-gray-700 dark:text-gray-300"
                  {...props}
                />
              ),
              li: ({ node, ...props }) => (
                <li className="text-gray-700 dark:text-gray-300" {...props} />
              ),
              strong: ({ node, ...props }) => (
                <strong
                  className="font-semibold text-gray-900 dark:text-gray-100"
                  {...props}
                />
              ),
              code: ({ node, ...props }) => (
                <code
                  className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm font-mono text-gray-800 dark:text-gray-200"
                  {...props}
                />
              ),
              pre: ({ node, ...props }) => (
                <pre
                  className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md overflow-x-auto mb-4"
                  {...props}
                />
              ),
              a: ({ node, ...props }) => (
                <a
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline"
                  {...props}
                />
              ),
            }}
          >
            {state.content}
          </ReactMarkdown>
        </div>
      ) : (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md">
          <p className="text-gray-600 dark:text-gray-400 text-sm">No article content available</p>
        </div>
      )}

      {state.articleUrl && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <a
            href={state.articleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium text-sm inline-flex items-center gap-1"
            onClick={() => {
              fetch(`${BASE_URL}/widget/events`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  type: "article_clicked",
                  intentId,
                  sessionId: localStorage.getItem("autodoc_session"),
                }),
              });
            }}
          >
            {state.articleTitle}
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
          </a>
        </div>
      )}
    </div>
  );
}
