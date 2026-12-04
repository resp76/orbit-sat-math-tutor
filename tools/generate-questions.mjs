// Generates sat/questions-extra.js: 100 original questions per domain, answers computed from parameters.
// Run: node sat/tools/generate-questions.mjs
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

let seed = 20260927;
const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = list => list[Math.floor(rand() * list.length)];
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const frac = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const pi = k => (k === 1 ? 'π' : `${k}π`);
const signed = n => (n < 0 ? `− ${-n}` : `+ ${n}`);
// A signed term with its leading space, or nothing when it is zero ("5x + 0" reads as "5x").
const term = n => (n ? ` ${signed(n)}` : '');
// A negative number after a minus sign gets parentheses: 5 − (−3), not 5 − -3.
const paren = n => (n < 0 ? `(−${-n})` : `${n}`);
const vertexForm = (h, k) => `${h ? `(x${term(-h)})²` : 'x²'}${term(k)}`;

const SLIP = 'Close, but it doesn’t check out. Substitute it back into the original problem to find the arithmetic slip.';
const SIGN = 'Right size, wrong sign. Recheck each step where a term moves across the equals sign or gets subtracted.';

// Template: [skill, difficulty, rule, make]. make() returns
// { prompt, answer, wrong: [[value, why this wrong answer is tempting], ...], hint, explanation, figure? } or null to retry.
// Figures are computed from the question's own numbers (never from rand) and drawn by figureSvg() in app.js.
const T = {
  algebra: [
    ['Linear equations', 'foundation', 'Inverse operations: undo each operation in reverse order, doing the same thing to both sides.', () => {
      const x = int(2, 15), a = int(2, 9), b = int(1, 30), c = a * x + b;
      return { prompt: `If ${a}x + ${b} = ${c}, what is the value of x?`, answer: x,
        wrong: [[c - b, `That’s ${a}x. You subtracted ${b} but still need to divide by ${a}.`], [x + 1, SLIP], [x - 1, SLIP]],
        hint: `Subtract ${b} from both sides, then divide by ${a}.`, explanation: `${a}x = ${c} − ${b} = ${c - b}, so x = ${c - b} ÷ ${a} = ${x}.` };
    }],
    ['Linear equations with variables on both sides', 'medium', 'Addition property of equality: you can add or subtract the same term, including a variable term, on both sides.', () => {
      const x = int(-6, 12), c = int(1, 5), a = c + int(1, 6), b = int(-20, 20), d = (a - c) * x + b;
      return { prompt: `If ${a}x${term(b)} = ${c}x${term(d)}, what is the value of x?`, answer: x,
        wrong: [[-x, SIGN], [x + 2, SLIP], [x - 1, SLIP]],
        hint: `Collect x-terms on one side: subtract ${c}x from both sides.`, explanation: `${a - c}x = ${d} − (${b}) = ${d - b}, so x = ${x}.` };
    }],
    ['Systems of equations', 'medium', 'Elimination method: add or subtract whole equations so one variable cancels.', () => {
      const x = int(3, 20), y = int(1, x - 1);
      return { prompt: `If x + y = ${x + y} and x − y = ${x - y}, what is the value of x?`, answer: x,
        wrong: [[y, 'That’s the value of y. The question asks for x.'], [x + y, `${x + y} is x + y, given in the problem, not x.`], [x - y, `${x - y} is x − y, given in the problem, not x.`]],
        hint: 'Add the two equations to eliminate y.', explanation: `Adding gives 2x = ${2 * x}, so x = ${x}.` };
    }],
    ['Slope of a line', 'foundation', 'Slope formula: m = (y₂ − y₁) ÷ (x₂ − x₁), subtracting in the same order on top and bottom.', () => {
      const m = pick([-4, -3, -2, 2, 3, 4, 5]), x1 = int(-5, 5), dx = int(1, 6), y1 = int(-9, 9);
      const x2 = x1 + dx, y2 = y1 + m * dx;
      return { prompt: `What is the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2})?`, answer: m,
        wrong: [[-m, 'Right size, wrong sign. Subtract the coordinates in the same order on top and bottom.'], [m * dx, `That’s the change in y. You still need to divide by the change in x, ${dx}.`], [m + 1, SLIP]],
        hint: 'Slope = (change in y) ÷ (change in x).', explanation: `(${y2} − ${paren(y1)}) ÷ (${x2} − ${paren(x1)}) = ${y2 - y1} ÷ ${dx} = ${m}.` };
    }],
    ['Function notation', 'foundation', 'Function notation: f(k) is the output when the input is k.', () => {
      const m = int(2, 9), b = int(-12, 12), k = int(2, 12), v = m * k + b;
      return { prompt: `If f(x) = ${m}x${term(b)} and f(k) = ${v}, what is k?`, answer: k,
        wrong: [[m * v + b, `That’s f(${v}). The question gives the output f(k) = ${v} and asks for the input k.`], [v, `${v} is the output f(k), not the input k.`], [k + 1, SLIP]],
        hint: `Set ${m}k${term(b)} = ${v} and solve for k.`, explanation: `${m}k = ${v - b}, so k = ${k}.` };
    }],
    ['Linear models in context', 'medium', 'Linear model: total = starting amount + rate × number of units.', () => {
      const fee = pick([15, 20, 25, 30, 40, 50]), rate = pick([6, 8, 9, 12, 15]), n = int(3, 14), total = fee + rate * n;
      return { prompt: `A pottery studio charges a $${fee} membership fee plus $${rate} per class. A student paid $${total} in total. How many classes did the student take?`, answer: n,
        wrong: [[Math.round(total / rate), `You divided the whole $${total} by $${rate} without first taking out the $${fee} membership fee.`], [n + 1, SLIP], [n - 1, SLIP]],
        hint: 'Write total = fee + rate × classes.', explanation: `${fee} + ${rate}n = ${total}, so ${rate}n = ${total - fee} and n = ${n}.` };
    }],
    ['Linear inequalities', 'medium', 'Strict inequality: > leaves out the boundary value; ≥ includes it.', () => {
      const a = int(2, 8), x = int(3, 15), b = int(1, 20), c = a * x + b;
      return { prompt: `What is the smallest integer x that satisfies ${a}x + ${b} > ${c}?`, answer: x + 1,
        wrong: [[x, `x = ${x} makes both sides equal, but the inequality is strict (>), so ${x} itself doesn’t work.`], [x + 2, 'It satisfies the inequality, but it isn’t the smallest integer that does.'], [x - 1, `Check it: ${a}(${x - 1}) + ${b} = ${c - a}, which is less than ${c}.`]],
        hint: 'Solve like an equation, then check whether the boundary itself works.', explanation: `${a}x > ${c - b}, so x > ${x}. The smallest integer greater than ${x} is ${x + 1}.` };
    }],
    ['Writing linear equations', 'medium', 'Slope-intercept form: y = mx + b, where b is the value of y when x = 0.', () => {
      const m = pick([-3, -2, 2, 3, 4]), p = int(1, 8), b = int(-10, 10), q = m * p + b;
      return { prompt: `A line has slope ${m} and passes through (${p}, ${q}). What is its y-intercept?`, answer: b,
        wrong: [[q, `${q} is the y-coordinate of the given point, not the y-intercept.`], [q + m * p, `Sign slip: b = y − mx, so subtract ${m}(${p}) rather than adding it.`], [-b, SIGN]],
        hint: 'Substitute the point into y = mx + b.', explanation: `${q} = ${m}(${p}) + b = ${m * p} + b, so b = ${b}.` };
    }],
    ['Systems of equations', 'advanced', 'Elimination method: scale the equations so one variable’s coefficients match, then add or subtract.', () => {
      const x = int(-5, 8), y = int(-5, 8), a = int(2, 5), b = int(1, 4), d = int(1, 5), e = -int(1, 4);
      if (a * e - b * d === 0) return null;
      return { prompt: `If ${a}x + ${b}y = ${a * x + b * y} and ${d}x − ${-e}y = ${d * x + e * y}, what is the value of y?`, answer: y,
        wrong: [[x, 'That’s the value of x. The question asks for y.'], [-y, SIGN], [y + 1, SLIP]],
        hint: 'Use elimination: scale one equation so the x-coefficients match, then subtract.', explanation: `Solving the system gives x = ${x} and y = ${y}.` };
    }],
    ['Systems with no solution', 'advanced', 'Parallel lines: a linear system has no solution when the lines have the same slope but different intercepts.', () => {
      const a = int(2, 7), b = int(2, 7), n = int(2, 4), c = int(1, 15), d = n * c + int(1, 9);
      return { prompt: `For what value of k does the system ${a}x + ${b}y = ${c} and kx + ${n * b}y = ${d} have no solution?`, answer: n * a,
        wrong: [[a, `With k = ${a}, only the y-coefficient was multiplied by ${n}, so the slopes differ and the lines cross.`], [n * a + n, `Multiply the x-coefficient ${a} by the same factor, ${n}, and nothing more.`], [b * n, `${b * n} is the y-coefficient. k must be the x-coefficient ${a} scaled by ${n}.`]],
        hint: 'No solution means parallel lines: same slope, different intercepts.', explanation: `The y-coefficient was multiplied by ${n}, so k must be ${n} × ${a} = ${n * a}. The constants (${c} × ${n} ≠ ${d}) keep the lines distinct.` };
    }]
  ],
  advanced: [
    ['Solving quadratics', 'foundation', 'Zero-product property: if (x − r)(x − s) = 0, then x = r or x = s.', () => {
      const r = int(1, 12), s = int(r + 1, 15);
      return { prompt: `What is the larger solution of x² − ${r + s}x + ${r * s} = 0?`, answer: s,
        wrong: [[r, 'That’s the smaller solution.'], [r + s, `${r + s} is the sum of the two solutions, not a solution.`], [-s, `Sign slip: x − ${s} = 0 gives x = ${s}.`]],
        hint: `Find two numbers that multiply to ${r * s} and add to ${r + s}.`, explanation: `(x − ${r})(x − ${s}) = 0, so x = ${r} or x = ${s}. The larger is ${s}.` };
    }],
    ['Sum of solutions', 'medium', 'Vieta’s formulas: for x² + bx + c = 0, the solutions add to −b and multiply to c.', () => {
      const r = int(-9, 9), s = int(-9, 9); if (r === s || Math.abs(r + s) <= 1) return null;
      return { prompt: `What is the sum of the solutions of x²${term(-(r + s))}x${term(r * s)} = 0?`, answer: r + s,
        wrong: [[-(r + s), `That’s b itself (${-(r + s)}). The sum of the solutions is −b.`], [r * s, `${r * s} is the constant term, which is the product of the solutions, not their sum.`], [r - s, 'You subtracted the two solutions instead of adding them.']],
        hint: 'For x² + bx + c = 0, the solutions add to −b.', explanation: `The factors are ${[r, s].map(v => (v ? `(x${term(-v)})` : 'x')).sort((f, g) => f.length - g.length).join('')}, so the solutions are ${r} and ${s}, and their sum is ${r + s}.` };
    }],
    ['Vertex form', 'foundation', 'Vertex form: y = a(x − h)² + k has its vertex at (h, k); when a > 0, k is the minimum value.', () => {
      const h = int(-8, 8), k = int(-15, 15);
      return { prompt: `What is the minimum value of y = ${vertexForm(h, k)}?`, answer: k,
        wrong: [[h, `${h} is the x-value where the minimum happens, not the minimum value of y.`], [-k, 'Right size, wrong sign. The minimum is the constant added outside the square, sign included.'], [h + k, 'You added the vertex coordinates. The minimum value is only the y-coordinate.']],
        hint: 'A squared term is never negative, so the minimum occurs when it equals 0.', explanation: `At x = ${h} the squared term is 0, leaving y = ${k}.` };
    }],
    ['Quadratic vertex', 'medium', 'Axis of symmetry: the vertex of y = ax² + bx + c is at x = −b ÷ (2a).', () => {
      const h = int(-9, 9), c = int(-20, 20); if (h === 0) return null;
      return { prompt: `What is the x-coordinate of the vertex of y = x²${term(-2 * h)}x${term(c)}?`, answer: h,
        wrong: [[-h, `Sign slip: x = −b ÷ (2a), and here b = ${-2 * h}.`], [2 * h, 'That’s −b. You still need to divide by 2a = 2.'], [-2 * h, 'That’s b itself. Use x = −b ÷ (2a).']],
        hint: 'The vertex x-coordinate is −b ÷ (2a).', explanation: `−(${-2 * h}) ÷ 2 = ${h}.` };
    }],
    ['Exponential growth', 'medium', 'Exponential growth: amount = start × (growth factor)^(number of periods).', () => {
      const a = pick([50, 75, 100, 120, 150, 200, 250, 300]), t = int(2, 5);
      return { prompt: `A video had ${a} views at launch, and its view count doubled every hour. How many views did it have ${t} hours after launch?`, answer: a * 2 ** t,
        wrong: [[a * 2 * t, `You multiplied by 2 × ${t}. Doubling ${t} times multiplies by 2^${t} = ${2 ** t}.`], [a + 2 ** t, `You added 2^${t} instead of multiplying by it.`], [a * 2 ** (t - 1), `One doubling short: after ${t} hours the view count has doubled ${t} times.`]],
        hint: 'Doubling t times multiplies by 2^t.', explanation: `${a} × 2^${t} = ${a} × ${2 ** t} = ${a * 2 ** t}.` };
    }],
    ['Exponential decay', 'medium', 'Half-life: each half-life multiplies the amount by ½, so after n half-lives the amount is start × (½)ⁿ.', () => {
      const t = int(2, 4), a = int(3, 40) * 2 ** t, h = pick([3, 5, 8, 10, 12]);
      return { prompt: `A ${a}-milligram sample has a half-life of ${h} days. How many milligrams remain after ${h * t} days?`, answer: a / 2 ** t,
        wrong: [[a / 2, `That’s only one half-life. ${h * t} days is ${t} half-lives.`], [a / 2 ** (t - 1), `One half-life short: ${h * t} ÷ ${h} = ${t} half-lives.`], [a - a / 2 ** t, 'That’s the amount that decayed, not the amount remaining.']],
        hint: `Count the half-lives: ${h * t} ÷ ${h}.`, explanation: `${t} half-lives: ${a} × (1/2)^${t} = ${a / 2 ** t}.` };
    }],
    ['Function composition', 'advanced', 'Function composition: f(g(x)) means apply g first, then apply f to the result.', () => {
      const a = int(2, 6), b = int(-9, 9), c = int(-5, 8), k = int(-4, 4);
      const g = k * k + c, v = a * g + b;
      return { prompt: `If f(x) = ${a}x${term(b)} and g(x) = x²${term(c)}, what is f(g(${k}))?`, answer: v,
        wrong: [[(a * k + b) ** 2 + c, `That’s g(f(${k})). Work from the inside out: g first, then f.`], [g, `That’s g(${k}). You still need to apply f to it.`], [a * k * k + b, `You applied f to ${k}² but dropped the${term(c)} inside g.`]],
        hint: `Work inside out: find g(${k}) first.`, explanation: `g(${k}) = ${k * k}${c ? `${term(c)} = ${g}` : ''}; f(${g}) = ${a}(${g})${term(b)} = ${v}.` };
    }],
    ['Radical equations', 'medium', 'Squaring both sides removes a square root; always check the answer in the original equation.', () => {
      const b = int(2, 12), a = int(-20, 20), x = b * b - a;
      return { prompt: `If √${a ? `(x${term(a)})` : 'x'} = ${b}, what is the value of x?`, answer: x,
        wrong: [[b - a, `Square both sides first: x${term(a)} = ${b}² = ${b * b}, not ${b}.`], [b * b + a, 'Sign slip: moving the constant to the other side changes its sign.'], [b * b, `${b * b} is the value of x${term(a)}, not x.`]],
        hint: 'Square both sides to remove the root.', explanation: a ? `x${term(a)} = ${b * b}, so x = ${x}.` : `Squaring both sides gives x = ${b}² = ${x}.` };
    }],
    ['Equivalent expressions', 'medium', 'Distributive property (FOIL): (x + a)(x + b) = x² + (a + b)x + ab.', () => {
      const a = int(-9, 9), b = int(-9, 9); if (!a || !b || a + b === 0) return null;
      return { prompt: `(x${term(a)})(x${term(b)}) is equivalent to x² + kx${term(a * b)}. What is k?`, answer: a + b,
        wrong: [[a * b, `${a * b} is the constant term (the product). k comes from adding the two middle terms.`], [a - b, `Add the middle terms ${a}x and ${b}x rather than subtracting them.`], [-(a + b), SIGN]],
        hint: 'Expand using FOIL and combine the middle terms.', explanation: `The x-terms are ${a}x and ${b}x, giving k = ${a + b}.` };
    }],
    ['Rational equations', 'advanced', 'Clearing denominators: multiply both sides by the denominator to remove the fraction.', () => {
      const c = int(2, 6), q = int(2, 9), a = c * q, b = int(-8, 8), den = b ? `(x${term(-b)})` : 'x';
      return { prompt: `If ${a} / ${den} = ${c}, what is the value of x?`, answer: b + q,
        wrong: [[q, `${q} is the value of x${term(-b)}. Finish solving for x.`], [b - q, 'Sign slip in the last step: undo the constant by doing the opposite operation.'], [a * c + b, `You multiplied by ${c} instead of dividing: x${term(-b)} = ${a} ÷ ${c}.`]],
        hint: `Multiply both sides by ${den}.`, explanation: b ? `x${term(-b)} = ${a} ÷ ${c} = ${q}, so x = ${b + q}.` : `x = ${a} ÷ ${c} = ${q}.` };
    }]
  ],
  data: [
    ['Percentages', 'foundation', 'Percent means “per hundred”: p% of n = (p ÷ 100) × n.', () => {
      const p = pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75]), n = int(2, 40) * 20;
      return { prompt: `What is ${p}% of ${n}?`, answer: (p * n) / 100,
        wrong: [[(p * n) / 10, `Decimal slip: ${p}% is ${p / 100}, not ${p / 10}.`], [n - (p * n) / 100, `That’s what is left after taking ${p}% away, not ${p}% of ${n}.`], [p + n / 100, `Multiply ${n} by ${p / 100}; percents don’t add.`]],
        hint: `Convert ${p}% to a decimal and multiply.`, explanation: `${p / 100} × ${n} = ${(p * n) / 100}.` };
    }],
    ['Percent change', 'medium', 'Percent change = (new − old) ÷ old × 100.', () => {
      const old = int(2, 30) * 20, p = pick([-40, -25, -20, -15, -10, 10, 15, 20, 25, 30, 40, 50, 75]), neu = old + (old * p) / 100;
      return { prompt: `A value changes from ${old} to ${neu}. What is the percent change? (Negative means a decrease.)`, answer: p,
        wrong: [[-p, `Wrong direction: the value went ${neu > old ? 'up' : 'down'}.`], [Math.round(((neu - old) / neu) * 100), `You divided by the new value. Percent change divides by the original value, ${old}.`], [p / 2, `Divide the change (${neu - old}) by the original (${old}), then multiply by 100.`]],
        hint: 'Percent change = (new − old) ÷ old × 100.', explanation: `(${neu} − ${old}) ÷ ${old} × 100 = ${p}%.` };
    }],
    ['Mean', 'foundation', 'Mean = sum of the values ÷ number of values.', () => {
      const m = int(10, 90), d = [int(1, 9), int(1, 9)], vals = [m - d[0], m + d[0], m - d[1], m + d[1], m].sort((x, y) => x - y);
      return { prompt: `What is the mean of ${vals.join(', ')}?`, answer: m,
        wrong: [[m + 1, SLIP], [vals[4] - vals[0], 'That’s the range (largest − smallest), not the mean.'], [m - 2, SLIP]],
        hint: 'Add the values and divide by how many there are.', explanation: `Sum = ${5 * m}; ${5 * m} ÷ 5 = ${m}.` };
    }],
    ['Missing value from a mean', 'medium', 'Mean to total: sum of the values = mean × number of values.', () => {
      const n = int(4, 6), mean = int(60, 95), known = Array.from({ length: n - 1 }, () => int(mean - 15, mean + 15));
      const missing = mean * n - known.reduce((s, v) => s + v, 0); if (missing < 0 || missing > 100) return null;
      return { prompt: `A student's first ${n - 1} test scores are ${known.join(', ')}. What score on test ${n} gives a mean of exactly ${mean}?`, answer: missing,
        wrong: [[mean, `Scoring ${mean} on the last test only works if the earlier scores already average ${mean}. These don’t.`], [missing + n, SLIP], [missing - n, SLIP]],
        hint: `The ${n} scores must add to ${n} × ${mean}.`, explanation: `Required total = ${mean * n}. The first ${n - 1} add to ${mean * n - missing}, so the last is ${missing}.` };
    }],
    ['Ratios', 'foundation', 'Part-to-part ratio: a ratio a:b splits a total into a + b equal parts.', () => {
      const a = int(1, 7), b = int(1, 7); if (gcd(a, b) !== 1 || a === b) return null;
      const k = int(3, 15), total = (a + b) * k;
      return { prompt: `A club has ${total} members, and the ratio of juniors to seniors is ${a}:${b}. How many juniors are there?`, answer: a * k,
        wrong: [[b * k, 'That’s the number of seniors.'], [total / a, `Divide the total by all ${a + b} parts of the ratio, not by ${a}.`], [a * k + b, `Find one part (${total} ÷ ${a + b}), then multiply by ${a}.`]],
        hint: `The ratio splits the club into ${a + b} equal parts.`, explanation: `One part = ${total} ÷ ${a + b} = ${k}; juniors = ${a} × ${k} = ${a * k}.` };
    }],
    ['Unit rates', 'foundation', 'Unit rate: find the amount for one unit, then scale it.', () => {
      const r = int(35, 70), h = int(2, 5), t = int(2, 9);
      if (t === h) return null;
      return { prompt: `A car travels ${r * h} miles in ${h} hours at a constant speed. How far does it travel in ${t} hours?`, answer: r * t,
        wrong: [[r * h * t, `You multiplied the total distance by ${t}. Find the speed first: ${r * h} ÷ ${h}.`], [r, `${r} is the speed in miles per hour. Multiply it by ${t} hours.`], [r * (t + 1), 'That’s one hour too many.']],
        hint: 'Find the miles per hour first.', explanation: `${r * h} ÷ ${h} = ${r} mph; ${r} × ${t} = ${r * t} miles.` };
    }],
    ['Probability', 'medium', 'Probability = favorable outcomes ÷ total possible outcomes.', () => {
      const r = int(2, 12), b = int(2, 12), g = int(1, 10), tot = r + b + g;
      return { prompt: `A bag has ${r} red, ${b} blue, and ${g} green marbles. If one is picked at random, what is the probability it is red?`, answer: frac(r, tot),
        wrong: [[frac(r, b + g), `You divided by the non-red marbles only. The total includes the red ones: ${tot}.`], [frac(b, tot), 'That’s the probability of blue.'], [frac(1, 3), 'There are three colors, but they aren’t equally likely. Count marbles, not colors.']],
        hint: 'Probability = favorable outcomes ÷ total outcomes.', explanation: `${r} red out of ${tot} total = ${frac(r, tot)}.` };
    }],
    ['Median', 'medium', 'Median: the middle value once the data are in order.', () => {
      const vals = Array.from({ length: pick([5, 7]) }, () => int(1, 60));
      const sorted = [...vals].sort((x, y) => x - y), med = sorted[(sorted.length - 1) / 2];
      if (new Set(vals).size !== vals.length || vals[(vals.length - 1) / 2] === med) return null;
      return { prompt: `What is the median of ${vals.join(', ')}?`, answer: med,
        wrong: [[vals[(vals.length - 1) / 2], 'That’s the middle of the list as written. Put the values in order first.'], [Math.round(vals.reduce((s, v) => s + v, 0) / vals.length), 'That’s the mean (rounded), not the median.'], [sorted[sorted.length - 1] - sorted[0], 'That’s the range, not the median.']],
        hint: 'Order the values first; the median is the middle one.', explanation: `In order: ${sorted.join(', ')}. The middle value is ${med}.` };
    }],
    ['Successive percent change', 'advanced', 'Successive percent changes multiply: each change applies to the current value, so +x% then −y% is × (1 + x/100) × (1 − y/100).', () => {
      const k = int(1, 9), P = 100 * k, x = pick([10, 20, 30, 40, 50]), y = pick([10, 20, 30, 40]);
      const final = k * (100 + x) * (100 - y) / 100;
      if (x === y) return null;
      return { prompt: `A $${P} jacket's price is increased by ${x}%, then the new price is decreased by ${y}%. What is the final price in dollars?`, answer: final,
        wrong: [[P + (P * (x - y)) / 100, `You combined the percents into one ${x - y}% change. The ${y}% decrease applies to the new, higher price.`], [P * (100 + x) / 100, 'That’s the price after only the increase.'], [P * (100 - y) / 100, 'That’s the price after only the decrease.']],
        hint: 'Apply each percent change to the price at that moment.', explanation: `${P} × ${(100 + x) / 100} = ${P * (100 + x) / 100}; then × ${(100 - y) / 100} = ${final}.` };
    }],
    ['Unit conversion', 'advanced', 'Dimensional analysis: multiply by conversion factors arranged so the unwanted units cancel.', () => {
      const v = int(2, 30) * 3;
      return { prompt: `A cyclist rides at ${v} kilometers per hour. What is this speed in meters per minute?`, answer: (v * 1000) / 60,
        wrong: [[v * 60, 'An hour is 60 minutes, so per-minute speed is smaller: divide by 60. Kilometers also need converting to meters.'], [v * 100, 'Check both conversions: × 1,000 for kilometers to meters, then ÷ 60 for hours to minutes.'], [v * 1000, 'That’s meters per hour. Divide by 60 to get meters per minute.']],
        hint: '1 km = 1,000 m and 1 hour = 60 minutes.', explanation: `${v} × 1,000 ÷ 60 = ${(v * 1000) / 60} meters per minute.` };
    }]
  ],
  geometry: [
    ['Triangle area', 'foundation', 'Triangle area: A = ½ × base × height.', () => {
      const b = int(2, 20) * 2, h = int(3, 25);
      return { prompt: `A triangle has a base of ${b} cm and a height of ${h} cm. What is its area in square centimeters?`, answer: (b * h) / 2,
        wrong: [[b * h, 'You forgot the ½. Base × height is the area of a rectangle.'], [b + h, 'Area multiplies base and height; it doesn’t add them.'], [(b * h) / 4, 'You halved twice. Area = ½ × base × height.']],
        hint: 'Area = ½ × base × height.', explanation: `½ × ${b} × ${h} = ${(b * h) / 2}.`,
        figure: { type: 'triangle-height', base: b, height: h, baseLabel: `${b} cm`, heightLabel: `${h} cm` } };
    }],
    ['Rectangles', 'foundation', 'Rectangle: area = length × width, and perimeter = 2(length + width).', () => {
      const w = int(3, 15), l = int(w + 1, 25);
      return { prompt: `A rectangle has an area of ${w * l} square feet and a width of ${w} feet. What is its perimeter in feet?`, answer: 2 * (w + l),
        wrong: [[l, 'That’s the length. Perimeter adds all four sides.'], [w + l, 'That’s half the perimeter: one length plus one width.'], [w * l, 'That’s the area, which the problem gave you.']],
        hint: 'Find the length from the area, then add all four sides.', explanation: `Length = ${w * l} ÷ ${w} = ${l}; perimeter = 2(${w} + ${l}) = ${2 * (w + l)}.`,
        figure: { type: 'rectangle', width: w, length: l, widthLabel: `${w} ft`, lengthLabel: '?', inside: `Area = ${w * l} sq ft` } };
    }],
    ['Pythagorean theorem', 'foundation', 'Pythagorean theorem: in a right triangle, a² + b² = c², where c is the hypotenuse.', () => {
      const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = int(1, 6);
      return { prompt: `A right triangle has legs of length ${a * k} and ${b * k}. What is the length of the hypotenuse?`, answer: c * k,
        wrong: [[(a + b) * k, 'You added the legs. Square them, add the squares, then take the square root.'], [c * k + 1, SLIP], [b * k + 1, SLIP]],
        hint: 'a² + b² = c².', explanation: `${a * k}² + ${b * k}² = ${(c * k) ** 2}, so c = ${c * k}.`,
        figure: { type: 'right-triangle', a: a * k, b: b * k, aLabel: `${a * k}`, bLabel: `${b * k}`, cLabel: '?' } };
    }],
    ['Right triangles', 'medium', 'Pythagorean theorem: in a right triangle, a² + b² = c², so a missing leg is √(c² − a²).', () => {
      const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = int(1, 5);
      return { prompt: `A right triangle has a hypotenuse of ${c * k} and one leg of ${a * k}. What is the length of the other leg?`, answer: b * k,
        wrong: [[(c - a) * k, 'You subtracted the lengths. Subtract their squares, then take the square root.'], [a * k, 'That’s the leg you were given.'], [b * k + 2, SLIP]],
        hint: 'Subtract the square of the known leg from the square of the hypotenuse.', explanation: `${(c * k) ** 2} − ${(a * k) ** 2} = ${(b * k) ** 2}, so the leg is ${b * k}.`,
        figure: { type: 'right-triangle', a: a * k, b: b * k, aLabel: `${a * k}`, bLabel: '?', cLabel: `${c * k}` } };
    }],
    ['Circle area', 'foundation', 'Circle area: A = πr².', () => {
      const r = int(2, 20);
      return { prompt: `A circle has a radius of ${r}. What is its area?`, answer: pi(r * r),
        wrong: [[pi(2 * r), 'That’s the circumference (2πr), not the area.'], [pi(r), 'You forgot to square the radius.'], [pi(4 * r * r), `You used the diameter (${2 * r}) in πr² instead of the radius.`]],
        hint: 'Area = πr².', explanation: `π × ${r}² = ${pi(r * r)}.`,
        figure: { type: 'circle', radiusLabel: `${r}` } };
    }],
    ['Circumference', 'medium', 'Circumference: C = 2πr.', () => {
      const r = int(2, 30);
      return { prompt: `A circle has a circumference of ${pi(2 * r)}. What is its radius?`, answer: r,
        wrong: [[2 * r, 'That’s the diameter. The radius is half of it.'], [r * r, 'C = 2πr has no square in it.'], [r + 2, SLIP]],
        hint: 'Circumference = 2πr.', explanation: `2πr = ${pi(2 * r)}, so r = ${r}.`,
        figure: { type: 'circle', radiusLabel: 'r = ?', caption: `C = ${pi(2 * r)}` } };
    }],
    ['Triangle angles', 'foundation', 'Triangle angle sum: the three interior angles of any triangle add to 180°.', () => {
      const a = int(25, 90), b = int(20, 150 - a);
      return { prompt: `Two angles of a triangle measure ${a}° and ${b}°. What is the measure of the third angle, in degrees?`, answer: 180 - a - b,
        wrong: [[360 - a - b, 'Triangle angles add to 180°, not 360°.'], [a + b, 'That’s the sum of the two given angles. Subtract it from 180°.'], [90 - Math.abs(a - b), `Use the angle-sum rule: 180° − ${a}° − ${b}°.`]],
        hint: 'The angles of a triangle add to 180°.', explanation: `180 − ${a} − ${b} = ${180 - a - b}.`,
        figure: { type: 'triangle-angles', A: a, B: b, aLabel: `${a}°`, bLabel: `${b}°`, cLabel: '?' } };
    }],
    ['Similar triangles', 'medium', 'Similar triangles: corresponding sides are proportional, all multiplied by one scale factor.', () => {
      const a = int(2, 9), b = int(a + 1, 14), k = int(2, 5);
      return { prompt: `Triangle ABC is similar to triangle DEF. AB = ${a}, BC = ${b}, and DE = ${a * k}. What is EF?`, answer: b * k,
        wrong: [[b + (a * k - a), `You added the difference DE − AB = ${a * k - a}. Similar figures scale by multiplying, not adding.`], [a * k, 'That’s DE, which the problem gave you.'], [b * k + k, SLIP]],
        hint: 'Corresponding sides share one scale factor.', explanation: `Scale factor = ${a * k} ÷ ${a} = ${k}; EF = ${b} × ${k} = ${b * k}.` };
    }],
    ['Volume', 'medium', 'Cylinder volume: V = πr²h, the area of the circular base times the height.', () => {
      const r = int(2, 10), h = int(2, 15);
      return { prompt: `A cylinder has a radius of ${r} and a height of ${h}. What is its volume?`, answer: pi(r * r * h),
        wrong: [[pi(2 * r * h), 'You multiplied by 2r instead of r².'], [pi(r * h), 'You forgot to square the radius.'], [pi(4 * r * r * h), 'You used the diameter instead of the radius.']],
        hint: 'Volume = πr²h.', explanation: `π × ${r}² × ${h} = ${pi(r * r * h)}.` };
    }],
    ['Circle equations', 'advanced', 'Standard form of a circle: (x − h)² + (y − k)² = r², reached by completing the square.', () => {
      const h = int(-7, 7), k = int(-7, 7), r = int(2, 9); if (!h || !k) return null;
      return { prompt: `The equation x² + y²${term(-2 * h)}x${term(-2 * k)}y${term(h * h + k * k - r * r)} = 0 defines a circle. What is its radius?`, answer: r,
        wrong: [[r * r, 'That’s r², the number on the right after completing the square. Take its square root.'], [h * h + k * k, 'That’s h² + k². Completing the square also has to account for the constant term.'], [r + 1, SLIP]],
        hint: 'Complete the square in x and in y.', explanation: `(x${term(-h)})² + (y${term(-k)})² = ${r * r}, so r = ${r}.` };
    }],
    ['Trigonometry', 'advanced', 'SOH-CAH-TOA: sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent.', () => {
      const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = int(1, 4);
      return { prompt: `In a right triangle, the side opposite angle θ is ${a * k} and the hypotenuse is ${c * k}. What is cos θ?`, answer: `${b}/${c}`,
        wrong: [[`${a}/${c}`, 'That’s sin θ (opposite ÷ hypotenuse).'], [`${a}/${b}`, 'That’s tan θ (opposite ÷ adjacent).'], [`${c}/${b}`, 'Upside down: cos θ = adjacent ÷ hypotenuse.']],
        hint: 'Find the adjacent side, then use cos = adjacent ÷ hypotenuse.', explanation: `Adjacent = ${b * k}, so cos θ = ${b * k}/${c * k} = ${b}/${c}.`,
        figure: { type: 'right-triangle', a: a * k, b: b * k, aLabel: `${a * k}`, bLabel: '?', cLabel: `${c * k}`, theta: true } };
    }],
    ['Arc length', 'advanced', 'Arc length = (central angle ÷ 360°) × 2πr.', () => {
      const angle = pick([30, 45, 60, 90, 120, 135, 150, 180, 240, 270]), r = int(2, 24);
      const num = angle * 2 * r; if (num % 360) return null;
      return { prompt: `A circle has a radius of ${r}. What is the length of an arc with a central angle of ${angle}°?`, answer: pi(num / 360),
        wrong: [[pi(2 * r), `That’s the whole circumference. The arc is only ${angle}/360 of it.`], [pi(num / 180), 'Divide the angle by 360°, not 180°.'], [pi(r), `Use (${angle} ÷ 360) × 2π(${r}).`]],
        hint: 'Arc length = (angle ÷ 360) × 2πr.', explanation: `(${angle} ÷ 360) × ${pi(2 * r)} = ${pi(num / 360)}.`,
        figure: { type: 'sector', angle, radiusLabel: `${r}`, arcLabel: '?' } };
    }]
  ]
};

