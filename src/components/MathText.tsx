import React, { useMemo } from 'react';
import katex from 'katex';

interface MathProps {
  latex: string;
  display?: boolean;
  className?: string;
}

/**
 * Removes redundant numeric prefixes such as "1. " or "2. " from section titles
 * because the UI already renders numbered badges.
 */
export function stripLeadingNumber(title: string): string {
  return title.replace(/^\s*\d+\.\s+/, '');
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
        className={`my-2 overflow-x-auto py-1 text-center ${className}`}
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
 * - `inline code` (checked first so $ or * inside code stays literal)
 * - $inline math$
 * - [label](https://...)
 * - **bold**
 * - *italic*
 */
export function renderInlineTokens(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex =
    /(`[^`\n]+?`|\$[^$\n]+?\$|\[[^\]\n]+?\]\(https:\/\/[^\s)\n]+?\)|\*\*(?:[^*\n]|\*[^*\n]+\*)+?\*\*(?!\*)|\*[^*\s](?:(?:[^*\n]|\*\*[^*\n]+\*\*)*?[^*\s])?\*(?!\*))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      const inner = token.slice(1, -1);
      parts.push(
        <code
          key={`c-${keyIdx++}`}
          className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[0.88em] font-mono text-cyan-400 border border-indigo-500/20"
        >
          {inner}
        </code>
      );
    } else if (token.startsWith('$') && token.endsWith('$')) {
      const inner = token.slice(1, -1);
      parts.push(<MathFormula key={`m-${keyIdx++}`} latex={inner} display={false} />);
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]\n]+?)\]\((https:\/\/[^\s)\n]+?)\)$/.exec(token);
      if (linkMatch) {
        parts.push(
          <a
            key={`a-${keyIdx++}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 underline decoration-cyan-400/40 underline-offset-2 hover:text-cyan-300"
          >
            {renderInlineTokens(linkMatch[1])}
          </a>
        );
      } else {
        parts.push(token);
      }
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
    } else {
      parts.push(token);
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

type RichBlock =
  | { kind: 'code'; lang: string; content: string }
  | { kind: 'display-math'; content: string }
  | { kind: 'heading'; level: 3 | 4; content: string }
  | { kind: 'blockquote'; content: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: { num: number; text: string }[] }
  | { kind: 'table'; headers: string[]; alignments: ('left' | 'center' | 'right')[]; rows: string[][] }
  | { kind: 'paragraph'; content: string };

const TABLE_SEP_CELL = /^:?-{2,}:?$/;

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let current = '';
  let inCode = false;
  let inMath = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '`' && !inMath) {
      inCode = !inCode;
      current += ch;
    } else if (ch === '$' && !inCode) {
      inMath = !inMath;
      current += ch;
    } else if (ch === '|' && !inCode && !inMath) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function isTableSeparatorLine(line: string): boolean {
  if (!line.includes('|') && !line.includes('-')) return false;
  const cells = splitTableRow(line);
  return cells.length >= 2 && cells.every((c) => TABLE_SEP_CELL.test(c.replace(/\s+/g, '')));
}

function parseTableAlignments(line: string): ('left' | 'center' | 'right')[] {
  return splitTableRow(line).map((cell) => {
    const c = cell.replace(/\s+/g, '');
    if (c.startsWith(':') && c.endsWith(':')) return 'center';
    if (c.endsWith(':')) return 'right';
    return 'left';
  });
}

function isUnorderedItem(line: string): string | null {
  const m = /^(?:[-•]|\*(?!\*))\s+(.+)$/.exec(line);
  return m ? m[1] : null;
}

function isOrderedItem(line: string): { num: number; text: string } | null {
  const m = /^(\d+)[.)]\s+(.+)$/.exec(line);
  if (!m) return null;
  return { num: Number(m[1]), text: m[2] };
}

