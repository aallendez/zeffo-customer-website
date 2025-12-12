/**
 * Mock API service for testing MicroAnswer component
 * This intercepts fetch calls and returns mock data from markdown files
 */

// Improved markdown to HTML converter
function markdownToHtml(markdown: string): string {
  // Store code blocks temporarily to prevent processing their content
  const codeBlocks: string[] = [];
  let html = markdown;

  // Step 1: Extract and replace code blocks first (to protect their content)
  html = html.replace(/```(\w+)?\n?([\s\S]*?)```/g, (match, lang, code) => {
    const index = codeBlocks.length;
    const langAttr = lang ? ` class="language-${lang}"` : '';
    codeBlocks.push(`<pre><code${langAttr}>${escapeHtml(code.trim())}</code></pre>`);
    return `\n__CODE_BLOCK_${index}__\n`;
  });

  // Step 2: Extract and replace inline code
  const inlineCodes: string[] = [];
  html = html.replace(/`([^`\n]+)`/g, (match, code) => {
    const index = inlineCodes.length;
    inlineCodes.push(`<code>${escapeHtml(code)}</code>`);
    return `__INLINE_CODE_${index}__`;
  });

  // Step 3: Process line by line
  const lines = html.split('\n');
  const processedLines: string[] = [];
  let currentParagraph: string[] = [];
  let inList = false;
  let listType: 'ul' | 'ol' | null = null;
  let listItems: string[] = [];

  function flushParagraph() {
    if (currentParagraph.length > 0) {
      const paraContent = currentParagraph.join(' ').trim();
      if (paraContent && !paraContent.match(/^<(h[1-6]|ul|ol|pre|p|li)/)) {
        processedLines.push(`<p>${paraContent}</p>`);
      } else if (paraContent) {
        processedLines.push(paraContent);
      }
      currentParagraph = [];
    }
  }

  function flushList() {
    if (listItems.length > 0 && listType) {
      processedLines.push(`<${listType}>${listItems.join('')}</${listType}>`);
      listItems = [];
      listType = null;
      inList = false;
    }
  }

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const trimmed = line.trim();

    // Skip empty lines
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    // Check for headers (must be at start of line)
    if (trimmed.match(/^###\s+(.+)$/)) {
      flushParagraph();
      flushList();
      const content = trimmed.replace(/^###\s+/, '');
      processedLines.push(`<h3>${processInlineMarkdown(content)}</h3>`);
      continue;
    }
    if (trimmed.match(/^##\s+(.+)$/)) {
      flushParagraph();
      flushList();
      const content = trimmed.replace(/^##\s+/, '');
      processedLines.push(`<h2>${processInlineMarkdown(content)}</h2>`);
      continue;
    }
    if (trimmed.match(/^#\s+(.+)$/)) {
      flushParagraph();
      flushList();
      const content = trimmed.replace(/^#\s+/, '');
      processedLines.push(`<h1>${processInlineMarkdown(content)}</h1>`);
      continue;
    }

    // Check for code blocks (placeholders)
    if (trimmed.match(/^__CODE_BLOCK_\d+__$/)) {
      flushParagraph();
      flushList();
      processedLines.push(trimmed);
      continue;
    }

    // Check for unordered list
    if (trimmed.match(/^-\s+(.+)$/)) {
      flushParagraph();
      const content = trimmed.replace(/^-\s+/, '');
      if (!inList || listType !== 'ul') {
        flushList();
        inList = true;
        listType = 'ul';
      }
      listItems.push(`<li>${processInlineMarkdown(content)}</li>`);
      continue;
    }

    // Check for ordered list
    if (trimmed.match(/^\d+\.\s+(.+)$/)) {
      flushParagraph();
      const content = trimmed.replace(/^\d+\.\s+/, '');
      if (!inList || listType !== 'ol') {
        flushList();
        inList = true;
        listType = 'ol';
      }
      listItems.push(`<li>${processInlineMarkdown(content)}</li>`);
      continue;
    }

    // Regular line - add to paragraph
    flushList();
    currentParagraph.push(trimmed);
  }

  // Flush remaining content
  flushParagraph();
  flushList();

  html = processedLines.join('\n');

  // Step 4: Restore inline code
  inlineCodes.forEach((code, index) => {
    html = html.replace(`__INLINE_CODE_${index}__`, code);
  });

  // Step 5: Restore code blocks
  codeBlocks.forEach((block, index) => {
    html = html.replace(`__CODE_BLOCK_${index}__`, block);
  });

  // Clean up extra whitespace
  html = html.replace(/\n{3,}/g, '\n\n').trim();

  return html;
}

// Process inline markdown (bold, links, etc.)
function processInlineMarkdown(text: string): string {
  // Process bold
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Process links
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  
  // Restore inline code placeholders (they'll be restored later)
  return text;
}

// Helper function to escape HTML in code blocks
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

interface MockArticle {
  content: string;
  article_url: string;
  article_title: string;
}

// Mock data storage
const mockArticles: Record<string, MockArticle> = {};

/**
 * Load markdown content from file (for server-side)
 * In a real scenario, this would read from the file system
 */
async function loadMarkdownContent(intentId: string): Promise<string> {
  // For client-side, we'll use a fetch to get the markdown
  // In a real implementation, you'd read from the file system on the server
  try {
    const response = await fetch(`/content/article-${intentId}.md`);
    if (response.ok) {
      return await response.text();
    }
  } catch (error) {
    console.warn(`Could not load markdown file for intent ${intentId}:`, error);
  }
  
  // Fallback: return a default markdown if file not found
  return `# Article ${intentId}

