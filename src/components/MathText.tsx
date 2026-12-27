import React, { useMemo } from 'react';
import katex from 'katex';

interface MathProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export const MathFormula: React.FC<MathProps> = ({ latex, display = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex.trim(), {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return latex;
    }
  }, [latex, display]);

  if (display) {
    return (
      <div
        className={`my-3 overflow-x-auto py-1 text-center ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`inline-block align-baseline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

/**
 * Renders inline markdown + KaTeX math:
 * - $inline math$
 * - **bold**
 * - `inline code`
 */
function renderInlineTokens(text: string): React.ReactNode[] {
  // Split by $...$, **bold**, *italic*, or `code`
  const parts: React.ReactNode[] = [];
  const regex = /(\$[^$\n]+?\$|\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|`[^`\n]+?`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('$') && token.endsWith('$')) {
      const inner = token.slice(1, -1);
      parts.push(<MathFormula key={`m-${keyIdx++}`} latex={inner} display={false} />);
    } else if (token.startsWith('**') && token.endsWith('**')) {
      const inner = token.slice(2, -2);
      parts.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-primary">
          {renderInlineTokens(inner)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      const inner = token.slice(1, -1);
      parts.push(
        <em key={`i-${keyIdx++}`} className="italic text-primary/90">
          {renderInlineTokens(inner)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      const inner = token.slice(1, -1);
      parts.push(
        <code
          key={`c-${keyIdx++}`}
          className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[0.88em] font-mono text-cyan-400 border border-indigo-500/20"
        >
          {inner}
        </code>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export const InlineMathText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  return <span className={className}>{renderInlineTokens(text)}</span>;
};

/**
 * Renders rich multi-paragraph text with:
 * - $$display math$$ blocks
 * - bullet lists (- item)
 * - inline $math$, **bold**, `code`
 */
export const RichMathText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const blocks = useMemo(() => {
    // First split around $$...$$ display math blocks
    const segments: { kind: 'text' | 'display-math'; content: string }[] = [];
    const displayRegex = /\$\$([\s\S]+?)\$\$/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = displayRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ kind: 'text', content: text.slice(lastIndex, match.index) });
      }
      segments.push({ kind: 'display-math', content: match[1].trim() });
      lastIndex = displayRegex.lastIndex;
    }
    if (lastIndex < text.length) {
      segments.push({ kind: 'text', content: text.slice(lastIndex) });
    }
    return segments;
  }, [text]);

  return (
    <div className={`space-y-3.5 leading-relaxed ${className}`}>
      {blocks.map((seg, segIdx) => {
        if (seg.kind === 'display-math') {
          return (
            <div
              key={`dm-${segIdx}`}
              className="rounded-xl bg-elevated/80 border border-subtle px-4 py-3 overflow-x-auto"
            >
              <MathFormula latex={seg.content} display />
            </div>
          );
        }

        const paragraphs = seg.content
          .split(/\n\n+/)
          .map((p) => p.trim())
          .filter(Boolean);

        return paragraphs.map((para, pIdx) => {
          const lines = para.split('\n').map((l) => l.trim());
          const isList = lines.every((l) => l.startsWith('- ') || l.startsWith('• '));

          if (isList) {
            return (
              <ul key={`ul-${segIdx}-${pIdx}`} className="space-y-2 pl-1">
                {lines.map((line, lIdx) => (
                  <li key={lIdx} className="flex items-start gap-2.5 text-secondary">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    <span>{renderInlineTokens(line.replace(/^[-•]\s+/, ''))}</span>
                  </li>
                ))}
              </ul>
            );
          }

          return (
            <p key={`p-${segIdx}-${pIdx}`} className="text-secondary">
              {renderInlineTokens(para.replace(/\n/g, ' '))}
            </p>
          );
        });
      })}
    </div>
  );
};