function parseLinesToBlocks(chunk: string): RichBlock[] {
  const blocks: RichBlock[] = [];
  const rawLines = chunk.split('\n');
  let i = 0;

  while (i < rawLines.length) {
    const line = rawLines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    // Blockquote lines (> ...)
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < rawLines.length && rawLines[i].trim().startsWith('>')) {
        quoteLines.push(rawLines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ kind: 'blockquote', content: quoteLines.join('\n') });
      continue;
    }

    // Subheadings (### or ####)
    const headingMatch = /^(#{2,4})\s+(.+)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length <= 3 ? 3 : 4;
      blocks.push({ kind: 'heading', level, content: headingMatch[2].trim() });
      i++;
      continue;
    }

    // Simple Markdown Table (header line + |---| separator line + data rows)
    if (
      line.includes('|') &&
      i + 1 < rawLines.length &&
      isTableSeparatorLine(rawLines[i + 1].trim())
    ) {
      const headers = splitTableRow(line);
      const alignments = parseTableAlignments(rawLines[i + 1].trim());
      i += 2;
      const rows: string[][] = [];
      while (i < rawLines.length) {
        const rowLine = rawLines[i].trim();
        if (!rowLine || !rowLine.includes('|')) break;
        rows.push(splitTableRow(rowLine));
        i++;
      }
      blocks.push({ kind: 'table', headers, alignments, rows });
      continue;
    }

    // Unordered list (- , • , * )
    const firstUl = isUnorderedItem(line);
    if (firstUl !== null) {
      const items: string[] = [firstUl];
      i++;
      while (i < rawLines.length) {
        const nextTrim = rawLines[i].trim();
        if (!nextTrim) break;
        const nextUl = isUnorderedItem(nextTrim);
        if (nextUl !== null) {
          items.push(nextUl);
          i++;
        } else {
          break;
        }
      }
      blocks.push({ kind: 'ul', items });
      continue;
    }

    // Ordered list (1. , 2. , 1) )
    const firstOl = isOrderedItem(line);
    if (firstOl !== null) {
      const items: { num: number; text: string }[] = [firstOl];
      i++;
      while (i < rawLines.length) {
        const nextTrim = rawLines[i].trim();
        if (!nextTrim) break;
        const nextOl = isOrderedItem(nextTrim);
        if (nextOl !== null) {
          items.push(nextOl);
          i++;
        } else {
          break;
        }
      }
      blocks.push({ kind: 'ol', items });
      continue;
    }

    // Regular paragraph: accumulate consecutive plain lines until blank line or structured block
    const paraLines: string[] = [line];
    i++;
    while (i < rawLines.length) {
      const nextTrim = rawLines[i].trim();
      if (!nextTrim) break;
      if (
        nextTrim.startsWith('>') ||
        /^#{2,4}\s+/.test(nextTrim) ||
        isUnorderedItem(nextTrim) !== null ||
        isOrderedItem(nextTrim) !== null ||
        (nextTrim.includes('|') &&
          i + 1 < rawLines.length &&
          isTableSeparatorLine(rawLines[i + 1].trim()))
      ) {
        break;
      }
      paraLines.push(nextTrim);
      i++;
    }
    blocks.push({ kind: 'paragraph', content: paraLines.join(' ') });
  }

  return blocks;
}

function parseRichText(text: string): RichBlock[] {
  const blocks: RichBlock[] = [];
  // Step 1: isolate fenced code blocks (```lang\n...\n```) first
  const codeRegex = /```([a-zA-Z0-9_-]*)[ \t]*\r?\n([\s\S]*?)```/g;
  const segments: { kind: 'text' | 'code'; lang?: string; content: string }[] = [];
  let lastIdx = 0;
  let m: RegExpExecArray | null;

  while ((m = codeRegex.exec(text)) !== null) {
    if (m.index > lastIdx) {
      segments.push({ kind: 'text', content: text.slice(lastIdx, m.index) });
    }
    segments.push({
      kind: 'code',
      lang: m[1] || '',
      content: m[2].replace(/\r?\n$/, ''),
    });
    lastIdx = codeRegex.lastIndex;
  }
  if (lastIdx < text.length) {
    segments.push({ kind: 'text', content: text.slice(lastIdx) });
  }

  // Step 2: within non-code segments, preserve blockquotes and extract $$...$$ display math
  for (const seg of segments) {
    if (seg.kind === 'code') {
      blocks.push({ kind: 'code', lang: seg.lang || '', content: seg.content });
      continue;
    }

    // First handle top-level blockquotes that may contain $$...$$ inside them
    // by scanning line-by-line only when not inside a display-math block
    const displayRegex = /\$\$([\s\S]+?)\$\$/g;
    // Check if there are blockquotes wrapping display math; if so, parse lines first only when needed
    const lines = seg.content.split('\n');
    const hasQuotedMath = lines.some((l) => /^>\s*\$\$/.test(l.trim()));

    if (hasQuotedMath) {
      // Split into blockquote chunks vs regular chunks before extracting $$...$$
      let idx = 0;
      while (idx < lines.length) {
        if (lines[idx].trim().startsWith('>')) {
          const qLines: string[] = [];
          while (idx < lines.length && lines[idx].trim().startsWith('>')) {
            qLines.push(lines[idx].trim().replace(/^>\s?/, ''));
            idx++;
          }
          blocks.push({ kind: 'blockquote', content: qLines.join('\n') });
        } else {
          const regularLines: string[] = [];
          while (idx < lines.length && !lines[idx].trim().startsWith('>')) {
            regularLines.push(lines[idx]);
            idx++;
          }
          const subText = regularLines.join('\n');
          let subLast = 0;
          let dm: RegExpExecArray | null;
          displayRegex.lastIndex = 0;
          while ((dm = displayRegex.exec(subText)) !== null) {
            if (dm.index > subLast) {
              blocks.push(...parseLinesToBlocks(subText.slice(subLast, dm.index)));
            }
            blocks.push({ kind: 'display-math', content: dm[1].trim() });
            subLast = displayRegex.lastIndex;
          }
          if (subLast < subText.length) {
            blocks.push(...parseLinesToBlocks(subText.slice(subLast)));
          }
        }
      }
      continue;
    }

    let subLast = 0;
    let dm: RegExpExecArray | null;
    while ((dm = displayRegex.exec(seg.content)) !== null) {
      if (dm.index > subLast) {
        blocks.push(...parseLinesToBlocks(seg.content.slice(subLast, dm.index)));
      }
      blocks.push({ kind: 'display-math', content: dm[1].trim() });
      subLast = displayRegex.lastIndex;
    }
    if (subLast < seg.content.length) {
      blocks.push(...parseLinesToBlocks(seg.content.slice(subLast)));
    }
  }

  return blocks;
}

