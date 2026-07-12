// Target class to add for highlighting
const HIGHLIGHT_CLASS = 'ad-detector-highlight';

// Keywords to look for in text, aria-label, title, etc.
const CLOSE_KEYWORDS = ['close', '閉じる', '×', 'キャンセル', 'cancel', 'dismiss'];

// Check if a string contains any of our close keywords
function containsCloseKeyword(str) {
  if (!str) return false;
  const lowerStr = str.toLowerCase();
  return CLOSE_KEYWORDS.some(keyword => lowerStr.includes(keyword));
}

// Function to check if an element looks like a close button
function isCloseButton(element) {
  // 1. Text & Attribute Analysis
  const ariaLabel = element.getAttribute('aria-label');
  const title = element.getAttribute('title');
  const alt = element.getAttribute('alt'); // For images
  const textContent = element.textContent?.trim() || '';

  if (
    containsCloseKeyword(ariaLabel) ||
    containsCloseKeyword(title) ||
    containsCloseKeyword(alt) ||
    (textContent.length > 0 && textContent.length < 10 && containsCloseKeyword(textContent))
  ) {
    return true;
  }

  // 2. Class / ID Analysis (common naming conventions)
  const id = element.id?.toLowerCase() || '';
  const className = (typeof element.className === 'string') ? element.className.toLowerCase() : '';
  
  if (
    id.includes('close') || id.includes('dismiss') ||
    className.includes('close') || className.includes('dismiss') || className.includes('btn-close')
  ) {
    // Only highlight if it looks like a button or icon, to avoid highlighting entire wrappers
    if (element.tagName === 'BUTTON' || element.tagName === 'A' || element.tagName === 'SVG' || element.tagName === 'IMG' || element.tagName === 'I' || element.tagName === 'SPAN') {
        // Extra check to avoid false positives on huge containers
        const rect = element.getBoundingClientRect();
        if (rect.width > 0 && rect.width < 100 && rect.height > 0 && rect.height < 100) {
            return true;
        }
    }
  }

  return false;
}

// Main function to scan DOM
function scanDOM(rootNode = document) {
  // Use elements that are commonly buttons or icons
  const candidates = rootNode.querySelectorAll('button, a, svg, img, i, span, div');
  
  // Batch updates to avoid blocking main thread
  const BATCH_SIZE = 50;
  
  (async () => {
    let toHighlight = [];
    
    for (let i = 0; i < candidates.length; i += BATCH_SIZE) {
      await new Promise(r => requestAnimationFrame(() => {
        const batch = Array.from(candidates).slice(i, i + BATCH_SIZE);
        batch.forEach(el => {
           // Skip if already highlighted
           if (el.classList.contains(HIGHLIGHT_CLASS)) return;
           
           if (isCloseButton(el)) {
             toHighlight.push(el);
           }
        });
        r();
      }));
      
      if (globalThis.scheduler?.yield) await scheduler.yield();
    }
    
    // Apply highlights
    toHighlight.forEach(el => {
      // Traverse up to find the actual clickable button if we hit an icon
      let target = el;
      if (el.tagName === 'SVG' || el.tagName === 'I' || el.tagName === 'SPAN' || el.tagName === 'IMG') {
          const closestButton = el.closest('button, a');
          if (closestButton) {
              target = closestButton;
          }
      }
      target.classList.add(HIGHLIGHT_CLASS);
    });
  })();
}

// Check Shadow DOM recursively
function scanShadowDOM(node) {
  if (node.shadowRoot) {
    scanDOM(node.shadowRoot);
    // Observe inside shadow root
    observeDOM(node.shadowRoot);
  }
  
  const children = node.children || node.childNodes;
  for (let i = 0; i < children.length; i++) {
    scanShadowDOM(children[i]);
  }
}

// Setup MutationObserver with debounce
let debounceTimer;
function observeDOM(targetNode = document.body) {
  if (!targetNode) return;
  
  const observer = new MutationObserver((mutations) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      scanDOM(targetNode === document.body ? document : targetNode);
      // We also might need to check for new Shadow DOMs
      mutations.forEach(m => {
          m.addedNodes.forEach(n => {
              if (n.nodeType === Node.ELEMENT_NODE) {
                  scanShadowDOM(n);
              }
          })
      });
    }, 300); // 300ms debounce
  });

  observer.observe(targetNode, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style', 'hidden']
  });
}

// Initialize
function init() {
  console.log('AI Ad Close Button Detector (Ver 1.0) initialized.');
  scanDOM();
  scanShadowDOM(document.body);
  observeDOM();
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
