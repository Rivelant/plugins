/**
 * Strict, zero-dependency YAML subset parser for plugin manifests,
 * GitHub Actions workflows, and SKILL.md frontmatter.
 *
 * Supports:
 * - Nested mappings and sequences
 * - Single-quoted and double-quoted strings (with escape validation)
 * - Block scalars (|, |-, |+, >, >-, >+)
 * - Inline flow sequences [...] and flow mappings {...}
 * - Comments (# ...), booleans, numbers, null
 *
 * Deterministically rejects:
 * - Tab indentation
 * - Unclosed quotes or brackets
 * - Duplicate mapping keys within the same block
 * - Unparseable/malformed lines
 */

export class YamlParseError extends Error {
  constructor(message, line) {
    super(line ? `Line ${line}: ${message}` : message);
    this.name = 'YamlParseError';
    this.line = line ?? 1;
  }
}

function stripInlineComment(value) {
  let inSingle = false;
  let inDouble = false;
  let escaped = false;
  let depth = 0;

  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i];
    if (inDouble) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }
    if (inSingle) {
      if (ch === "'") {
        if (value[i + 1] === "'") {
          i += 1;
        } else {
          inSingle = false;
        }
      }
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '[' || ch === '{') {
      depth += 1;
      continue;
    }
    if (ch === ']' || ch === '}') {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (ch === '#' && depth === 0 && (i === 0 || /\s/.test(value[i - 1]))) {
      return value.slice(0, i).trimEnd();
    }
  }
  return value.trimEnd();
}

function splitTopLevel(text, delimiter, lineNum) {
  const parts = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;
  let escaped = false;
  let braceDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inDouble) {
      current += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }
    if (inSingle) {
      current += ch;
      if (ch === "'") {
        if (text[i + 1] === "'") {
          current += text[i + 1];
          i += 1;
        } else {
          inSingle = false;
        }
      }
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      current += ch;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      current += ch;
      continue;
    }
    if (ch === '{') {
      braceDepth += 1;
      current += ch;
      continue;
    }
    if (ch === '}') {
      braceDepth -= 1;
      if (braceDepth < 0) {
        throw new YamlParseError('Unexpected closing brace "}"', lineNum);
      }
      current += ch;
      continue;
    }
    if (ch === '[') {
      bracketDepth += 1;
      current += ch;
      continue;
    }
    if (ch === ']') {
      bracketDepth -= 1;
      if (bracketDepth < 0) {
        throw new YamlParseError('Unexpected closing bracket "]"', lineNum);
      }
      current += ch;
      continue;
    }
    if (ch === delimiter && braceDepth === 0 && bracketDepth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += ch;
  }

  if (inSingle) {
    throw new YamlParseError('Unclosed single-quoted string', lineNum);
  }
  if (inDouble) {
    throw new YamlParseError('Unclosed double-quoted string', lineNum);
  }
  if (braceDepth !== 0) {
    throw new YamlParseError('Unclosed flow mapping "{"', lineNum);
  }
  if (bracketDepth !== 0) {
    throw new YamlParseError('Unclosed flow sequence "["', lineNum);
  }

  parts.push(current);
  return parts;
}

function findMappingColon(text, lineNum) {
  let inSingle = false;
  let inDouble = false;
  let escaped = false;
  let depth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inDouble) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }
    if (inSingle) {
      if (ch === "'") {
        if (text[i + 1] === "'") {
          i += 1;
        } else {
          inSingle = false;
        }
      }
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '[' || ch === '{') {
      depth += 1;
      continue;
    }
    if (ch === ']' || ch === '}') {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (ch === ':' && depth === 0) {
      const next = text[i + 1];
      if (next === undefined || next === ' ' || next === '\t') {
        return i;
      }
    }
  }

  if (inSingle) {
    throw new YamlParseError('Unclosed single-quoted key/value', lineNum);
  }
  if (inDouble) {
    throw new YamlParseError('Unclosed double-quoted key/value', lineNum);
  }
  return -1;
}

function parseDoubleQuoted(raw, lineNum) {
  if (raw.length < 2 || !raw.endsWith('"')) {
    throw new YamlParseError('Unclosed double-quoted string', lineNum);
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new YamlParseError(`Invalid double-quoted string: ${err.message}`, lineNum);
  }
}

function parseSingleQuoted(raw, lineNum) {
  if (raw.length < 2 || !raw.endsWith("'")) {
    throw new YamlParseError('Unclosed single-quoted string', lineNum);
  }
  const inner = raw.slice(1, -1);
  // Validate that single quotes inside are doubled
  for (let i = 0; i < inner.length; i += 1) {
    if (inner[i] === "'") {
      if (inner[i + 1] !== "'") {
        throw new YamlParseError('Unescaped single quote inside single-quoted string', lineNum);
      }
      i += 1;
    }
  }
  return inner.replaceAll("''", "'");
}