function nearMisses(answer) {
  const s = String(answer), m = s.match(/^(-?\d+)(π?)$/);
  if (!m) return [];
  const n = Number(m[1]), p = m[2];
  return [1, -1, 2, -2, 5, 10].filter(d => !p || n + d > 0).map(d => (p ? pi(n + d) : `${n + d}`));
}

function build(domain, prefix, { templates = T[domain], total = 100, keys = new Set(), keyOf = q => q.prompt } = {}) {
  const out = [];
  templates.forEach(([skill, difficulty, rule, make], t) => {
    const per = Math.floor(total / templates.length) + (t < total % templates.length ? 1 : 0);
    let made = 0, tries = 0;
    while (made < per) {
      assert(++tries < 5000, `${domain}/${skill}: parameter space too small`);
      const q = make(); if (!q || keys.has(keyOf(q))) continue;
      const answer = String(q.answer);
      const choices = [[answer, null]];
      for (const [w, why] of [...q.wrong.map(([v, why]) => [String(v), why]), ...nearMisses(answer).map(v => [v, SLIP])]) {
        if (choices.length === 4) break;
        if (w !== answer && !choices.some(([c]) => c === w) && !/NaN|Infinity|undefined|\.\d{3,}/.test(w)) choices.push([w, why]);
      }
      if (choices.length < 4) continue;
      for (let i = 3; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
      keys.add(keyOf(q));
      const options = choices.map(([v]) => v);
      out.push({ id: `${prefix}-${String(out.length + 1).padStart(3, '0')}`, domain, skill, difficulty, prompt: q.prompt, options, answer: options.indexOf(answer),
        hint: q.hint, explanation: q.explanation, rule, mistakes: choices.map(([, why]) => why), ...(q.figure ? { figure: q.figure } : {}) });
      made++;
    }
  });
  return out;
}

const bank = [...build('algebra', 'g-alg'), ...build('advanced', 'g-adv'), ...build('data', 'g-data'), ...build('geometry', 'g-geo')];

// Self-check: 100 per domain, unique ids/prompts, 4 distinct options, valid answer, a reason for every wrong option.
for (const d of ['algebra', 'advanced', 'data', 'geometry']) assert.equal(bank.filter(q => q.domain === d).length, 100, d);
assert.equal(new Set(bank.map(q => q.id)).size, bank.length);
assert.equal(new Set(bank.map(q => q.prompt)).size, bank.length);
for (const q of bank) {
  assert.equal(new Set(q.options).size, 4, q.id);
  assert.ok(q.answer >= 0 && q.answer < 4, q.id);
  assert.ok(q.rule, q.id);
  q.mistakes.forEach((why, i) => assert.ok(i === q.answer ? why === null : typeof why === 'string' && why.length > 10, q.id));
}

// ---------- Second pass: new skills and grid-in (student-produced response) questions ----------
// Runs after the original bank, so the 400 questions above keep their exact content and IDs.

const T2 = {
  advanced: [
    ['Absolute value equations', 'medium', 'Absolute value: |x − a| = b (with b > 0) means x − a = b or x − a = −b, so x = a + b or x = a − b.', () => {
      const a = int(-9, 9), b = int(1, 12); if (!a) return null;
      return { prompt: `What is the sum of the solutions of |x${term(-a)}| = ${b}?`, answer: 2 * a,
        wrong: [[a + b, `That’s only one solution. |x${term(-a)}| = ${b} has two: ${a + b} and ${a - b}.`], [2 * b, 'That’s the distance between the two solutions, not their sum.'], [a, 'That’s the midpoint of the two solutions, not their sum.']],
        hint: `Split it into two equations: x${term(-a)} = ${b} and x${term(-a)} = −${b}.`, explanation: `x = ${a} + ${b} = ${a + b} or x = ${a} − ${b} = ${a - b}. Their sum is ${2 * a}.` };
    }],
    ['Graphs of nonlinear functions', 'medium', 'Reading a parabola: an upward-opening parabola’s lowest point is its vertex (the minimum), and where the graph crosses the y-axis is f(0).', () => {
      const h = int(-3, 3), k = int(-5, 4), ask = pick(['min', 'f0']), f0 = h * h + k;
      if (f0 > 9 || (ask === 'f0' && h === 0)) return null;
      const figure = { type: 'function-graph', h, k, xmin: -6, xmax: 6, ymin: -6, ymax: 10 };
      if (ask === 'min') return { prompt: 'The graph of the quadratic function y = f(x) is shown. What is the minimum value of f(x)?', answer: k,
        wrong: [[h, `${h} is the x-coordinate of the vertex. The minimum value is the vertex’s y-coordinate.`], [f0, `${f0} is f(0), where the graph crosses the y-axis, not its lowest point.`], [-k, SIGN]],
        hint: 'Find the lowest point of the graph and read its y-coordinate.', explanation: `The vertex is at (${h}, ${k}), so the minimum value is ${k}. (The graph is y = ${vertexForm(h, k)}.)`, figure };
      return { prompt: 'The graph of the quadratic function y = f(x) is shown. What is the value of f(0)?', answer: f0,
        wrong: [[k, `${k} is the minimum value (the vertex’s y-coordinate). f(0) is where the graph crosses the y-axis.`], [h, `${h} is the x-coordinate of the vertex.`], [-f0, SIGN]],
        hint: 'f(0) is the y-value where the graph crosses the y-axis, at x = 0.', explanation: `The graph crosses the y-axis at (0, ${f0}), so f(0) = ${f0}. (The graph is y = ${vertexForm(h, k)}.)`, figure };
    }]
  ],
  data: [
    ['Two-way tables', 'advanced', 'Conditional probability: P(A given B) = (number in both A and B) ÷ (number in B).', () => {
      const ctx = pick([
        { rows: ['Grade 10', 'Grade 11'], cols: ['Prefers math', 'Prefers science'], who: 'student' },
        { rows: ['Morning', 'Evening'], cols: ['Walked', 'Drove'], who: 'commuter' },
        { rows: ['Juniors', 'Seniors'], cols: ['In a club', 'Not in a club'], who: 'student' }
      ]);
      const cells = [[int(8, 40), int(8, 40)], [int(8, 40), int(8, 40)]], r = int(0, 1), c = int(0, 1);
      const cell = cells[r][c], colTotal = cells[0][c] + cells[1][c], rowTotal = cells[r][0] + cells[r][1], grand = cells.flat().reduce((s, v) => s + v, 0);
      const answer = frac(cell, colTotal);
      return { prompt: `The table summarizes survey responses. If a ${ctx.who} in the “${ctx.cols[c]}” group is chosen at random, what is the probability that the ${ctx.who} is in the “${ctx.rows[r]}” group?`, answer,
        wrong: [[frac(cell, grand), `You divided by everyone surveyed (${grand}). The condition limits you to the “${ctx.cols[c]}” group: ${colTotal}.`], [frac(cell, rowTotal), `You divided by the “${ctx.rows[r]}” total. The condition is “${ctx.cols[c]}”, so divide by that column’s total, ${colTotal}.`], [frac(colTotal, grand), `That’s the probability of being in the “${ctx.cols[c]}” group at all.`]],
        hint: `Only the “${ctx.cols[c]}” column matters. Find its total first.`, explanation: `${cell} of the ${colTotal} in the “${ctx.cols[c]}” group are in the “${ctx.rows[r]}” group: ${cell}/${colTotal}${answer !== `${cell}/${colTotal}` ? ` = ${answer}` : ''}.`,
        figure: { type: 'table', rows: ctx.rows, cols: ctx.cols, cells } };
    }],
    ['Scatterplots and lines of best fit', 'medium', 'Line of best fit: the predicted value is the line’s y-value at a given x, and residual = actual − predicted.', () => {
      const ctx = pick([
        { x: 'Hours studied', y: 'Quiz score', xs: 'hours studied', ys: 'quiz score' },
        { x: 'Temperature (°F)', y: 'Drinks sold', xs: 'temperature', ys: 'drinks sold' },
        { x: 'Weeks of training', y: 'Push-ups', xs: 'weeks of training', ys: 'push-ups' }
      ]);
      const m = pick([2, 3, 4, 5]), b = int(5, 30), points = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => [x, m * x + b + int(-4, 4)]);
      const figure = { type: 'scatter', points, m, b, xLabel: ctx.x, yLabel: ctx.y };
      const intro = `The scatterplot shows ${ctx.ys} versus ${ctx.xs}, with the line of best fit y = ${m}x + ${b}.`;
      if (pick(['predict', 'residual']) === 'predict') {
        const X = int(11, 15), p = m * X + b;
        return { prompt: `${intro} Based on the line, what is the predicted ${ctx.ys} when x = ${X}?`, answer: p,
          wrong: [[m * X, `You forgot the intercept: add ${b}.`], [X + b, `Multiply ${X} by the slope, ${m}, before adding ${b}.`], [m * (X + b), 'Multiply x by the slope first, then add the intercept.']],
          hint: `Substitute x = ${X} into y = ${m}x + ${b}.`, explanation: `y = ${m}(${X}) + ${b} = ${p}.`, figure };
      }
      const [x0, y0] = pick(points), pred = m * x0 + b, res = y0 - pred; if (res === 0) return null;
      return { prompt: `${intro} For the data point at x = ${x0}, the actual value is ${y0}. What is the residual for this point?`, answer: res,
        wrong: [[-res, 'Residual = actual − predicted. You subtracted in the other order.'], [pred, `${pred} is the predicted value, not the residual.`], [y0, `${y0} is the actual value, not the residual.`]],
        hint: `Find the predicted value at x = ${x0}, then subtract it from the actual value.`, explanation: `Predicted = ${m}(${x0}) + ${b} = ${pred}. Residual = ${y0} − ${pred} = ${res}.`, figure };
    }],
    ['Margin of error', 'medium', 'Margin of error: a sample estimate p with margin of error e means plausible values for the whole population run from p − e to p + e.', () => {
      const n = pick([200, 400, 500, 800, 1000, 1200]), p = int(35, 75), e = pick([2, 3, 4, 5, 6]), max = pick([true, false]);
      const ctx = pick(['support building a new park', 'use public transit weekly', 'read the local newspaper', 'plan to vote in the next election']);
      const answer = max ? p + e : p - e;
      return { prompt: `A random sample of ${n} adults in a town found that ${p}% ${ctx}, with a margin of error of ${e} percentage points. Based on this, what is the ${max ? 'largest' : 'smallest'} plausible percent of all adults in the town who ${ctx}?`, answer,
        wrong: [[p, `${p}% is the sample estimate. The margin of error extends it ${e} points each way.`], [max ? p - e : p + e, `That’s the ${max ? 'smallest' : 'largest'} plausible value.`], [max ? p + 2 * e : p - 2 * e, `The margin of error is applied once: ${p} ${max ? '+' : '−'} ${e}.`]],
        hint: 'The plausible range is estimate ± margin of error.', explanation: `${p} ${max ? '+' : '−'} ${e} = ${answer}, so the plausible range is ${p - e}% to ${p + e}%.` };
    }]
  ]
};