/**
 * Renders rich multi-paragraph text with:
 * - fenced ```code``` blocks
 * - $$display math$$ blocks
 * - ordered (<ol>) and unordered (<ul>) lists (even directly after an introductory sentence)
 * - simple Markdown tables (| col | col |)
 * - blockquotes (> ...)
 * - inline $math$, **bold**, *italic*, `code`, and https links
 */
export const RichMathText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const blocks = useMemo(() => parseRichText(text), [text]);

  return (
    <div className={`space-y-3.5 leading-relaxed ${className}`}>
      {blocks.map((block, idx) => {
        switch (block.kind) {
          case 'code':
            return (
              <div
                key={`code-${idx}`}
                className="rounded-2xl bg-[#090d16] border border-slate-800 overflow-hidden"
              >
                {block.lang && (
                  <div className="px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-[#0e1422] border-b border-slate-800">
                    {block.lang}
                  </div>
                )}
                <pre className="p-3.5 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">
                  <code>{block.content}</code>
                </pre>
              </div>
            );

          case 'display-math':
            return (
              <div
                key={`dm-${idx}`}
                className="rounded-xl bg-elevated/80 border border-subtle px-4 py-3 overflow-x-auto"
              >
                <MathFormula latex={block.content} display />
              </div>
            );

          case 'heading':
            return block.level === 3 ? (
              <h3 key={`h3-${idx}`} className="text-base font-bold text-primary pt-1">
                {renderInlineTokens(block.content)}
              </h3>
            ) : (
              <h4 key={`h4-${idx}`} className="text-sm font-bold text-primary pt-1">
                {renderInlineTokens(block.content)}
              </h4>
            );

          case 'blockquote':
            return (
              <blockquote
                key={`bq-${idx}`}
                className="rounded-r-xl border-l-4 border-indigo-400/70 bg-elevated/60 px-4 py-3"
              >
                <RichMathText text={block.content} />
              </blockquote>
            );

          case 'ul':
            return (
              <ul key={`ul-${idx}`} className="space-y-2 pl-1">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-2.5 text-secondary">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400"
                    />
                    <span className="min-w-0 flex-1">{renderInlineTokens(item)}</span>
                  </li>
                ))}
              </ul>
            );

          case 'ol':
            return (
              <ol key={`ol-${idx}`} className="space-y-2 pl-1">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-2.5 text-secondary">
                    <span className="mt-0.5 flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-md bg-indigo-500/15 px-1 font-mono text-[11px] font-bold text-indigo-300 border border-indigo-500/25">
                      {item.num}
                    </span>
                    <span className="min-w-0 flex-1">{renderInlineTokens(item.text)}</span>
                  </li>
                ))}
              </ol>
            );

          case 'table':
            return (
              <div
                key={`tbl-${idx}`}
                className="overflow-x-auto rounded-xl border border-subtle bg-elevated/40"
              >
                <table className="w-full border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-elevated border-b border-subtle">
                      {block.headers.map((header, hIdx) => {
                        const align = block.alignments[hIdx] || 'left';
                        const alignCls =
                          align === 'center'
                            ? 'text-center'
                            : align === 'right'
                            ? 'text-right'
                            : 'text-left';
                        return (
                          <th
                            key={hIdx}
                            className={`px-3.5 py-2.5 font-semibold text-primary whitespace-nowrap ${alignCls}`}
                          >
                            {renderInlineTokens(header)}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/30">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-elevated/50 transition-colors">
                        {block.headers.map((_, cIdx) => {
                          const align = block.alignments[cIdx] || 'left';
                          const alignCls =
                            align === 'center'
                              ? 'text-center'
                              : align === 'right'
                              ? 'text-right'
                              : 'text-left';
                          return (
                            <td key={cIdx} className={`px-3.5 py-2 text-secondary ${alignCls}`}>
                              {renderInlineTokens(row[cIdx] ?? '')}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'paragraph':
            return (
              <p key={`p-${idx}`} className="text-secondary">
                {renderInlineTokens(block.content)}
              </p>
            );
        }
      })}
    </div>
  );
};