function parseScalar(rawInput, lineNum) {
  const raw = stripInlineComment(rawInput).trim();
  if (raw === '' || raw === 'null' || raw === '~') {
    return null;
  }
  if (raw === 'true') {
    return true;
  }
  if (raw === 'false') {
    return false;
  }
  if (raw.startsWith('"')) {
    return parseDoubleQuoted(raw, lineNum);
  }
  if (raw.startsWith("'")) {
    return parseSingleQuoted(raw, lineNum);
  }
  if (raw.startsWith('[')) {
    if (!raw.endsWith(']')) {
      throw new YamlParseError('Unclosed flow sequence "["', lineNum);
    }
    const inner = raw.slice(1, -1).trim();
    if (inner === '') {
      return [];
    }
    const items = splitTopLevel(inner, ',', lineNum);
    return items.map((item) => {
      if (item.trim() === '') {
        throw new YamlParseError('Empty element in flow sequence', lineNum);
      }
      return parseScalar(item, lineNum);
    });
  }
  if (raw.startsWith('{')) {
    if (!raw.endsWith('}')) {
      throw new YamlParseError('Unclosed flow mapping "{"', lineNum);
    }
    const inner = raw.slice(1, -1).trim();
    if (inner === '') {
      return {};
    }
    const entries = splitTopLevel(inner, ',', lineNum);
    const obj = {};
    for (const entry of entries) {
      const colonIdx = findMappingColon(entry.trim(), lineNum);
      if (colonIdx === -1) {
        throw new YamlParseError(`Invalid flow mapping entry "${entry.trim()}"`, lineNum);
      }
      const trimmed = entry.trim();
      const key = parseKey(trimmed.slice(0, colonIdx).trim(), lineNum);
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        throw new YamlParseError(`Duplicate key "${key}"`, lineNum);
      }
      obj[key] = parseScalar(trimmed.slice(colonIdx + 1), lineNum);
    }
    return obj;
  }
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(raw)) {
    return Number(raw);
  }
  if (raw.includes('"') || raw.includes("'")) {
    // Allow internal quotes in plain YAML scalars (e.g. brand's 4-layer map),
    // but fail if the string starts with a quote (handled above).
    return raw;
  }
  return raw;
}

function parseKey(rawKey, lineNum) {
  if (!rawKey) {
    throw new YamlParseError('Empty mapping key', lineNum);
  }
  if (rawKey.startsWith('"')) {
    return String(parseDoubleQuoted(rawKey, lineNum));
  }
  if (rawKey.startsWith("'")) {
    return String(parseSingleQuoted(rawKey, lineNum));
  }
  return rawKey;
}

function preprocessLines(text) {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rawLines = normalized.split('\n');
  const lines = [];

  for (let i = 0; i < rawLines.length; i += 1) {
    const raw = rawLines[i];
    const lineNum = i + 1;

    // Check leading whitespace for tabs (illegal in YAML indentation)
    const leadingMatch = raw.match(/^([ \t]*)/);
    const leading = leadingMatch ? leadingMatch[1] : '';
    if (leading.includes('\t')) {
      throw new YamlParseError('Tab characters are not allowed for YAML indentation', lineNum);
    }

    const trimmed = raw.trim();
    if (trimmed === '' || trimmed.startsWith('#')) {
      continue;
    }
    if (trimmed === '---' || trimmed === '...') {
      continue;
    }

    lines.push({
      lineNum,
      indent: leading.length,
      raw,
      content: raw.slice(leading.length),
    });
  }

  return { rawLines, lines };
}

function consumeBlockScalar(rawLines, startLineNum, parentIndent, indicator) {
  const style = indicator[0]; // '|' or '>'
  const chomp = indicator.length > 1 ? indicator[1] : '';
  const blockLines = [];
  let blockIndent = null;
  let lastConsumedLineNum = startLineNum;

  for (let ln = startLineNum + 1; ln <= rawLines.length; ln += 1) {
    const raw = rawLines[ln - 1];
    const trimmed = raw.trim();
    if (trimmed === '') {
      blockLines.push('');
      lastConsumedLineNum = ln;
      continue;
    }
    const indent = raw.match(/^ */)[0].length;
    if (indent <= parentIndent) {
      break;
    }
    if (blockIndent === null) {
      blockIndent = indent;
    }
    blockLines.push(raw.slice(Math.min(indent, blockIndent)));
    lastConsumedLineNum = ln;
  }

  let result = style === '|' ? blockLines.join('\n') : blockLines.join(' ').replace(/\s+/g, ' ').trim();
  if (chomp === '-') {
    result = result.replace(/\n+$/, '');
  } else if (chomp === '') {
    result = result.replace(/\n+$/, '');
  }

  return { value: result, lastConsumedLineNum };
}