// Exact rational for a numeric answer string: '7/2' → [7, 2], '40.8' → [204, 5], '-3' → [-3, 1].
function toExact(value) {
  const s = String(value), f = s.match(/^(-?\d+)\/(\d+)$/);
  if (f) { const n = Number(f[1]), d = Number(f[2]), g = gcd(n, d); return d ? [n / g, d / g] : null; }
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const d = 10 ** (s.split('.')[1] || '').length, n = Math.round(Number(s) * d), g = gcd(n, d);
  return [n / g, d / g];
}
const sameExact = (a, b) => a[0] === b[0] && a[1] === b[1];
const SPR_EXCLUDE = new Set(['Circle area', 'Volume', 'Arc length']); // π answers can't be typed into the SAT answer box
const keyOf = q => q.prompt + (q.figure ? JSON.stringify(q.figure) : '');

function buildSpr(domain, prefix, total, keys, templates = [...T[domain], ...(T2[domain] || [])].filter(([skill]) => !SPR_EXCLUDE.has(skill))) {
  const out = [];
  templates.forEach(([skill, difficulty, rule, make], t) => {
    const per = Math.floor(total / templates.length) + (t < total % templates.length ? 1 : 0);
    let made = 0, tries = 0;
    while (made < per) {
      assert(++tries < 5000, `${domain}/${skill} (grid-in): parameter space too small`);
      const q = make(); if (!q || keys.has(keyOf(q))) continue;
      const answer = String(q.answer), exact = toExact(answer);
      if (!exact || answer.length > (answer.startsWith('-') ? 6 : 5)) continue;
      const traps = [];
      for (const [value, why] of q.wrong) {
        const e = toExact(value);
        if (e && !sameExact(e, exact) && !traps.some(trap => sameExact(toExact(trap.value), e))) traps.push({ value: String(value), why });
      }
      keys.add(keyOf(q));
      out.push({ id: `${prefix}-${String(out.length + 1).padStart(3, '0')}`, domain, skill, difficulty, format: 'spr', prompt: q.prompt, answer, exact,
        hint: q.hint, explanation: q.explanation, rule, traps, ...(q.figure ? { figure: q.figure } : {}) });
      made++;
    }
  });
  return out;
}

