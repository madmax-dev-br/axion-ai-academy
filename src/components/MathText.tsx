import React, { useMemo } from 'react';
import katex from 'katex';

interface MathProps {
  latex: string;
  display?: boolean;
  className?: string;
}

/**
 * Removes redundant numeric prefixes such as "1. " or "2. " from section titles.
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
        className={`my-2 max-w-full overflow-x-auto overflow-y-hidden py-1 text-center ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`align-baseline ${className}`}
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
          className="rounded-[4px] bg-[var(--inline-code-bg)] px-1.5 py-0.5 text-[0.88em] font-mono text-[var(--tinta)] border border-[var(--linha)]"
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
            className="text-[var(--caneta)] underline underline-offset-[3px] hover:opacity-80"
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
        <strong key={`b-${keyIdx++}`} className="font-bold text-[var(--tinta)]">
          {renderInlineTokens(inner)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      const inner = token.slice(1, -1);
      parts.push(
        <em key={`i-${keyIdx++}`} className="italic">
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

    const displayRegex = /\$\$([\s\S]+?)\$\$/g;
    const lines = seg.content.split('\n');
    const hasQuotedMath = lines.some((l) => /^>\s*\$\$/.test(l.trim()));

    if (hasQuotedMath) {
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
 * - ordered (<ol>) and unordered (<ul>) lists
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
    <div className={`space-y-4 leading-[1.6] ${className}`}>
      {blocks.map((block, idx) => {
        switch (block.kind) {
          case 'code':
            return (
              <div
                key={`code-${idx}`}
                className="codigo-caixa antes-codigo mb-5 rounded-[4px] bg-[var(--codigo-bg)] border border-[var(--codigo-borda)] overflow-hidden"
              >
                {block.lang && (
                  <div className="px-4 py-1.5 text-[15px] font-mono text-[var(--codigo-suave)] bg-[var(--codigo-cabecalho)] border-b border-[var(--codigo-borda)]">
                    {block.lang}
                  </div>
                )}
                <pre className="p-4 font-mono text-[15px] text-[var(--codigo-texto)] overflow-x-auto leading-[1.55]">
                  <code>{block.content}</code>
                </pre>
              </div>
            );

          case 'display-math':
            return (
              <div
                key={`dm-${idx}`}
                className="my-4 max-w-full overflow-x-auto overflow-y-hidden border-y border-[var(--linha)] py-3 px-2"
              >
                <MathFormula latex={block.content} display />
              </div>
            );

          case 'heading':
            return block.level === 3 ? (
              <h3 key={`h3-${idx}`} className="pt-3 text-[21px] font-bold leading-[1.3] text-[var(--tinta)]">
                {renderInlineTokens(block.content)}
              </h3>
            ) : (
              <h4 key={`h4-${idx}`} className="pt-2 text-[19px] font-bold leading-[1.35] text-[var(--tinta)]">
                {renderInlineTokens(block.content)}
              </h4>
            );

          case 'blockquote':
            return (
              <blockquote
                key={`bq-${idx}`}
                className="border-l-[3px] border-[var(--linha-forte)] pl-4 py-1 text-[var(--grafite)]"
              >
                <RichMathText text={block.content} />
              </blockquote>
            );

          case 'ul':
            return (
              <ul key={`ul-${idx}`} className="list-disc pl-6 space-y-2">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="min-w-0">
                    {renderInlineTokens(item)}
                  </li>
                ))}
              </ul>
            );

          case 'ol':
            return (
              <ol key={`ol-${idx}`} className="list-none pl-0 space-y-2">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="grid grid-cols-[auto_1fr] gap-x-2.5">
                    <span className="tabular-nums font-semibold text-[var(--grafite)]">
                      {item.num}.
                    </span>
                    <span className="min-w-0">{renderInlineTokens(item.text)}</span>
                  </li>
                ))}
              </ol>
            );

          case 'table':
            return (
              <div key={`tbl-${idx}`} className="max-w-full overflow-x-auto my-2">
                <table className="w-full border-collapse text-[16px] leading-[1.5]">
                  <thead>
                    <tr>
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
                            className={`border-b-2 border-[var(--linha-forte)] py-2.5 pr-4 font-extrabold text-[var(--tinta)] whitespace-nowrap ${alignCls}`}
                          >
                            {renderInlineTokens(header)}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {block.headers.map((_, cIdx) => {
                          const align = block.alignments[cIdx] || 'left';
                          const alignCls =
                            align === 'center'
                              ? 'text-center'
                              : align === 'right'
                              ? 'text-right'
                              : 'text-left';
                          return (
                            <td
                              key={cIdx}
                              className={`border-b border-[var(--linha)] py-2.5 pr-4 align-top ${alignCls}`}
                            >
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
            return <p key={`p-${idx}`}>{renderInlineTokens(block.content)}</p>;
        }
      })}
    </div>
  );
};