export function parseYaml(text) {
  if (typeof text !== 'string') {
    throw new YamlParseError('YAML input must be a string', 1);
  }

  const { rawLines, lines } = preprocessLines(text);
  if (lines.length === 0) {
    return {};
  }

  let idx = 0;

  function skipThroughLine(maxLineNum) {
    while (idx < lines.length && lines[idx].lineNum <= maxLineNum) {
      idx += 1;
    }
  }

  function parseNode(expectedIndent) {
    const current = lines[idx];
    if (!current) {
      return null;
    }
    if (current.content === '-' || current.content.startsWith('- ')) {
      return parseSequence(expectedIndent);
    }
    const colonIdx = findMappingColon(current.content, current.lineNum);
    if (colonIdx !== -1) {
      return parseMapping(expectedIndent);
    }
    idx += 1;
    return parseScalar(current.content, current.lineNum);
  }

  function parseSequence(seqIndent) {
    const arr = [];
    while (idx < lines.length) {
      const line = lines[idx];
      if (line.indent < seqIndent) {
        break;
      }
      if (line.indent > seqIndent) {
        throw new YamlParseError(
          `Unexpected indentation (${line.indent} spaces; expected ${seqIndent})`,
          line.lineNum,
        );
      }
      if (!(line.content === '-' || line.content.startsWith('- '))) {
        break;
      }

      const rest = line.content.length > 1 ? line.content.slice(2).trimStart() : '';
      const itemIndent = line.indent + 2;
      idx += 1;

      if (rest === '' || rest.startsWith('#')) {
        if (idx < lines.length && lines[idx].indent > line.indent) {
          arr.push(parseNode(lines[idx].indent));
        } else {
          arr.push(null);
        }
        continue;
      }

      if (/^[|>][+-]?$/.test(stripInlineComment(rest).trim())) {
        const indicator = stripInlineComment(rest).trim();
        const { value, lastConsumedLineNum } = consumeBlockScalar(rawLines, line.lineNum, line.indent, indicator);
        skipThroughLine(lastConsumedLineNum);
        arr.push(value);
        continue;
      }

      // Inline mapping item starting on same line as "- key: val"
      const colonIdx = findMappingColon(rest, line.lineNum);
      if (colonIdx !== -1 && !rest.startsWith('{') && !rest.startsWith('[')) {
        const obj = {};
        const key = parseKey(rest.slice(0, colonIdx).trim(), line.lineNum);
        const valPart = stripInlineComment(rest.slice(colonIdx + 1)).trim();

        if (/^[|>][+-]?$/.test(valPart)) {
          const { value, lastConsumedLineNum } = consumeBlockScalar(rawLines, line.lineNum, itemIndent, valPart);
          skipThroughLine(lastConsumedLineNum);
          obj[key] = value;
        } else if (valPart === '') {
          if (idx < lines.length && lines[idx].indent > itemIndent) {
            obj[key] = parseNode(lines[idx].indent);
          } else if (idx < lines.length && lines[idx].indent === itemIndent && (lines[idx].content === '-' || lines[idx].content.startsWith('- '))) {
            obj[key] = parseSequence(itemIndent);
          } else {
            obj[key] = null;
          }
        } else {
          obj[key] = parseScalar(valPart, line.lineNum);
        }

        // Consume sibling keys indented at itemIndent
        if (idx < lines.length && lines[idx].indent === itemIndent) {
          const restObj = parseMapping(itemIndent, obj);
          arr.push(restObj);
        } else {
          arr.push(obj);
        }
        continue;
      }

      arr.push(parseScalar(rest, line.lineNum));
    }
    return arr;
  }

  function parseMapping(mapIndent, targetObj = {}) {
    const obj = targetObj;
    while (idx < lines.length) {
      const line = lines[idx];
      if (line.indent < mapIndent) {
        break;
      }
      if (line.indent > mapIndent) {
        throw new YamlParseError(
          `Unexpected indentation (${line.indent} spaces; expected ${mapIndent})`,
          line.lineNum,
        );
      }
      if (line.content === '-' || line.content.startsWith('- ')) {
        break;
      }

      const colonIdx = findMappingColon(line.content, line.lineNum);
      if (colonIdx === -1) {
        throw new YamlParseError(`Expected mapping "key: value", got "${line.content}"`, line.lineNum);
      }

      const key = parseKey(line.content.slice(0, colonIdx).trim(), line.lineNum);
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        throw new YamlParseError(`Duplicate key "${key}"`, line.lineNum);
      }

      const valRaw = stripInlineComment(line.content.slice(colonIdx + 1)).trim();
      idx += 1;

      if (/^[|>][+-]?$/.test(valRaw)) {
        const { value, lastConsumedLineNum } = consumeBlockScalar(rawLines, line.lineNum, line.indent, valRaw);
        skipThroughLine(lastConsumedLineNum);
        obj[key] = value;
        continue;
      }

      if (valRaw === '') {
        if (idx < lines.length && lines[idx].indent > mapIndent) {
          obj[key] = parseNode(lines[idx].indent);
        } else if (
          idx < lines.length &&
          lines[idx].indent === mapIndent &&
          (lines[idx].content === '-' || lines[idx].content.startsWith('- '))
        ) {
          obj[key] = parseSequence(mapIndent);
        } else {
          obj[key] = null;
        }
        continue;
      }

      obj[key] = parseScalar(valRaw, line.lineNum);
    }
    return obj;
  }

  const root = parseNode(lines[0].indent);
  if (idx < lines.length) {
    throw new YamlParseError(`Unexpected trailing content "${lines[idx].content}"`, lines[idx].lineNum);
  }
  return root;
}
