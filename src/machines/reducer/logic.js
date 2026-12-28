// Parse a Boolean expression, then rewrite it to something smaller with the
// same truth table. Nodes keep their ids across rewrites so they can be animated.

let nextId = 1;
const node = (op, kids = [], name) => ({ id: nextId++, op, kids, name });

export function parse(text) {
  const tokens = text.toLowerCase().match(/[a-z]+|[()&|!¬∧∨]|\S/g) ?? [];
  let i = 0;
  const is = (...t) => t.includes(tokens[i]);
  const or = () => {
    const kids = [and()];
    while (is("or", "|", "∨")) {
      i++;
      if (is("|")) i++;
      kids.push(and());
    }
    return kids.length > 1 ? node("or", kids) : kids[0];
  };
  const and = () => {
    const kids = [not()];
    while (is("and", "&", "∧")) {
      i++;
      if (is("&")) i++;
      kids.push(not());
    }
    return kids.length > 1 ? node("and", kids) : kids[0];
  };
  const not = () => {
    if (is("not", "!", "¬")) {
      i++;
      return node("not", [not()]);
    }
    if (is("(")) {
      i++;
      const inner = or();
      if (!is(")")) throw new Error("paren");
      i++;
      return inner;
    }
    const t = tokens[i++];
    if (t === "true" || t === "false") return node(t);
    if (!t || !/^[a-z]$/.test(t)) throw new Error("token");
    return node("var", [], t);
  };
  const tree = or();
  if (i < tokens.length) throw new Error("extra");
  if (variables(tree).length > 6 || size(tree) > 32) throw new Error("big");
  return tree;
}

export const size = (n) => 1 + n.kids.reduce((s, k) => s + size(k), 0);

export const variables = (n) =>
  [...new Set(n.op === "var" ? [n.name] : n.kids.flatMap(variables))].sort();

export function print(n, inside) {
  if (n.op === "var") return n.name;
  if (n.op === "not") return `not ${print(n.kids[0], "not")}`;
  if (!n.kids.length) return n.op;
  const s = n.kids.map((k) => print(k, n.op)).join(` ${n.op} `);
  return inside && inside !== n.op ? `(${s})` : s;
}

const key = (n) =>
  n.op === "var" ? n.name : n.kids.length ? `${n.op}(${n.kids.map(key).sort().join(",")})` : n.op;

export function evaluate(n, env) {
  if (n.op === "var") return env[n.name];
  if (n.op === "not") return !evaluate(n.kids[0], env);
  if (n.op === "and") return n.kids.every((k) => evaluate(k, env));
  if (n.op === "or") return n.kids.some((k) => evaluate(k, env));
  return n.op === "true";
}

// Compare two expressions on every possible input.
export function sameEverywhere(a, b) {
  const names = [...new Set([...variables(a), ...variables(b)])];
  const rows = 1 << names.length;
  let same = 0;
  for (let r = 0; r < rows; r++) {
    const env = Object.fromEntries(names.map((v, i) => [v, !!(r & (1 << i))]));
    if (evaluate(a, env) === evaluate(b, env)) same++;
  }
  return { same, rows };
}

const isNot = (n, of) => n.op === "not" && key(n.kids[0]) === key(of);