const keys = new Set(bank.map(keyOf));
const extra = [
  ...build('advanced', 'g2-adv', { templates: T2.advanced, total: 24, keys, keyOf }),
  ...build('data', 'g2-data', { templates: T2.data, total: 36, keys, keyOf }),
  ...buildSpr('algebra', 'spr-alg', 30, keys), ...buildSpr('advanced', 'spr-adv', 30, keys),
  ...buildSpr('data', 'spr-data', 30, keys), ...buildSpr('geometry', 'spr-geo', 30, keys)
];

// Self-check for the second pass.
const all = [...bank, ...extra];
assert.equal(new Set(all.map(q => q.id)).size, all.length);
assert.equal(new Set(all.map(keyOf)).size, all.length);
assert.equal(extra.filter(q => q.format === 'spr').length, 120);
for (const q of extra) {
  assert.ok(q.rule && q.hint && q.explanation, q.id);
  if (q.format === 'spr') {
    assert.ok(sameExact(toExact(q.answer), q.exact), q.id);
    assert.ok(q.traps.every(trap => !sameExact(toExact(trap.value), q.exact) && trap.why.length > 10), q.id);
  } else {
    assert.equal(new Set(q.options).size, 4, q.id);
    q.mistakes.forEach((why, i) => assert.ok(i === q.answer ? why === null : typeof why === 'string' && why.length > 10, q.id));
  }
}

