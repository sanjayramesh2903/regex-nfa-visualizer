/**
 * Thompson's construction: Regular expression → NFA
 * Supports: single chars, ., | (alternation), * (kleene), +, ?, (), \ (escape)
 */

export interface NFAState {
  id: number;
  isAccept: boolean;
}

export interface NFAEdge {
  from: number;
  to: number;
  symbol: string; // single char or 'ε' for epsilon
}

export interface NFA {
  states: NFAState[];
  edges: NFAEdge[];
  start: number;
  accept: number;
}

let stateId = 0;

function freshState(isAccept: boolean): NFAState {
  return { id: stateId++, isAccept };
}

function resetIds() {
  stateId = 0;
}

// Single character (including . for any)
function charNFA(c: string): NFA {
  const start = freshState(false);
  const accept = freshState(true);
  return {
    states: [start, accept],
    edges: [{ from: start.id, to: accept.id, symbol: c }],
    start: start.id,
    accept: accept.id,
  };
}

// Concatenation: A then B
function concatNFA(a: NFA, b: NFA): NFA {
  const offset = stateId;
  const aStates = a.states.map((s) => ({ ...s, id: s.id + offset }));
  const bStates = b.states.map((s) => ({ ...s, id: s.id + offset }));
  const aEdges = a.edges.map((e) => ({ ...e, from: e.from + offset, to: e.to + offset }));
  const bEdges = b.edges.map((e) => ({ ...e, from: e.from + offset, to: e.to + offset }));
  stateId += a.states.length + b.states.length;

  // Merge accept of A with start of B (epsilon)
  const aAcceptId = a.accept + offset;
  const bStartId = b.start + offset;
  return {
    states: [...aStates, ...bStates],
    edges: [...aEdges, ...bEdges, { from: aAcceptId, to: bStartId, symbol: 'ε' }],
    start: a.start + offset,
    accept: b.accept + offset,
  };
}

// A | B
function unionNFA(a: NFA, b: NFA): NFA {
  const offset = stateId;
  const aStates = a.states.map((s) => ({ ...s, id: s.id + offset }));
  const bStates = b.states.map((s) => ({ ...s, id: s.id + offset }));
  const aEdges = a.edges.map((e) => ({ ...e, from: e.from + offset, to: e.to + offset }));
  const bEdges = b.edges.map((e) => ({ ...e, from: e.from + offset, to: e.to + offset }));
  const start = freshState(false);
  const accept = freshState(true);
  stateId += a.states.length + b.states.length + 2;

  const aStartId = a.start + offset;
  const aAcceptId = a.accept + offset;
  const bStartId = b.start + offset;
  const bAcceptId = b.accept + offset;

  return {
    states: [start, accept, ...aStates, ...bStates],
    edges: [
      ...aEdges,
      ...bEdges,
      { from: start.id, to: aStartId, symbol: 'ε' },
      { from: start.id, to: bStartId, symbol: 'ε' },
      { from: aAcceptId, to: accept.id, symbol: 'ε' },
      { from: bAcceptId, to: accept.id, symbol: 'ε' },
    ],
    start: start.id,
    accept: accept.id,
  };
}

// A*
function starNFA(a: NFA): NFA {
  const offset = stateId;
  const aStates = a.states.map((s) => ({ ...s, id: s.id + offset }));
  const aEdges = a.edges.map((e) => ({ ...e, from: e.from + offset, to: e.to + offset }));
  const start = freshState(false);
  const accept = freshState(true);
  stateId += a.states.length + 2;

  const aStartId = a.start + offset;
  const aAcceptId = a.accept + offset;

  return {
    states: [start, accept, ...aStates],
    edges: [
      ...aEdges,
      { from: start.id, to: aStartId, symbol: 'ε' },
      { from: start.id, to: accept.id, symbol: 'ε' },
      { from: aAcceptId, to: aStartId, symbol: 'ε' },
      { from: aAcceptId, to: accept.id, symbol: 'ε' },
    ],
    start: start.id,
    accept: accept.id,
  };
}