// Each rule looks at one node and returns its replacement, or null.
const RULES = [
  ["double", (n) => (n.op === "not" && n.kids[0].op === "not" ? n.kids[0].kids[0] : null)],
  ["constNot", (n) => (n.op === "not" && ["true", "false"].includes(n.kids[0].op) ? node(n.kids[0].op === "true" ? "false" : "true") : null)],
  ["flatten", (n) =>
    ["and", "or"].includes(n.op) && n.kids.some((k) => k.op === n.op)
      ? { ...n, kids: n.kids.flatMap((k) => (k.op === n.op ? k.kids : [k])) }
      : null],
  ["constant", (n) => {
    if (!["and", "or"].includes(n.op)) return null;
    const stop = n.op === "and" ? "false" : "true";
    const skip = n.op === "and" ? "true" : "false";
    const hit = n.kids.find((k) => k.op === stop);
    if (hit) return hit;
    if (!n.kids.some((k) => k.op === skip)) return null;
    return collapse(n, n.kids.filter((k) => k.op !== skip), skip);
  }],
  ["contradiction", (n) =>
    ["and", "or"].includes(n.op) && n.kids.some((a) => n.kids.some((b) => isNot(b, a)))
      ? node(n.op === "and" ? "false" : "true")
      : null],
  ["duplicate", (n) => {
    if (!["and", "or"].includes(n.op)) return null;
    const seen = new Set();
    const kids = n.kids.filter((k) => !seen.has(key(k)) && seen.add(key(k)));
    return kids.length < n.kids.length ? collapse(n, kids) : null;
  }],
  ["absorb", (n) => {
    if (!["and", "or"].includes(n.op)) return null;
    const other = n.op === "and" ? "or" : "and";
    const kids = n.kids.filter((k) => !(k.op === other && n.kids.some((s) => s !== k && k.kids.some((q) => key(q) === key(s)))));
    return kids.length < n.kids.length ? collapse(n, kids) : null;
  }],
  ["morgan", (n) => {
    const k = n.kids[0];
    if (n.op !== "not" || !["and", "or"].includes(k.op)) return null;
    // Only worth it when it exposes a negation that can cancel.
    if (!k.kids.some((q) => q.op === "not")) return null;
    return { ...k, op: k.op === "and" ? "or" : "and", kids: k.kids.map((q) => node("not", [q])) };
  }],
  ["factor", (n) => {
    // (a and b) or (a and c) -> a and (b or c)
    if (!["and", "or"].includes(n.op)) return null;
    const other = n.op === "and" ? "or" : "and";
    for (let i = 0; i < n.kids.length; i++) {
      for (let j = i + 1; j < n.kids.length; j++) {
        const [p, q] = [n.kids[i], n.kids[j]];
        if (p.op !== other || q.op !== other) continue;
        const shared = p.kids.find((a) => q.kids.some((b) => key(a) === key(b)));
        if (!shared) continue;
        const rest = [p, q].map((side) => collapse(side, side.kids.filter((k) => key(k) !== key(shared))));
        const joined = node(other, [shared, node(n.op, rest)]);
        const kids = n.kids.filter((_, x) => x !== j).map((k) => (k === p ? joined : k));
        return collapse(n, kids);
      }
    }
    return null;
  }],
];

function collapse(n, kids, empty) {
  if (!kids.length) return node(empty);
  return kids.length === 1 ? kids[0] : { ...n, kids };
}

// Apply the first rule that fits anywhere, deepest nodes first.
export function reduceOnce(n) {
  for (const [rule, apply] of RULES) {
    const walk = (m) => {
      for (let i = 0; i < m.kids.length; i++) {
        const next = walk(m.kids[i]);
        if (next) return { ...m, kids: m.kids.map((k, x) => (x === i ? next : k)) };
      }
      return apply(m);
    };
    const tree = walk(n);
    if (tree) return { rule, tree };
  }
  return null;
}

// Leaves sit on evenly spaced columns, parents over the middle of their kids.
export function layout(tree) {
  const nodes = [];
  const links = [];
  let column = 0;
  const place = (n, depth) => {
    const kids = n.kids.map((k) => place(k, depth + 1));
    const x = kids.length ? (kids[0].x + kids[kids.length - 1].x) / 2 : column++;
    const me = { id: n.id, x, y: depth, label: n.op === "var" ? n.name : n.op, leaf: !kids.length };
    nodes.push(me);
    kids.forEach((k) => links.push({ id: k.id, from: me, to: k }));
    return me;
  };
  place(tree, 0);
  return { nodes, links, cols: Math.max(1, column), rows: Math.max(...nodes.map((n) => n.y)) + 1 };
}