// ---------- Third pass (2026-12-04): grow the bank to 1,000 ----------
// Adds 254 questions to Algebra and Advanced Math, the two domains the digital SAT weights most (about 35% each).
// Runs after the second pass, so every earlier question keeps its exact content and ID.
// Every template is written from scratch for Scoreleap; none starts from an official question (see docs/QUESTION_PROVENANCE.md).

// A reduced fraction with the sign on the numerator: sfrac(3, -6) → '-1/2'.
const sfrac = (n, d) => (d < 0 ? frac(-n, -d) : frac(n, d));
const lin = (m, b) => `${m === 1 ? '' : m === -1 ? '−' : m < 0 ? `−${-m}` : m}x${term(b)}`;
const coef = (a, v) => (a === 1 ? v : a === -1 ? `−${v}` : `${a < 0 ? `−${-a}` : a}${v}`);
const poly = cs => { // [a, b, c] → 'ax² + bx + c', skipping zero terms
  const vars = ['x³', 'x²', 'x', ''].slice(4 - cs.length);
  let out = '';
  cs.forEach((c, i) => {
    if (!c) return;
    const body = vars[i] ? (Math.abs(c) === 1 ? vars[i] : `${Math.abs(c)}${vars[i]}`) : `${Math.abs(c)}`;
    out += out ? ` ${c < 0 ? '−' : '+'} ${body}` : `${c < 0 ? '−' : ''}${body}`;
  });
  return out || '0';
};
const factor = (u, v) => `${u === 1 ? 'x' : `${u}x`}${term(v)}`; // ux + v
const point = (x, y) => `(${x}, ${y})`;

const T3 = {
  algebra: [
    ['Linear equations with fractions', 'medium', 'Clearing fractions: multiply every term by a common denominator, or add the fractions using one.', () => {
      const [a, b] = pick([[2, 3], [3, 6], [2, 4], [4, 6], [3, 4], [2, 6], [3, 5], [4, 12], [5, 10]]), L = a * b / gcd(a, b), x = L * int(1, 6), c = x / a + x / b;
      return { prompt: `If x/${a} + x/${b} = ${c}, what is the value of x?`, answer: x,
        wrong: [[c * (a + b), `Fractions don’t add by adding denominators: x/${a} + x/${b} is not x/${a + b}.`], [c * a, `That ignores the x/${b} term. Both fractions contain x.`], [c * b, `That ignores the x/${a} term. Both fractions contain x.`]],
        hint: `Multiply every term by ${L} to clear the fractions.`, explanation: `Multiplying by ${L}: ${coef(L / a, 'x')} + ${coef(L / b, 'x')} = ${c * L}, so ${coef(L / a + L / b, 'x')} = ${c * L} and x = ${x}.` };
    }],
    ['Number of solutions', 'advanced', 'Counting solutions: after simplifying, different x-coefficients give one solution; same x-coefficients give none if the constants differ and infinitely many if they match.', () => {
      const a = int(2, 7), b = int(-6, 6), c = int(-9, 9), kind = pick(['one', 'none', 'many']); if (!b) return null;
      const left = a * b + c, e = kind === 'one' ? a + pick([-1, 1, 2]) : a, d = kind === 'many' ? left : left + pick([-5, -3, -2, 2, 4, 7]);
      if (e === 0) return null;
      const labels = { one: 'Exactly one', none: 'No solution', many: 'Infinitely many', two: 'Exactly two' };
      const why = {
        one: 'Exactly one solution needs different x-coefficients after simplifying. Here they match.',
        none: kind === 'many' ? 'The constants match too, so every x works.' : `The x-coefficients differ (${a} and ${e}), so the lines cross exactly once.`,
        many: kind === 'none' ? `The constants differ (${left} and ${d}), so no x makes the sides equal.` : 'Infinitely many needs both sides to be identical after simplifying.',
        two: 'A linear equation can’t have exactly two solutions. It has zero, one or infinitely many.'
      };
      return { prompt: `How many values of x satisfy ${a}(x${term(b)})${term(c)} = ${lin(e, d)}?`, answer: labels[kind],
        wrong: Object.keys(labels).filter(k => k !== kind).map(k => [labels[k], why[k]]),
        hint: 'Distribute and combine terms on the left, then compare the two sides.',
        explanation: `The left side simplifies to ${lin(a, left)}. ${kind === 'one' ? `The x-coefficients ${a} and ${e} differ, so there is exactly one solution.` : kind === 'none' ? `Both sides have ${a}x, but the constants ${left} and ${d} differ, so there is no solution.` : 'Both sides are identical, so every value of x works: infinitely many solutions.'}` };
    }],
    ['Linear equations in two variables', 'medium', 'Linear equation in two variables: when one quantity is known, substitute it and solve for the other.', () => {
      const ctx = pick([
        { s: (p, q, n, T) => `A florist uses ${p} roses in each small bouquet and ${q} roses in each large bouquet. She used ${T} roses to make ${n} small bouquets and some large bouquets. How many large bouquets did she make?`, unit: 'roses', small: 'small bouquets', big: 'large bouquets' },
        { s: (p, q, n, T) => `A robotics club sells stickers for $${p} each and T-shirts for $${q} each. It made $${T} by selling ${n} stickers and some T-shirts. How many T-shirts did it sell?`, unit: 'dollars', small: 'stickers', big: 'T-shirts' },
        { s: (p, q, n, T) => `A delivery driver spends ${p} minutes at each apartment stop and ${q} minutes at each office stop. One shift had ${T} minutes of stops, including ${n} apartment stops. How many office stops were there?`, unit: 'minutes', small: 'apartment stops', big: 'office stops' }
      ]);
      const p = int(2, 6), q = p + int(2, 9), n = int(3, 15), L = int(2, 12), T = p * n + q * L;
      return { prompt: ctx.s(p, q, n, T), answer: L,
        wrong: [[L + n, `That’s the total number of ${ctx.small} and ${ctx.big} together.`], [Math.round(T / q), `You divided all ${T} ${ctx.unit} by ${q} without first taking out the ${p * n} used by the ${ctx.small}.`], [L + 1, SLIP]],
        hint: `Write ${p}(${n}) + ${q}L = ${T}.`, explanation: `${p}(${n}) = ${p * n}, so ${q}L = ${T} − ${p * n} = ${q * L} and L = ${L}.` };
    }],
    ['Interpreting linear models', 'medium', 'Linear model y = b + mx: m is the change in y for each 1-unit increase in x, and b is the value of y when x = 0.', () => {
      const ctx = pick([
        { v: 'C', x: 'h', desc: 'gives the cost C, in dollars, to rent a kayak for h hours', m: [5, 12], b: [10, 30], slope: m => `The rental costs $${m} for each hour`, int: b => `The rental has a flat charge of $${b} before any hours are added`, x1: 'The kayak is rented for that many hours', x2: n => `Renting for 1 hour costs $${n} in total` },
        { v: 'R', x: 'd', desc: 'gives the total number of pages R of a novel that a student has read d days after starting a daily reading plan', m: [12, 40], b: [20, 90], slope: m => `The student reads ${m} pages each day`, int: b => `The student had read ${b} pages before starting the plan`, x1: 'The reading plan lasts that many days', x2: n => `After 1 day the student has read ${n} pages` },
        { v: 'H', x: 'd', desc: 'gives the height H, in centimeters, of a bamboo shoot d days after it was first measured', m: [3, 9], b: [12, 40], slope: m => `The shoot grows ${m} centimeters each day`, int: b => `The shoot was ${b} centimeters tall when first measured`, x1: 'The shoot was measured for that many days', x2: n => `The shoot is ${n} centimeters tall after 1 day` },
        { v: 'P', x: 'n', desc: 'gives the price P, in dollars, a print shop charges for an order of n posters', m: [2, 8], b: [15, 45], slope: m => `Each poster adds $${m} to the price`, int: b => `Every order has a $${b} setup charge`, x1: 'The order contains that many posters', x2: n => `One poster costs $${n} in total` },
        { v: 'E', x: 't', desc: 'gives the elevation E, in feet, of a hiker t hours after she starts walking down a mountain', m: [-450, -150], b: [2000, 4000], slope: m => `The hiker descends ${-m} feet each hour`, int: b => `The hiker started at an elevation of ${b} feet`, x1: 'The hike down takes that many hours', x2: n => `After 1 hour the hiker is at ${n} feet` }
      ]);
      const step = ctx.v === 'E' ? 50 : 1;
      const m = step * int(ctx.m[0] / step, ctx.m[1] / step), b = step * int(ctx.b[0] / step, ctx.b[1] / step), ask = pick(['slope', 'int']);
      const eq = `${ctx.v} = ${b} ${m < 0 ? '−' : '+'} ${Math.abs(m)}${ctx.x}`, num = ask === 'slope' ? Math.abs(m) : b;
      const right = ask === 'slope' ? ctx.slope(m) : ctx.int(b);
      return { prompt: `The equation ${eq} ${ctx.desc}. What is the best interpretation of ${num} in this context?`, answer: right,
        wrong: [[ask === 'slope' ? ctx.int(m < 0 ? -m : m) : ctx.slope(m < 0 ? -b : b), ask === 'slope' ? `${num} is multiplied by ${ctx.x}, so it changes as ${ctx.x} grows. It’s a rate, not a starting amount.` : `${num} stands alone, not multiplied by ${ctx.x}, so it’s the starting value, not a rate.`],
          [ctx.x1, `${ctx.x} is the input. The question asks what the number ${num} means.`], [ctx.x2(b + m), `That’s the value of ${ctx.v} when ${ctx.x} = 1, which is ${b} ${m < 0 ? '−' : '+'} ${Math.abs(m)} = ${b + m}.`]],
        hint: `Ask what happens to ${ctx.v} when ${ctx.x} goes up by 1, and what ${ctx.v} is when ${ctx.x} = 0.`,
        explanation: ask === 'slope' ? `${Math.abs(m)} is the coefficient of ${ctx.x}: each 1-unit increase in ${ctx.x} changes ${ctx.v} by ${m}. ${right}.` : `When ${ctx.x} = 0, ${ctx.v} = ${b}, so ${b} is the starting value. ${right}.` };
    }],
    ['Linear functions from two values', 'medium', 'A linear function changes by the same amount (the slope) for every 1-unit change in x.', () => {
      const m = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]), b = int(-12, 12), x1 = int(0, 4), x2 = x1 + int(2, 5), x3 = x2 + int(2, 8), f = x => m * x + b;
      return { prompt: `A linear function f has f(${x1}) = ${f(x1)} and f(${x2}) = ${f(x2)}. What is f(${x3})?`, answer: f(x3),
        wrong: [[m, `${m} is the slope. Use it to find f(${x3}).`], [b, `${b} is f(0), the y-intercept.`], [f(x2) + m * (x3 - x2) * -1, `Sign slip: going from x = ${x2} to x = ${x3} changes f by ${m} × ${x3 - x2} = ${m * (x3 - x2)}.`]],
        hint: 'Find the slope from the two given values first.', explanation: `Slope = (${f(x2)} − ${paren(f(x1))}) ÷ (${x2} − ${x1}) = ${m}. f(${x3}) = f(${x2}) + ${paren(m)} × ${x3 - x2} = ${f(x2)}${term(m * (x3 - x2))} = ${f(x3)}.` };
    }],
    ['Slope from standard form', 'foundation', 'Standard form ax + by = c rearranges to y = −(a/b)x + c/b, so the slope is −a/b.', () => {
      const a = int(1, 9) * pick([1, -1]), b = int(2, 9) * pick([1, -1]), c = int(-24, 24);
      if (gcd(a, b) !== 1 || !c) return null;
      return { prompt: `What is the slope of the line ${a < 0 ? '−' : ''}${Math.abs(a) === 1 ? '' : Math.abs(a)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}y = ${c < 0 ? `−${-c}` : c}?`, answer: sfrac(-a, b),
        wrong: [[sfrac(a, b), 'Sign slip: moving the x-term to the other side changes its sign.'], [sfrac(-b, a), 'Upside down: divide the x-coefficient by the y-coefficient, not the reverse.'], [sfrac(c, b), `${sfrac(c, b)} is the y-intercept, c ÷ b.`]],
        hint: 'Solve for y and read the coefficient of x.', explanation: `Moving the x-term gives ${coef(b, 'y')} = ${lin(-a, c)}. Dividing by ${paren(b)}, the coefficient of x is ${paren(-a)} ÷ ${paren(b)} = ${sfrac(-a, b)}, so the slope is ${sfrac(-a, b)}.` };
    }],
    ['Perpendicular lines', 'medium', 'Perpendicular slopes are negative reciprocals: if one slope is m, the other is −1/m.', () => {
      const p = int(1, 7) * pick([1, -1]), q = int(1, 6), c = int(-10, 10); if (gcd(p, q) !== 1 || Math.abs(p) === q) return null;
      const m = sfrac(p, q);
      return { prompt: `Line ℓ is defined by y = ${q === 1 ? `${p < 0 ? '−' : ''}${Math.abs(p) === 1 ? '' : Math.abs(p)}x` : `(${p < 0 ? '−' : ''}${Math.abs(p)}/${q})x`}${term(c)}. Line k is perpendicular to line ℓ. What is the slope of line k?`, answer: sfrac(-q, p),
        wrong: [[m, 'That’s the slope of a parallel line. Perpendicular slopes are negative reciprocals.'], [sfrac(q, p), 'You took the reciprocal but kept the sign. Perpendicular slopes have opposite signs.'], [sfrac(-p, q), 'You changed the sign but forgot to take the reciprocal.']],
        hint: 'Flip the slope and change its sign.', explanation: `Line ℓ has slope ${m}. The negative reciprocal is ${sfrac(-q, p)}.` };
    }],
    ['Systems in context', 'medium', 'Translate the situation into two equations, one for the count and one for the total, then solve the system.', () => {
      const ctx = pick([
        { s: (n, a, b, T) => `A bike shop rented out ${n} bikes in one day. Standard bikes rent for $${a} and electric bikes rent for $${b}. The rentals brought in $${T}. How many electric bikes were rented?`, unit: 'dollars', r: [12, 25, 5, 20] },
        { s: (n, a, b, T) => `A farm stand sold ${n} baskets of fruit. Plum baskets cost $${a} and peach baskets cost $${b}. Sales totaled $${T}. How many peach baskets were sold?`, unit: 'dollars', r: [4, 9, 1, 6] },
        { s: (n, a, b, T) => `A choir bought ${n} folders for its music. Plain folders cost $${a} and folders with a pocket cost $${b}. The order cost $${T}. How many folders with a pocket did the choir buy?`, unit: 'dollars', r: [2, 5, 1, 4] }
      ]);
      const a = int(ctx.r[0], ctx.r[1]), b = a + int(ctx.r[2], ctx.r[3]), x = int(4, 20), y = int(3, 18), n = x + y, T = a * x + b * y;
      return { prompt: ctx.s(n, a, b, T), answer: y,
        wrong: [[x, `That’s the number of the $${a} kind. The question asks about the $${b} kind.`], [Math.round(T / b), `You divided the total by ${b} as if every item were the ${b} kind.`], [n - y + 1, SLIP]],
        hint: `Let x be the number at $${a} and y the number at $${b}: x + y = ${n} and ${a}x + ${b}y = ${T}.`, explanation: `Substitute x = ${n} − y: ${a}(${n} − y) + ${b}y = ${T}, so ${coef(b - a, 'y')} = ${T - a * n} and y = ${y}.` };
    }],
    ['Systems by substitution', 'foundation', 'Substitution: when one equation gives y in terms of x, replace y in the other equation.', () => {
      const m = int(-4, 5), b = int(-8, 8), p = int(1, 6), q = int(1, 4), x = int(-6, 9); if (!m || p + q * m === 0) return null;
      const y = m * x + b, r = p * x + q * y;
      return { prompt: `If y = ${lin(m, b)} and ${coef(p, 'x')} + ${coef(q, 'y')} = ${r}, what is the value of x?`, answer: x,
        wrong: [[y, 'That’s the value of y. The question asks for x.'], [-x, SIGN], [x + 2, SLIP]],
        hint: `Replace y with ${lin(m, b)} in the second equation.`, explanation: `${coef(p, 'x')} + ${q === 1 ? '' : q}(${lin(m, b)}) = ${r} gives ${lin(p + q * m, q * b)} = ${r}, so x = ${x}.` };
    }],
    ['Inequalities in context', 'medium', 'When an inequality asks for a greatest whole number of items, solve it and round down, since rounding up breaks the limit.', () => {
      const ctx = pick([
        { s: (W, w, b) => `A student has ${W} minutes to study tonight. She spends ${w} minutes reviewing notes, then works practice problems that take ${b} minutes each. What is the greatest number of practice problems she can finish?`, what: 'problems', base: 'review time', u: 'minutes', r: [4, 15, 5, 20, 15, 45] },
        { s: (W, w, b) => `A phone has ${W} gigabytes of free storage. A system update will use ${w} gigabytes, and each downloaded movie uses ${b} gigabytes. After the update, what is the greatest number of movies that can be downloaded?`, what: 'movies', base: 'update', u: 'gigabytes', r: [2, 6, 4, 15, 3, 12] },
        { s: (W, w, b) => `A shelf is ${W} centimeters long. A decorative bookend takes up ${w} centimeters, and each binder is ${b} centimeters thick. What is the greatest number of binders that fit on the shelf with the bookend?`, what: 'binders', base: 'bookend', u: 'centimeters', r: [3, 9, 6, 30, 8, 25] }
      ]);
      const b = int(ctx.r[0], ctx.r[1]), n = int(ctx.r[2], ctx.r[3]), w = int(ctx.r[4], ctx.r[5]), W = w + b * n + int(1, b - 1);
      return { prompt: ctx.s(W, w, b), answer: n,
        wrong: [[n + 1, `${n + 1} ${ctx.what} need ${b * (n + 1)} ${ctx.u}, which goes over the limit with the ${ctx.base}. Round down, not up.`], [Math.floor(W / b), `You left out the ${ctx.base}’s ${w} ${ctx.u}.`], [n - 1, `${n} ${ctx.what} still fit, so ${n - 1} isn’t the greatest number.`]],
        hint: `Write ${w} + ${b}n ≤ ${W}.`, explanation: `${b}n ≤ ${W - w}, so n ≤ ${((W - w) / b).toFixed(2)}. The greatest whole number is ${n}.` };
    }],
    