// A+ = AA*
function plusNFA(a: NFA): NFA {
  return concatNFA(a, starNFA(a));
}

// Empty NFA (matches empty string)
function emptyNFA(): NFA {
  const s = freshState(true);
  return { states: [s], edges: [], start: s.id, accept: s.id };
}

// A? = A|empty
function optionalNFA(a: NFA): NFA {
  return unionNFA(a, emptyNFA());
}

// Parse regex into NFA (simplified recursive descent)
// Grammar: Expr = Term ('|' Term)*
//          Term = Factor*
//          Factor = Atom ('*'|'+'|'?')?
//          Atom = char | '.' | '(' Expr ')' | '\' char

function parseRegex(input: string): NFA {
  resetIds();
  let pos = 0;

  function current() {
    return pos < input.length ? input[pos] : '';
  }

  function consume(c: string) {
    if (current() === c) {
      pos++;
      return true;
    }
    return false;
  }

  function parseExpr(): NFA {
    let nfa = parseTerm();
    while (consume('|')) {
      nfa = unionNFA(nfa, parseTerm());
    }
    return nfa;
  }

  function parseTerm(): NFA {
    let nfa = emptyNFA(); // identity for concatenation
    while (pos < input.length && current() !== '|' && current() !== ')') {
      nfa = concatNFA(nfa, parseFactor());
    }
    return nfa;
  }

  function parseFactor(): NFA {
    let nfa = parseAtom();
    if (consume('*')) nfa = starNFA(nfa);
    else if (consume('+')) nfa = plusNFA(nfa);
    else if (consume('?')) nfa = optionalNFA(nfa);
    return nfa;
  }

  function parseAtom(): NFA {
    if (consume('(')) {
      const nfa = parseExpr();
      if (!consume(')')) throw new Error('Unmatched (');
      return nfa;
    }
    if (consume('\\')) {
      if (pos >= input.length) throw new Error('Unexpected end after \\');
      const c = input[pos++];
      if (c === 'd') {
        // Digit: 0-9
        let nfa = charNFA('0');
        for (const d of '123456789') nfa = unionNFA(nfa, charNFA(d));
        return nfa;
      }
      return charNFA(c);
    }
    if (pos >= input.length) throw new Error('Unexpected end');
    const c = input[pos++];
    if (c === '.' || c === '*' || c === '+' || c === '?' || c === '|' || c === '(' || c === ')') {
      pos--; // put back, shouldn't happen in Atom for *+?|()
      return charNFA(c === '.' ? '·' : c); // · = any char in our viz
    }
    return charNFA(c);
  }

  return parseExpr();
}

export function regexToNFA(regex: string): NFA | { error: string } {
  try {
    if (!regex.trim()) return { error: 'Enter a regular expression' };
    return parseRegex(regex);
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Parse error' };
  }
}

// Simulate NFA on input string (epsilon closure + step)
function epsilonClosure(nfa: NFA, stateSet: Set<number>): Set<number> {
  let stack = Array.from(stateSet);
  const closure = new Set(stateSet);
  while (stack.length > 0) {
    const s = stack.pop()!;
    for (const e of nfa.edges) {
      if (e.from === s && e.symbol === 'ε' && !closure.has(e.to)) {
        closure.add(e.to);
        stack.push(e.to);
      }
    }
  }
  return closure;
}

function step(nfa: NFA, stateSet: Set<number>, char: string): Set<number> {
  const next = new Set<number>();
  for (const s of Array.from(stateSet)) {
    for (const e of nfa.edges) {
      if (e.from === s && e.symbol !== 'ε' && (e.symbol === char || e.symbol === '·')) {
        next.add(e.to);
      }
    }
  }
  return epsilonClosure(nfa, next);
}

export function matchNFA(nfa: NFA, input: string): boolean {
  let states = epsilonClosure(nfa, new Set([nfa.start]));
  for (let i = 0; i < input.length; i++) {
    states = step(nfa, states, input[i]);
    if (states.size === 0) return false;
  }
  return states.has(nfa.accept);
}