This is a sample article for intent ID ${intentId}.

## Introduction

This content is loaded from a markdown file and converted to HTML for display.

## Features

- **Markdown support**: Full markdown syntax
- **HTML rendering**: Converted to HTML for display
- **Mock API**: Simulates the real API response

## Conclusion

This is a test article to verify that the MicroAnswer component can display markdown content correctly.
`;
}

/**
 * Initialize mock article data
 */
export async function initializeMockArticle(intentId: string): Promise<void> {
  if (mockArticles[intentId]) {
    return; // Already initialized
  }

  const markdown = await loadMarkdownContent(intentId);
  const htmlContent = markdownToHtml(markdown);

  mockArticles[intentId] = {
    content: htmlContent,
    article_url: `https://example.com/articles/${intentId}`,
    article_title: `Article ${intentId} - Getting Started Guide`,
  };
}

/**
 * Get mock article data
 */
export async function getMockArticle(intentId: string): Promise<MockArticle> {
  await initializeMockArticle(intentId);
  return mockArticles[intentId];
}

/**
 * Mock fetch function that intercepts API calls
 */
export function mockFetch(url: string | URL, options?: RequestInit): Promise<Response> {
  // Handle both string and URL objects
  const urlStr = typeof url === 'string' ? url : url.toString();
  let urlObj: URL;
  
  try {
    urlObj = new URL(urlStr);
  } catch {
    // If URL parsing fails, try with a base URL
    try {
      urlObj = new URL(urlStr, 'https://api.autodoc.com');
    } catch {
      // Fallback to real fetch if we can't parse the URL
      return fetch(url, options);
    }
  }
  
  // Intercept widget/content/{intentId} calls
  const contentMatch = urlObj.pathname.match(/\/widget\/content\/(\d+)/);
  if (contentMatch) {
    const intentId = contentMatch[1];
    return getMockArticle(intentId).then((data) => {
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });
  }

  // Intercept widget/events calls (just return success)
  if (urlObj.pathname === '/widget/events' && options?.method === 'POST') {
    return Promise.resolve(
      new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
  }

  // For other URLs, use real fetch
  return fetch(url, options);
}