['Systems of inequalities', 'advanced', 'A point is a solution to a system of inequalities only if it makes every inequality true.', () => {
      const m1 = pick([-3, -2, -1, 1, 2, 3]), b1 = int(-5, 5), m2 = pick([-3, -2, -1, 1, 2, 3]), b2 = int(-2, 8); if (m1 === m2) return null;
      const s1 = pick(['>', '≥']), s2 = pick(['<', '≤']);
      const ok1 = (x, y) => (s1 === '>' ? y > m1 * x + b1 : y >= m1 * x + b1), ok2 = (x, y) => (s2 === '<' ? y < m2 * x + b2 : y <= m2 * x + b2);
      const pts = []; for (let x = -5; x <= 5; x++) for (let y = -8; y <= 12; y++) pts.push([x, y]);
      const good = pts.filter(([x, y]) => ok1(x, y) && ok2(x, y)), f1 = pts.filter(([x, y]) => !ok1(x, y) && ok2(x, y)), f2 = pts.filter(([x, y]) => ok1(x, y) && !ok2(x, y)), f12 = pts.filter(([x, y]) => !ok1(x, y) && !ok2(x, y));
      if (!good.length || !f1.length || !f2.length || !f12.length) return null;
      const [g, a, c, d] = [pick(good), pick(f1), pick(f2), pick(f12)];
      return { prompt: `Which point (x, y) is a solution to the system y ${s1} ${lin(m1, b1)} and y ${s2} ${lin(m2, b2)}?`, answer: point(...g),
        wrong: [[point(...a), `It satisfies the second inequality but not y ${s1} ${lin(m1, b1)}: at x = ${a[0]}, ${lin(m1, b1)} = ${m1 * a[0] + b1}.`], [point(...c), `It satisfies the first inequality but not y ${s2} ${lin(m2, b2)}: at x = ${c[0]}, ${lin(m2, b2)} = ${m2 * c[0] + b2}.`], [point(...d), 'It fails both inequalities.']],
        hint: 'Substitute each point into both inequalities.', explanation: `At ${point(...g)}: ${lin(m1, b1)} = ${m1 * g[0] + b1} and ${lin(m2, b2)} = ${m2 * g[0] + b2}, so y = ${g[1]} makes both inequalities true.` };
    }],
    ['Solving for a variable in a formula', 'medium', 'Isolating a variable: undo the operations around it in reverse order, doing the same thing to both sides.', () => {
      const f = pick([
        ['A cyclist’s distance is d = rt, where r is speed and t is time. Which equation gives t in terms of d and r?', 't = d/r', [['t = dr', 'Multiplying by r undoes nothing. Divide both sides by r.'], ['t = r/d', 'Upside down: dividing both sides of d = rt by r gives t = d/r.'], ['t = d − r', 'r multiplies t, so undo it by dividing, not subtracting.']]],
        ['The perimeter of a rectangle is P = 2L + 2W. Which equation gives W in terms of P and L?', 'W = (P − 2L)/2', [['W = P − 2L', 'You subtracted 2L but still need to divide by 2.'], ['W = (P + 2L)/2', 'Sign slip: subtract 2L from both sides.'], ['W = P/2 − 2L', 'Dividing by 2 must divide both terms: (P − 2L)/2 = P/2 − L.']]],
        ['A taxi fare is F = 3 + 2m, where m is the number of miles. Which equation gives m in terms of F?', 'm = (F − 3)/2', [['m = F/2 − 3', 'Undo the + 3 first, then divide by 2.'], ['m = (F + 3)/2', 'Sign slip: subtract 3 from both sides.'], ['m = 2F − 3', 'Divide by 2; don’t multiply.']]],
        ['Temperature converts by F = (9/5)C + 32. Which equation gives C in terms of F?', 'C = (5/9)(F − 32)', [['C = (9/5)(F − 32)', 'Undo multiplying by 9/5 by multiplying by its reciprocal, 5/9.'], ['C = (5/9)F − 32', 'Subtract 32 before multiplying by 5/9.'], ['C = (5/9)(F + 32)', 'Sign slip: subtract 32 from both sides.']]],
        ['The area of a triangle is A = (1/2)bh. Which equation gives h in terms of A and b?', 'h = 2A/b', [['h = A/(2b)', 'Undo the 1/2 by multiplying by 2, so the 2 goes with A.'], ['h = 2Ab', 'Divide by b; don’t multiply.'], ['h = A/b', 'You forgot to undo the 1/2. Multiply both sides by 2.']]],
        ['Simple interest is I = Prt. Which equation gives r in terms of I, P and t?', 'r = I/(Pt)', [['r = IPt', 'Divide by P and t; don’t multiply.'], ['r = Pt/I', 'Upside down: r = I ÷ (Pt).'], ['r = I − Pt', 'P and t multiply r, so undo them by dividing.']]],
        ['A line is given by y = mx + b. Which equation gives x in terms of y, m and b?', 'x = (y − b)/m', [['x = y/m − b', 'Subtract b before dividing by m.'], ['x = (y + b)/m', 'Sign slip: subtract b from both sides.'], ['x = m(y − b)', 'Divide by m; don’t multiply.']]],
        ['The volume of a box is V = LWH. Which equation gives H in terms of V, L and W?', 'H = V/(LW)', [['H = VLW', 'Divide by L and W; don’t multiply.'], ['H = LW/V', 'Upside down: H = V ÷ (LW).'], ['H = V − LW', 'L and W multiply H, so undo them by dividing.']]],
        ['The average of two numbers is A = (p + q)/2. Which equation gives q in terms of A and p?', 'q = 2A − p', [['q = A − p', 'Multiply both sides by 2 before subtracting p.'], ['q = 2A + p', 'Sign slip: subtract p from both sides.'], ['q = 2(A − p)', 'Multiply A by 2 first, then subtract p: 2A − p.']]]
      ]);
      return { prompt: f[0], answer: f[1], wrong: f[2], hint: 'Undo the operations around the variable in reverse order.', explanation: `Isolating the variable gives ${f[1]}.` };
    }],
    ['Linear equations with distribution', 'advanced', 'Distributive property: a negative factor multiplies every term inside the parentheses, so −c(x + d) = −cx − cd.', () => {
      const a = int(2, 9), c = int(1, 8), b = int(-6, 9), d = int(1, 9), x = int(-5, 10); if (a === c) return null;
      const e = a * (x - b) - c * (x + d), wrongX = (e + a * b - c * d) / (a - c);
      return { prompt: `If ${a}(x${term(-b)}) − ${c}(x + ${d}) = ${e}, what is the value of x?`, answer: x,
        wrong: [[Number.isInteger(wrongX) ? wrongX : x + 3, `The minus sign multiplies both terms: −${c}(x + ${d}) = −${c}x − ${c * d}, not −${c}x + ${c * d}.`], [-x, SIGN], [x - 2, SLIP]],
        hint: 'Distribute both products, keeping the minus sign with the second one.', explanation: `${a}x${term(-a * b)} − ${c}x − ${c * d} = ${e}, so ${lin(a - c, -a * b - c * d)} = ${e} and x = ${x}.` };
    }],
    ['Systems: value of an expression', 'advanced', 'Shortcut: when the question asks for a combination like ax + by, look for a way to add or subtract the given equations to get it directly.', () => {
      const p1 = int(1, 7), q1 = int(1, 7), p2 = int(1, 7), q2 = int(1, 7), x = int(-4, 8), y = int(-4, 8);
      if (p1 * q2 === p2 * q1 || (p1 === p2 && q1 === q2)) return null;
      const r1 = p1 * x + q1 * y, r2 = p2 * x + q2 * y, op = pick(['+', '−']);
      const P = op === '+' ? p1 + p2 : p1 - p2, Q = op === '+' ? q1 + q2 : q1 - q2; if (P <= 0 || Q <= 0) return null;
      const ans = op === '+' ? r1 + r2 : r1 - r2;
      return { prompt: `If ${coef(p1, 'x')} + ${coef(q1, 'y')} = ${r1} and ${coef(p2, 'x')} + ${coef(q2, 'y')} = ${r2}, what is the value of ${coef(P, 'x')} + ${coef(Q, 'y')}?`, answer: ans,
        wrong: [[op === '+' ? r1 - r2 : r1 + r2, `${op === '+' ? 'Add' : 'Subtract'} the equations: ${coef(P, 'x')} + ${coef(Q, 'y')} comes from ${op === '+' ? 'adding' : 'subtracting'} them.`], [x + y, `${x + y} is x + y. The question asks for ${coef(P, 'x')} + ${coef(Q, 'y')}.`], [P * y + Q * x, 'You swapped the values of x and y.']],
        hint: `Try ${op === '+' ? 'adding' : 'subtracting'} the two equations.`, explanation: `${op === '+' ? 'Adding' : 'Subtracting'} the equations gives ${coef(P, 'x')} + ${coef(Q, 'y')} = ${r1} ${op} ${paren(r2)} = ${ans}. (Solving fully gives x = ${x}, y = ${y}.)` };
    }],
    ['Rate of change in context', 'foundation', 'Rate of change = (change in the quantity) ÷ (change in time).', () => {
      const ctx = pick([
        { s: (t1, v1, t2, v2) => `A weather balloon rises at a constant rate. It is ${v1} feet above the ground ${t1} minutes after launch and ${v2} feet above the ground ${t2} minutes after launch. How many feet does it rise each minute?`, u: 'feet' },
        { s: (t1, v1, t2, v2) => `Enrollment in an online course grows at a constant rate. It had ${v1} students on day ${t1} and ${v2} students on day ${t2}. How many students enroll each day?`, u: 'students' },
        { s: (t1, v1, t2, v2) => `A 3D printer adds material at a constant rate. After ${t1} minutes the part weighs ${v1} grams, and after ${t2} minutes it weighs ${v2} grams. How many grams does the printer add each minute?`, u: 'grams' }
      ]);
      const r = int(3, 60), t1 = int(1, 6), t2 = t1 + int(2, 8), v0 = int(5, 200), v1 = v0 + r * t1, v2 = v0 + r * t2;
      return { prompt: ctx.s(t1, v1, t2, v2), answer: r,
        wrong: [[v2 - v1, `${v2 - v1} ${ctx.u} is the total change. Divide by the ${t2 - t1} minutes or days it took.`], [Math.round(v2 / t2), `That divides the total by the time, which ignores the starting amount.`], [v0, `${v0} is the starting amount at time 0, not the rate.`]],
        hint: 'Divide the change in amount by the change in time.', explanation: `(${v2} − ${v1}) ÷ (${t2} − ${t1}) = ${v2 - v1} ÷ ${t2 - t1} = ${r}.` };
    }]
  ],
  advanced: [
    ['Number of real solutions', 'advanced', 'Discriminant: for ax² + bx + c = 0, b² − 4ac > 0 gives two real solutions, = 0 gives one, and < 0 gives none.', () => {
      const kind = pick(['two', 'one', 'none']), a = pick([1, 1, 2, 3]);
      let b, c;
      if (kind === 'one') { const r = int(-6, 6) || 3; b = -2 * a * r; c = a * r * r; } else { b = int(-10, 10); c = int(-12, 15); }
      const D = b * b - 4 * a * c; if ((kind === 'two' && D <= 0) || (kind === 'none' && D >= 0) || !b) return null;
      const labels = { two: 'Exactly two', one: 'Exactly one', none: 'No real solutions', many: 'Infinitely many' };
      const why = { two: 'Two solutions needs b² − 4ac > 0.', one: 'One solution needs b² − 4ac = 0 exactly.', none: 'No real solutions needs b² − 4ac < 0.', many: 'A quadratic equation can’t have infinitely many solutions.' };
      return { prompt: `How many distinct real solutions does ${poly([a, b, c])} = 0 have?`, answer: labels[kind],
        wrong: Object.keys(labels).filter(k => k !== kind).map(k => [labels[k], `${why[k]} Here b² − 4ac = ${D}.`]),
        hint: 'Compute the discriminant b² − 4ac.', explanation: `b² − 4ac = ${paren(b)}² − 4(${a})(${paren(c)}) = ${D}, which is ${D > 0 ? 'positive, so there are two real solutions' : D === 0 ? 'zero, so there is exactly one real solution' : 'negative, so there are no real solutions'}.` };
    }],
    ['Quadratics with one solution', 'advanced', 'A quadratic x² + bx + c = 0 has exactly one solution when b² − 4c = 0, that is, when c = (b/2)².', () => {
      const h = int(1, 12) * pick([1, -1]), b = 2 * h;
      return { prompt: `For what value of c does x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + c = 0 have exactly one real solution?`, answer: h * h,
        wrong: [[Math.abs(h), `That’s b/2. Square it: (${Math.abs(b)}/2)² = ${h * h}.`], [b * b, `That’s b². One solution needs b² − 4c = 0, so c = b²/4.`], [b * b / 2, 'Divide b² by 4, not 2.']],
        hint: 'Set the discriminant b² − 4c equal to 0.', explanation: `${b * b} − 4c = 0, so c = ${b * b} ÷ 4 = ${h * h}. Then the equation is (x${term(h)})² = 0.` };
    }],
    ['Factoring quadratics', 'medium', 'Factor check: (ux + v) is a factor of a polynomial exactly when the polynomial equals 0 at x = −v/u.', () => {
      const u = pick([1, 1, 2, 3]), v = int(-9, 9), w = int(-9, 9); if (!v || !w || gcd(u, Math.abs(v)) !== 1) return null;
      const A = u, B = u * w + v, C = v * w, P = x => A * x * x + B * x + C; // (ux + v)(x + w)
      const isFactor = (s, t) => (s === 1 ? P(-t) === 0 : A * t * t - B * t * s + C * s * s === 0);
      const cands = [[u, -v, 'Sign slip: check by setting the factor to 0 and substituting.'], [u, w, `That pairs ${u}x with the wrong constant. Multiply it out to check.`], [1, v * w, `${C} is the product of the constants, not a factor’s constant.`], [u, v + w, 'Factors don’t come from adding the constants. Multiply out to check.'], [1, -w, 'Sign slip: check by setting the factor to 0 and substituting.']]
        .filter(([s, t]) => t && !isFactor(s, t) && !(s === u && t === v)).map(([s, t, why]) => [factor(s, t), why]);
      return { prompt: `Which expression is a factor of ${poly([A, B, C])}?`, answer: factor(u, v), wrong: cands,
        hint: u === 1 ? `Find two numbers that multiply to ${C} and add to ${B}.` : `Try factoring as (${u}x + ?)(x + ?), then multiply out to check.`,
        explanation: `${poly([A, B, C])} = (${factor(u, v)})(${factor(1, w)}), so ${factor(u, v)} is a factor.` };
    }],
    ['Polynomial remainder theorem', 'advanced', 'Remainder theorem: when p(x) is divided by x − k, the remainder is p(k).', () => {
      const a = int(-5, 5), b = int(-8, 8), c = int(-12, 12), k = int(-3, 4); if (!k || k === 1) return null;
      const p = x => x ** 3 + a * x * x + b * x + c, r = p(k);
      return { prompt: `What is the remainder when p(x) = ${poly([1, a, b, c])} is divided by x${term(-k)}?`, answer: r,
        wrong: [[p(-k), `That’s p(${-k}). Dividing by x${term(-k)} means evaluating at x = ${k}.`], [c, `${c} is p(0), the constant term.`], [-r, SIGN]],
        hint: `Evaluate p(${k}).`, explanation: `p(${k}) = ${[k ** 3, a * k * k, b * k, c].filter(Boolean).map((v, i) => (i ? ` ${v < 0 ? '−' : '+'} ${Math.abs(v)}` : `${v}`)).join('')} = ${r}.` };
    }],
    ['Rational exponents', 'medium', 'Rational exponent: b^(m/n) = (ⁿ√b)^m. Take the nth root, then raise it to the mth power.', () => {
      const r = int(2, 5), n = pick([2, 3, 4]), m = int(1, n + 2); if (m === n || gcd(m, n) !== 1) return null;
      const base = r ** n, ans = r ** m; if (base > 700 || ans > 1500) return null;
      return { prompt: `What is the value of ${base}^(${m}/${n})?`, answer: ans,
        wrong: [[r, `${r} is the ${n === 2 ? 'square' : n === 3 ? 'cube' : 'fourth'} root of ${base}. Now raise it to the power ${m}.`], [(base * m) / n % 1 ? ans * r : (base * m) / n, `The exponent isn’t a multiplier: ${base}^(${m}/${n}) is not ${base} × ${m}/${n}.`], [r ** (m + 1), SLIP]],
        hint: `Find the ${n === 2 ? 'square' : n === 3 ? 'cube' : 'fourth'} root of ${base} first.`, explanation: `${n === 2 ? '√' : n === 3 ? '∛' : '∜'}${base} = ${r}${m === 1 ? '' : `, and ${r}^${m} = ${ans}`}.` };
    }],
    ['Exponential percent change', 'medium', 'Growth factor: in a(1 + r)^t the amount grows by r × 100% per period; in a(1 − r)^t it shrinks by r × 100% per period.', () => {
      const ctx = pick([['The value V, in dollars, of a used car t years after purchase', 'decay', 'V', 'year'], ['The number of members N of an online chess club t months after it opened', 'growth', 'N', 'month'], ['The population P of a town t years after 2020', 'growth', 'P', 'year'], ['The mass M, in milligrams, of a medicine remaining in a patient’s body t hours after a dose', 'decay', 'M', 'hour'], ['The number of downloads D of a podcast episode t weeks after release', 'growth', 'D', 'week'], ['The number of working light bulbs B in a large display t years after installation', 'decay', 'B', 'year']]);
      const p = pick([2, 3, 4, 5, 6, 8, 12, 15, 20, 25, 30]), up = ctx[1] === 'growth', f = up ? (100 + p) / 100 : (100 - p) / 100, a = pick([120, 450, 800, 2500, 9000, 18000]);
      const [, , v, per] = ctx;
      return { prompt: `${ctx[0]} is modeled by ${v} = ${a}(${f})^t. Which statement best describes how ${v} changes?`, answer: `It ${up ? 'increases' : 'decreases'} by ${p}% each ${per}`,
        wrong: [[`It ${up ? 'decreases' : 'increases'} by ${p}% each ${per}`, `A factor ${up ? 'greater' : 'less'} than 1 means the amount ${up ? 'grows' : 'shrinks'}.`], [`It ${up ? 'increases' : 'decreases'} by ${up ? 100 + p : 100 - p}% each ${per}`, `${f} is the factor that remains each ${per}. The change is ${up ? `${f} − 1` : `1 − ${f}`} = ${p / 100}, or ${p}%.`], [`It ${up ? 'increases' : 'decreases'} by ${a * p / 100} each ${per}`, 'Exponential change is a percent of the current amount, not a fixed number each period.']],
        hint: `Compare ${f} with 1.`, explanation: `${f} = 1 ${up ? '+' : '−'} ${p / 100}, so each ${per} ${v} is multiplied by ${f}: a ${p}% ${up ? 'increase' : 'decrease'}.` };
    }],
    ['Exponential functions from values', 'advanced', 'Exponential function f(x) = a·bˣ: consecutive outputs have the same ratio b, so divide one value by the previous one to find b.', () => {
      const a = int(2, 9), b = pick([2, 3, 4, 5]), k = int(3, 4), f = x => a * b ** x; if (f(k) > 9000) return null;
      return { prompt: `For the exponential function f(x) = a·bˣ, f(1) = ${f(1)} and f(2) = ${f(2)}. What is the value of f(${k})?`, answer: f(k),
        wrong: [[f(2) + (k - 2) * (f(2) - f(1)), `That continues the pattern by adding ${f(2) - f(1)} each time, which is linear. Exponential functions multiply by the same ratio.`], [f(2) * b * (k - 2) === f(k) ? f(k - 1) : f(2) * b * (k - 2), `Multiply by ${b} once for each step from 2 to ${k}: ${k - 2} times.`], [f(k - 1), `That’s f(${k - 1}). Multiply by ${b} once more.`]],
        hint: `Find the ratio f(2) ÷ f(1).`, explanation: `b = ${f(2)} ÷ ${f(1)} = ${b} and a = ${f(1)} ÷ ${b} = ${a}, so f(${k}) = ${a}·${b}^${k} = ${f(k)}.` };
    }],
    ['Nonlinear systems', 'advanced', 'To solve a line-and-parabola system, set the two expressions for y equal and solve the quadratic.', () => {
      const r = int(-6, 6), s = int(-6, 6), m = int(-4, 4), d = int(-9, 9); if (r === s) return null;
      const b = m - (r + s), c = d + r * s, big = Math.max(r, s), small = Math.min(r, s);
      return { prompt: `The graphs of y = ${poly([1, b, c])} and y = ${m ? lin(m, d) : d} intersect at two points. What is the greater of the two x-coordinates?`, answer: big,
        wrong: [[small, 'That’s the smaller x-coordinate.'], [m * big + d, `That’s the y-coordinate of the intersection point at x = ${big}.`], [-big, SIGN]],
        hint: 'Set the right-hand sides equal and bring everything to one side.', explanation: `${poly([1, b, c])} = ${m ? lin(m, d) : d} gives ${poly([1, -(r + s), r * s])} = 0, which factors as ${[r, s].map(v => (v ? `(x${term(-v)})` : 'x')).join('')} = 0. The x-coordinates are ${small} and ${big}.` };
    }],
    ['Polynomial operations', 'medium', 'Multiplying binomials: (ax + b)(cx + d) = acx² + (ad + bc)x + bd.', () => {
      if (pick(['product', 'difference']) === 'product') {
        const a = int(1, 5), b = int(-9, 9), c = int(2, 6), d = int(-9, 9); if (!b || !d || a * d + b * c === 0) return null;
        const k = a * d + b * c;
        return { prompt: `The expression (${factor(a, b)})(${factor(c, d)}) is equivalent to px² + kx + q. What is the value of k?`, answer: k,
          wrong: [[b * d, `${b * d} is q, the product of the constants.`], [a * c, `${a * c} is p, the x² coefficient.`], [b + d, 'Multiply each constant by the other binomial’s x-coefficient before adding: ad + bc.']],
          hint: 'Find the two x-terms when you multiply out and add them.', explanation: `The x-terms come from ${a} × ${paren(d)} = ${a * d} and ${paren(b)} × ${c} = ${b * c}, so k = ${a * d}${term(b * c)} = ${k}.` };
      }
      const [a, b, c, d, e, f] = [int(2, 9), int(-9, 9), int(-9, 9), int(1, 8), int(-9, 9), int(-9, 9)]; if (b === e || !e) return null;
      return { prompt: `(${poly([a, b, c])}) − (${poly([d, e, f])}) is equivalent to px² + kx + q. What is the value of k?`, answer: b - e,
        wrong: [[b + e, 'Subtracting a polynomial subtracts every term, so subtract the x-coefficients.'], [e - b, 'You subtracted in the wrong order: first minus second.'], [a - d, `${a - d} is p, the x² coefficient.`]],
        hint: 'Distribute the minus sign to every term of the second polynomial.', explanation: `The x-terms are ${b}x − (${e}x) = ${b - e}x, so k = ${b - e}.` };
    }],
    ['Completing the square', 'advanced', 'Completing the square: x² + 2hx + c = (x + h)² + (c − h²).', () => {
      const h = int(-9, 9), c = int(-20, 30); if (!h) return null;
      const k = c - h * h;
      return { prompt: `The expression ${poly([1, 2 * h, c])} can be written as (x${term(h)})² + k. What is the value of k?`, answer: k,
        wrong: [[c + h * h, `(x${term(h)})² already includes +${h * h}, so subtract it: k = ${c} − ${h * h}.`], [c - 2 * h, `Subtract h² = ${h * h}, not 2h.`], [h * h, `${h * h} is h², the number added inside the square.`]],
        hint: `Expand (x${term(h)})² and compare constants.`, explanation: `(x${term(h)})² = ${poly([1, 2 * h, h * h])}, so k = ${c} − ${h * h} = ${k}.` };
    }],
    ['Rational expressions', 'medium', 'Simplifying a rational expression: factor the numerator and cancel a factor it shares with the denominator.', () => {
      const r = int(-9, 9), s = int(-9, 9); if (!r || !s || r === s || r === -s) return null;
      return { prompt: `For x ≠ ${-r}, which expression is equivalent to (${poly([1, r + s, r * s])}) / (x${term(r)})?`, answer: `x${term(s)}`,
        wrong: [[`x${term(r)}`, `That’s the denominator, which cancels.`], [`x${term(-s)}`, SIGN], [`x${term(r * s)}`, 'You can’t cancel terms that are added. Factor the numerator first.']],
        hint: `Factor the numerator: find two numbers that multiply to ${r * s} and add to ${r + s}.`, explanation: `${poly([1, r + s, r * s])} = (x${term(r)})(x${term(s)}), and the (x${term(r)}) cancels, leaving x${term(s)}.` };
    }],
    ['Function transformations', 'medium', 'Shifts: f(x − p) moves a graph p units right, and adding q outside moves it q units up.', () => {
      const h = int(-6, 6), k = int(-6, 6), p = int(-5, 5), q = int(-5, 5); if (!p || !q || p === q) return null;
      return { prompt: `The graph of y = f(x) has its vertex at (${h}, ${k}). The function g is defined by g(x) = f(x${term(-p)})${term(q)}. What is the vertex of the graph of y = g(x)?`, answer: point(h + p, k + q),
        wrong: [[point(h - p, k + q), `f(x${term(-p)}) shifts the graph ${Math.abs(p)} unit${Math.abs(p) === 1 ? '' : 's'} ${p > 0 ? 'right' : 'left'}, the opposite of what the sign inside suggests.`], [point(h + p, k - q), `Adding ${q} outside moves the graph ${q > 0 ? 'up' : 'down'}, so add ${q} to the y-coordinate.`], [point(h + q, k + p), 'The inside change moves x and the outside change moves y. You swapped them.']],
        hint: 'Inside changes move the graph left or right (opposite sign); outside changes move it up or down.', explanation: `x moves by ${p} and y by ${q}: (${h} + ${paren(p)}, ${k} + ${paren(q)}) = ${point(h + p, k + q)}.` };
    }],
    ['Exponential equations', 'medium', 'Equal powers of the same base: if bᵐ = bⁿ, then m = n.', () => {
      const base = pick([2, 2, 3, 3, 5]), e = int(2, base === 2 ? 9 : base === 3 ? 6 : 4), a = int(1, 3), x = int(-3, 6), c = e - a * x; if (!c && a === 1) return null;
      const N = base ** e, wx = (N / base - c) / a;
      return { prompt: `If ${base}^(${lin(a, c)}) = ${N}, what is the value of x?`, answer: x,
        wrong: [[e, `${e} is the whole exponent ${lin(a, c)}. Solve ${lin(a, c)} = ${e} for x.`], [Number.isInteger(wx) && wx !== x ? wx : x + 2, `Rewrite ${N} as a power of ${base} instead of dividing it by ${base}.`], [-x, SIGN]],
        hint: `Write ${N} as a power of ${base}.`, explanation: `${N} = ${base}^${e}, so ${lin(a, c)} = ${e} and x = ${x}.` };
    }],
    ['Quadratic models', 'advanced', 'Area problems: write width × length = area, move everything to one side and factor; a length can’t be negative.', () => {
      const ctx = pick([['A rectangular garden', 'feet', 'square feet'], ['A rectangular poster', 'inches', 'square inches'], ['A rectangular patio', 'meters', 'square meters'], ['A rectangular solar panel', 'decimeters', 'square decimeters']]);
      const w = int(3, 20), d = int(2, 12), A = w * (w + d);
      return { prompt: `${ctx[0]} is ${d} ${ctx[1]} longer than it is wide, and its area is ${A} ${ctx[2]}. What is its width, in ${ctx[1]}?`, answer: w,
        wrong: [[w + d, `That’s the length. The width is ${d} ${ctx[1]} less.`], [-(w + d), 'That’s the negative solution of the equation, which can’t be a width.'], [Math.round(A / d), `Area is width × length, not width × ${d}.`]],
        hint: `Let the width be w. Then w(w + ${d}) = ${A}.`, explanation: `w² + ${d}w − ${A} = 0 factors as (w − ${w})(w + ${w + d}) = 0. The positive solution is w = ${w}.` };
    }],
    ['Evaluating nonlinear functions', 'foundation', 'Order of operations: square the input (including its sign) before multiplying by the coefficient.', () => {
      const a = int(2, 5), b = int(-9, 9), c = int(-12, 12), k = int(-5, -1);
      const v = a * k * k + b * k + c;
      return { prompt: `If f(x) = ${poly([a, b, c])}, what is the value of f(${k})?`, answer: v,
        wrong: [[(a * k) ** 2 + b * k + c, `Only x is squared, not ${a}x: compute ${a}(${paren(k)})², not (${a} × ${paren(k)})².`], [-a * k * k + b * k + c, `(${paren(k)})² is positive: ${k * k}.`], [a * k * k - b * k + c, `Sign slip on the middle term: ${b}(${paren(k)}) = ${b * k}.`]],
        hint: `Substitute x = ${k}, using parentheses around −${-k}.`, explanation: `f(${k}) = ${a}(${k * k})${term(b * k)}${term(c)} = ${v}.` };
    }]
  ]
};

const SPR3 = {
  algebra: T3.algebra.filter(([skill]) => !['Number of solutions', 'Interpreting linear models', 'Systems of inequalities', 'Solving for a variable in a formula'].includes(skill)),
  advanced: T3.advanced.filter(([skill]) => !['Number of real solutions', 'Factoring quadratics', 'Exponential percent change', 'Rational expressions', 'Function transformations'].includes(skill))
};
const third = [
  ...build('algebra', 'g3-alg', { templates: T3.algebra, total: 105, keys, keyOf }),
  ...build('advanced', 'g3-adv', { templates: T3.advanced, total: 86, keys, keyOf }),
  ...buildSpr('algebra', 'spr3-alg', 35, keys, SPR3.algebra),
  ...buildSpr('advanced', 'spr3-adv', 28, keys, SPR3.advanced)
];
const final = [...all, ...third];
assert.equal(final.length, 1000 - 166);
assert.equal(new Set(final.map(q => q.id)).size, final.length);
assert.equal(new Set(final.map(keyOf)).size, final.length);
for (const q of third) {
  assert.ok(q.rule && q.hint && q.explanation, q.id);
  assert.ok(!/NaN|undefined|Infinity|\[object/.test(JSON.stringify(q)), q.id);
  if (q.format === 'spr') {
    assert.ok(sameExact(toExact(q.answer), q.exact), q.id);
    assert.ok(q.traps.every(trap => !sameExact(toExact(trap.value), q.exact) && trap.why.length > 10), q.id);
  } else {
    assert.equal(new Set(q.options).size, 4, q.id);
    q.mistakes.forEach((why, i) => assert.ok(i === q.answer ? why === null : typeof why === 'string' && why.length > 10, q.id));
  }
}

const url = new URL('../app/questions-extra.js', import.meta.url);
writeFileSync(url, `// Generated by tools/generate-questions.mjs. Do not edit by hand; edit the templates and re-run.\nwindow.ORBIT_EXTRA_QUESTIONS = ${JSON.stringify(final)};\n`);
console.log(`Wrote ${final.length} questions (${third.length} in the third pass: ${third.filter(q => q.format !== 'spr').length} multiple choice, ${third.filter(q => q.format === 'spr').length} grid-in) to ${url.pathname}`);

