'use strict';

const LEGACY_STORAGE_KEY = 'orbitSatMathV1';
const USERS_KEY = 'orbitSatMathUsers';
const SESSION_KEY = 'orbitSatMathCurrentUser';
const stateKey = id => `orbitSatMathV1:${id}`;

const MATH_DOMAINS = {
  algebra: { name: 'Algebra', short: 'Linear equations & functions', symbol: 'x', weight: 35 },
  advanced: { name: 'Advanced Math', short: 'Quadratics & nonlinear math', symbol: 'x²', weight: 35 },
  data: { name: 'Problem-Solving & Data', short: 'Rates, ratios & statistics', symbol: '%', weight: 15 },
  geometry: { name: 'Geometry & Trigonometry', short: 'Shapes, circles & triangles', symbol: '△', weight: 15 }
};

// These are original practice questions aligned to publicly described SAT Math skills.
// They are not copied from or endorsed by College Board.
const MATH_BANK = [
  {
    id: 'alg-01', domain: 'algebra', skill: 'Linear equations in one variable', difficulty: 'foundation', diagnostic: true,
    prompt: 'If 5x − 7 = 3x + 9, what is the value of x?',
    options: ['1', '4', '8', '16'], answer: 2,
    hint: 'Move both x terms to one side and both constants to the other.',
    explanation: 'Subtract 3x from both sides: 2x − 7 = 9. Add 7: 2x = 16, so x = 8.'
  },
  {
    id: 'alg-02', domain: 'algebra', skill: 'Slope and linear functions', difficulty: 'medium', diagnostic: true,
    prompt: 'A line passes through (2, 5) and (6, 17). Which equation represents the line?',
    options: ['y = 2x + 1', 'y = 3x − 1', 'y = 3x + 1', 'y = 4x − 3'], answer: 1,
    hint: 'First calculate slope using change in y divided by change in x.',
    explanation: 'The slope is (17 − 5)/(6 − 2) = 3. Using (2, 5): 5 = 3(2) + b, so b = −1. Therefore y = 3x − 1.'
  },
  {
    id: 'alg-03', domain: 'algebra', skill: 'Systems of equations', difficulty: 'medium',
    prompt: 'At a school play, adult tickets cost $12 and student tickets cost $7. A total of 85 tickets brought in $770. How many student tickets were sold?',
    options: ['35', '45', '50', '65'], answer: 2,
    hint: 'Let a + s = 85 and 12a + 7s = 770. Substitute a = 85 − s.',
    explanation: 'Substitute a = 85 − s: 12(85 − s) + 7s = 770. Then 1,020 − 5s = 770, so s = 50.'
  },
  {
    id: 'alg-04', domain: 'algebra', skill: 'Linear inequalities', difficulty: 'foundation',
    prompt: 'A streaming plan costs $18 per month plus $3 per movie. If Maya can spend at most $42, what is the greatest number of movies she can rent?',
    options: ['6', '8', '10', '14'], answer: 1,
    hint: 'Translate “at most” into the inequality 18 + 3m ≤ 42.',
    explanation: '18 + 3m ≤ 42 gives 3m ≤ 24, so m ≤ 8. The greatest whole number is 8.'
  },
  {
    id: 'alg-05', domain: 'algebra', skill: 'Interpreting linear models', difficulty: 'advanced',
    prompt: 'While Priya streams a video, her phone’s battery level, in percent, is modeled by B(m) = 92 − 0.8m, where m is the number of minutes she has been streaming. What does 0.8 represent?',
    options: ['The battery starts at 0.8%', 'The battery gains 0.8 percentage points per minute', 'The battery loses 0.8 percentage points per minute', 'The battery runs out after 0.8 minutes'], answer: 2,
    hint: 'The coefficient of m is the rate of change. Pay attention to its sign.',
    explanation: 'The coefficient of m is −0.8, so the battery level drops by 0.8 percentage points for each minute of streaming. 92 is the starting level, not 0.8.'
  },
  {
    id: 'adv-01', domain: 'advanced', skill: 'Quadratic equations', difficulty: 'foundation', diagnostic: true,
    prompt: 'Which values of x satisfy x² − 7x + 12 = 0?',
    options: ['−3 and −4', '3 and 4', '2 and 6', '−2 and −6'], answer: 1,
    hint: 'Find two numbers whose product is 12 and whose sum is −7 in the factored expression.',
    explanation: 'x² − 7x + 12 = (x − 3)(x − 4). Each factor can equal zero, giving x = 3 or x = 4.'
  },
  {
    id: 'adv-02', domain: 'advanced', skill: 'Exponential growth', difficulty: 'medium', diagnostic: true,
    prompt: 'A post had 200 shares at noon, and its number of shares triples every 4 hours. Which expression gives the number of shares h hours after noon?',
    options: ['200(3)⁴ʰ', '200(3)ʰ⁄⁴', '200 + 3h/4', '200(4)ʰ⁄³'], answer: 1,
    hint: 'The exponent counts the number of 4-hour tripling periods.',
    explanation: 'After h hours, h/4 tripling periods have passed. The exponential model is 200(3)^(h/4).'
  },
  {
    id: 'adv-03', domain: 'advanced', skill: 'Equivalent expressions', difficulty: 'medium',
    prompt: 'Which expression is equivalent to (x² − 9)/(x − 3) for x ≠ 3?',
    options: ['x − 3', 'x + 3', 'x² + 3', '1'], answer: 1,
    hint: 'Factor the numerator as a difference of squares.',
    explanation: 'x² − 9 = (x − 3)(x + 3). Canceling x − 3, which is allowed because x ≠ 3, leaves x + 3.'
  },
  {
    id: 'adv-04', domain: 'advanced', skill: 'Vertex form', difficulty: 'advanced',
    prompt: 'The function g(x) = −2(x − 5)² + 18 models the height of an object. What is the maximum value of g(x)?',
    options: ['2', '5', '18', '23'], answer: 2,
    hint: 'This is vertex form. Because the squared term has a negative coefficient, the vertex is a maximum.',
    explanation: 'The vertex is (5, 18). Since the parabola opens downward, its maximum value is 18.'
  },
  {
    id: 'adv-05', domain: 'advanced', skill: 'Radical equations', difficulty: 'advanced',
    prompt: 'If √(x + 5) = x − 1, which value of x is a solution?',
    options: ['−1', '1', '4', '6'], answer: 2,
    hint: 'A square root is nonnegative. Test the choices in the original equation, not only a squared version.',
    explanation: 'For x = 4, √(4 + 5) = 3 and 4 − 1 = 3. The two sides are equal, so 4 is a solution.'
  },
  {
    id: 'data-01', domain: 'data', skill: 'Percent change', difficulty: 'foundation', diagnostic: true,
    prompt: 'A jacket originally priced at $80 is discounted by 25%. What is the sale price?',
    options: ['$20', '$55', '$60', '$75'], answer: 2,
    hint: 'A 25% discount means the buyer pays 75% of the original price.',
    explanation: 'The sale price is 0.75 × $80 = $60.'
  },
  {
    id: 'data-02', domain: 'data', skill: 'Ratios and units', difficulty: 'medium', diagnostic: true,
    prompt: 'A car travels 180 miles using 6 gallons of fuel. At the same rate, how many gallons are needed to travel 255 miles?',
    options: ['7.5', '8', '8.5', '9'], answer: 2,
    hint: 'First find miles per gallon, then divide 255 by that rate.',
    explanation: 'The car travels 180/6 = 30 miles per gallon. It needs 255/30 = 8.5 gallons.'
  },
  {
    id: 'data-03', domain: 'data', skill: 'Mean and totals', difficulty: 'medium',
    prompt: 'The mean of five numbers is 18. Four of the numbers are 12, 15, 20, and 24. What is the fifth number?',
    options: ['17', '18', '19', '21'], answer: 2,
    hint: 'The five numbers must have a total of 5 × 18.',
    explanation: 'The total is 90. The four known numbers total 71, so the fifth number is 90 − 71 = 19.'
  },
  {
    id: 'data-04', domain: 'data', skill: 'Probability', difficulty: 'advanced',
    prompt: 'A playlist has 9 pop songs, 6 rock songs, and 5 jazz songs. The app plays one song chosen at random. What is the probability that the song is not rock?',
    options: ['3/10', '1/2', '7/10', '4/5'], answer: 2,
    hint: 'Count the songs that are pop or jazz, then divide by the total number of songs.',
    explanation: 'There are 9 + 5 = 14 songs that are not rock out of 20 songs, so the probability is 14/20 = 7/10.'
  },
  {
    id: 'data-05', domain: 'data', skill: 'Scatterplots and models', difficulty: 'advanced',
    prompt: 'A line of best fit predicts y = 4.2x + 11. If the observed y-value when x = 10 is 49, what is the residual?',
    options: ['−4', '−2', '2', '4'], answer: 0,
    hint: 'Residual = observed value − predicted value.',
    explanation: 'The predicted value is 4.2(10) + 11 = 53. The residual is 49 − 53 = −4.'
  },
  {
    id: 'geo-01', domain: 'geometry', skill: 'Triangle area', difficulty: 'foundation', diagnostic: true,
    prompt: 'A triangle has a base of 12 centimeters and a height of 7 centimeters. What is its area in square centimeters?',
    options: ['19', '42', '84', '168'], answer: 1,
    hint: 'The area of a triangle is one-half times base times height.',
    explanation: 'Area = (1/2)(12)(7) = 42 square centimeters.'
  },
  {
    id: 'geo-02', domain: 'geometry', skill: 'Circles', difficulty: 'medium', diagnostic: true,
    prompt: 'A circle has circumference 18π. What is its radius?',
    options: ['4.5', '9', '18', '36'], answer: 1,
    hint: 'Use C = 2πr and solve for r.',
    explanation: '18π = 2πr. Dividing by 2π gives r = 9.'
  },
  {
    id: 'geo-03', domain: 'geometry', skill: 'Right triangles', difficulty: 'medium',
    prompt: 'A right triangle has legs of length 9 and 12. What is the length of its hypotenuse?',
    options: ['13', '15', '18', '21'], answer: 1,
    hint: 'Apply a² + b² = c².',
    explanation: '9² + 12² = 81 + 144 = 225. The square root of 225 is 15.'
  },
  {
    id: 'geo-04', domain: 'geometry', skill: 'Angle relationships', difficulty: 'advanced',
    prompt: 'Two parallel lines are cut by a transversal. One acute angle measures (3x + 8)°. One obtuse angle measures (7x − 8)°. What is x?',
    options: ['12', '16', '18', '22'], answer: 2,
    hint: 'An acute angle and an obtuse angle formed by the transversal are supplementary.',
    explanation: '(3x + 8) + (7x − 8) = 180, so 10x = 180 and x = 18.'
  },
  {
    id: 'geo-05', domain: 'geometry', skill: 'Right triangle trigonometry', difficulty: 'advanced',
    prompt: 'In a right triangle, sin θ = 3/5. If the side opposite θ has length 12, what is the length of the hypotenuse?',
    options: ['15', '18', '20', '24'], answer: 2,
    hint: 'sin θ = opposite/hypotenuse. Set 3/5 = 12/h.',
    explanation: '3/5 = 12/h. Cross-multiplying gives 3h = 60, so h = 20.'
  },

  {
    id: 'alg-06', domain: 'algebra', skill: 'Systems of equations', difficulty: 'foundation', diagnostic: true,
    prompt: 'If 2x + y = 11 and x − y = 1, what is the value of x?', options: ['2', '3', '4', '5'], answer: 2,
    hint: 'Add the equations to eliminate y.', explanation: 'Adding gives 3x = 12, so x = 4.'
  },
  {
    id: 'alg-07', domain: 'algebra', skill: 'Function notation', difficulty: 'medium',
    prompt: 'If f(x) = 4x − 3 and f(k) = 21, what is k?', options: ['4', '5', '6', '7'], answer: 2,
    hint: 'Replace x with k and solve 4k − 3 = 21.', explanation: '4k − 3 = 21 gives 4k = 24, so k = 6.'
  },
  {
    id: 'alg-08', domain: 'algebra', skill: 'Linear equations in context', difficulty: 'medium',
    prompt: 'A photographer charges a $60 booking fee plus $45 for each hour of shooting. A client’s bill was $285. How many hours did the photographer shoot?', options: ['4', '5', '6', '7'], answer: 1,
    hint: 'Subtract the booking fee, then divide by the hourly rate.', explanation: '(285 − 60) / 45 = 225 / 45 = 5 hours.'
  },
  {
    id: 'alg-09', domain: 'algebra', skill: 'Inequalities in context', difficulty: 'medium',
    prompt: 'A student has $90 and spends $12 on each museum ticket. What is the greatest number of tickets the student can buy while keeping at least $6?', options: ['6', '7', '8', '9'], answer: 1,
    hint: '12t + 6 ≤ 90.', explanation: '12t ≤ 84, so t ≤ 7.'
  },
  {
    id: 'alg-10', domain: 'algebra', skill: 'Linear models', difficulty: 'advanced',
    prompt: 'A line has y-intercept 14 and passes through (4, 26). What is its slope?', options: ['2', '3', '4', '6'], answer: 1,
    hint: 'Use 26 = 4m + 14.', explanation: '12 = 4m, so m = 3.'
  },
  {
    id: 'alg-11', domain: 'algebra', skill: 'Equivalent linear expressions', difficulty: 'advanced',
    prompt: 'Which expression is equivalent to 3(2x − 5) − 2(x + 4)?', options: ['4x − 7', '4x − 23', '8x − 7', '8x − 23'], answer: 1,
    hint: 'Distribute before combining like terms.', explanation: '6x − 15 − 2x − 8 = 4x − 23.'
  },
  {
    id: 'adv-06', domain: 'advanced', skill: 'Quadratic factors', difficulty: 'foundation', diagnostic: true,
    prompt: 'If x² + 2x − 15 = 0, which could be a value of x?', options: ['−6', '−5', '2', '5'], answer: 1,
    hint: 'Factor using two numbers with product −15 and sum 2.', explanation: '(x + 5)(x − 3) = 0, so x = −5 or 3.'
  },
  {
    id: 'adv-07', domain: 'advanced', skill: 'Quadratic vertex', difficulty: 'medium',
    prompt: 'What is the x-coordinate of the vertex of y = x² − 8x + 11?', options: ['−8', '−4', '4', '8'], answer: 2,
    hint: 'For ax² + bx + c, the vertex x-coordinate is −b/(2a).', explanation: '−(−8)/(2) = 4.'
  },
  {
    id: 'adv-08', domain: 'advanced', skill: 'Exponential decay', difficulty: 'medium',
    prompt: 'A $1,200 laptop loses 20% of its value each year. Which expression gives its value after t years?', options: ['1200(0.2)^t', '1200(0.8)^t', '1200 − 0.8t', '1200(1.2)^t'], answer: 1,
    hint: 'After losing 20%, 80% remains each year.', explanation: 'The value is multiplied by 0.8 each year: 1200(0.8)^t.'
  },
  {
    id: 'adv-09', domain: 'advanced', skill: 'Polynomial zeros', difficulty: 'medium',
    prompt: 'If p(x) = (x − 2)(x + 6), what is p(2)?', options: ['−12', '0', '4', '16'], answer: 1,
    hint: 'One factor becomes zero when x = 2.', explanation: 'p(2) = (2 − 2)(2 + 6) = 0.'
  },
  {
    id: 'adv-10', domain: 'advanced', skill: 'Rational equations', difficulty: 'advanced',
    prompt: 'If 1/x + 1/3 = 1/2, what is x?', options: ['2', '3', '6', '9'], answer: 2,
    hint: 'Subtract 1/3 from both sides, then take the reciprocal.', explanation: '1/x = 1/6, so x = 6.'
  },
  {
    id: 'adv-11', domain: 'advanced', skill: 'Radical expressions', difficulty: 'advanced',
    prompt: 'What is the simplified value of √50 − √8?', options: ['√42', '2√2', '3√2', '7√2'], answer: 2,
    hint: 'Rewrite √50 as 5√2 and √8 as 2√2.', explanation: '5√2 − 2√2 = 3√2.'
  },
  {
    id: 'adv-12', domain: 'advanced', skill: 'Equivalent nonlinear expressions', difficulty: 'advanced',
    prompt: 'Which expression is equivalent to (x + 4)² − 16?', options: ['x² + 4x', 'x² + 8x', 'x² + 8x + 16', 'x² + 16'], answer: 1,
    hint: 'Expand the square, then subtract 16.', explanation: 'x² + 8x + 16 − 16 = x² + 8x.'
  },
  {
    id: 'adv-13', domain: 'advanced', skill: 'Systems with nonlinear equations', difficulty: 'advanced',
    prompt: 'If y = x² and y = 9, which positive value of x satisfies both equations?', options: ['1', '3', '6', '9'], answer: 1,
    hint: 'Set x² equal to 9, then choose the positive solution.', explanation: 'x² = 9, so x = 3 or −3; the positive value is 3.'
  },
  {
    id: 'adv-14', domain: 'advanced', skill: 'Function composition', difficulty: 'advanced',
    prompt: 'If f(x) = x + 2 and g(x) = 3x, what is f(g(4))?', options: ['12', '14', '18', '20'], answer: 1,
    hint: 'Evaluate g(4) first, then put that result into f.', explanation: 'g(4) = 12 and f(12) = 14.'
  },
  {
    id: 'geo-06', domain: 'geometry', skill: 'Circle area', difficulty: 'foundation',
    prompt: 'A circle has radius 6. What is its area in terms of π?', options: ['6π', '12π', '18π', '36π'], answer: 3,
    hint: 'Use A = πr².', explanation: 'A = π(6²) = 36π.'
  },
  {
    id: 'geo-16', domain: 'geometry', skill: 'Right triangles', difficulty: 'foundation',
    prompt: 'A right triangle has legs 5 and 12. What is the hypotenuse?', options: ['11', '13', '15', '17'], answer: 1,
    hint: 'Recognize the 5-12-13 Pythagorean triple.', explanation: '5² + 12² = 169, so the hypotenuse is 13.'
  },
  {
    id: 'geo-07', domain: 'geometry', skill: 'Similar triangles', difficulty: 'medium',
    prompt: 'Two similar triangles have corresponding side lengths 8 and 12. If the shorter triangle has perimeter 30, what is the perimeter of the larger triangle?', options: ['36', '40', '45', '48'], answer: 2,
    hint: 'The scale factor is 12/8.', explanation: '30 × 12/8 = 45.'
  },
  {
    id: 'geo-08', domain: 'geometry', skill: 'Volume', difficulty: 'medium',
    prompt: 'A rectangular prism measures 3 by 5 by 8. What is its volume?', options: ['16', '40', '120', '240'], answer: 2,
    hint: 'Multiply length, width, and height.', explanation: '3 × 5 × 8 = 120.'
  },
  {
    id: 'geo-09', domain: 'geometry', skill: 'Angles', difficulty: 'medium',
    prompt: 'The angles of a triangle are x°, 2x°, and 3x°. What is the measure of the largest angle?', options: ['30°', '60°', '90°', '120°'], answer: 2,
    hint: 'The angles of a triangle sum to 180°.', explanation: '6x = 180, so x = 30 and the largest angle is 90°.'
  },
  {
    id: 'geo-10', domain: 'geometry', skill: 'Coordinate geometry', difficulty: 'advanced',
    prompt: 'What is the distance between (1, 2) and (7, 10)?', options: ['8', '10', '12', '14'], answer: 1,
    hint: 'Use the distance formula with differences 6 and 8.', explanation: '√(6² + 8²) = √100 = 10.'
  },
  {
    id: 'geo-11', domain: 'geometry', skill: 'Circle equations', difficulty: 'advanced',
    prompt: 'A circle centered at (2, −3) has radius 4. Which is its equation?', options: ['(x + 2)² + (y − 3)² = 4', '(x − 2)² + (y + 3)² = 16', '(x − 2)² + (y − 3)² = 4', '(x + 2)² + (y + 3)² = 16'], answer: 1,
    hint: 'Use (x − h)² + (y − k)² = r².', explanation: 'Substitute h = 2, k = −3, and r² = 16.'
  },
  {
    id: 'geo-12', domain: 'geometry', skill: 'Trigonometry', difficulty: 'medium',
    prompt: 'In a right triangle, cos θ = 4/5 and the hypotenuse is 25. What is the adjacent side?', options: ['15', '18', '20', '24'], answer: 2,
    hint: 'cos θ = adjacent/hypotenuse.', explanation: 'Adjacent = 25 × 4/5 = 20.'
  },
  {
    id: 'geo-13', domain: 'geometry', skill: 'Trigonometry', difficulty: 'advanced',
    prompt: 'A right triangle has opposite side 7 and adjacent side 24 relative to θ. What is tan θ?', options: ['7/24', '7/25', '24/7', '25/7'], answer: 0,
    hint: 'Tangent is opposite divided by adjacent.', explanation: 'tan θ = 7/24.'
  },
  {
    id: 'geo-14', domain: 'geometry', skill: 'Area and scale', difficulty: 'advanced',
    prompt: 'A square has area 144. What is the perimeter of the square?', options: ['12', '24', '48', '576'], answer: 2,
    hint: 'Find the side length by taking the square root of the area.', explanation: 'The side is 12, so the perimeter is 4 × 12 = 48.'
  },
  {
    id: 'geo-15', domain: 'geometry', skill: 'Arc measure', difficulty: 'advanced',
    prompt: 'A central angle measures 90° in a circle. What fraction of the circle’s circumference is its intercepted arc?', options: ['1/8', '1/4', '1/2', '3/4'], answer: 1,
    hint: 'Compare 90° with the full 360°.', explanation: '90/360 = 1/4.'
  }];

MATH_BANK.push(...[
  {
    "id": "expanded-1",
    "domain": "algebra",
    "skill": "Linear equations",
    "difficulty": "foundation",
    "prompt": "Solve 3x + 8 = 23. What is x?",
    "options": [
      "5",
      "3",
      "4",
      "6"
    ],
    "answer": 0,
    "hint": "Undo addition before multiplication.",
    "explanation": "Subtract 8: 3x = 15. Divide by 3: x = 5."
  },
  {
    "id": "expanded-2",
    "domain": "algebra",
    "skill": "Distributive property",
    "difficulty": "foundation",
    "prompt": "If 3(x − 1) = 12, what is x?",
    "options": [
      "3",
      "5",
      "4",
      "6"
    ],
    "answer": 1,
    "hint": "Divide both sides before isolating x.",
    "explanation": "x − 1 = 4; adding 1 gives 5."
  },
  {
    "id": "expanded-3",
    "domain": "algebra",
    "skill": "Systems of equations",
    "difficulty": "foundation",
    "prompt": "If x + y = 13 and x − y = -3, what is x?",
    "options": [
      "3",
      "4",
      "5",
      "6"
    ],
    "answer": 2,
    "hint": "Add the two equations.",
    "explanation": "Adding eliminates y: 2x = 10, so x = 5."
  },
  {
    "id": "expanded-4",
    "domain": "algebra",
    "skill": "Slope",
    "difficulty": "foundation",
    "prompt": "A line passes through (1, 11) and (4, 20). What is its slope?",
    "options": [
      "1",
      "2",
      "4",
      "3"
    ],
    "answer": 3,
    "hint": "Divide the change in y by the change in x.",
    "explanation": "Slope = (20 − 11)/(4 − 1) = 9/3 = 3."
  },
  {
    "id": "expanded-5",
    "domain": "algebra",
    "skill": "Intercepts",
    "difficulty": "foundation",
    "prompt": "The line y = 3x + b passes through (2, 14). What is b?",
    "options": [
      "8",
      "6",
      "7",
      "9"
    ],
    "answer": 0,
    "hint": "Substitute the point into the equation.",
    "explanation": "14 = 6 + b, giving b = 8."
  },
  {
    "id": "expanded-6",
    "domain": "algebra",
    "skill": "Budget inequalities",
    "difficulty": "foundation",
    "prompt": "A club has $23 for supplies. After a $8 delivery charge, each kit costs $3. What is the greatest number of kits it can buy?",
    "options": [
      "3",
      "5",
      "4",
      "6"
    ],
    "answer": 1,
    "hint": "Subtract the fixed charge first.",
    "explanation": "The kit budget is $15; 15/3 = 5 kits."
  },
  {
    "id": "expanded-7",
    "domain": "algebra",
    "skill": "Parallel lines",
    "difficulty": "foundation",
    "prompt": "A line parallel to y = 3x + 8 passes through (0, 2). What is its slope?",
    "options": [
      "1",
      "2",
      "3",
      "4"
    ],
    "answer": 2,
    "hint": "Parallel nonvertical lines share a slope.",
    "explanation": "The coefficient of x in the given line is 3, which is also the parallel line's slope."
  },
  {
    "id": "expanded-8",
    "domain": "algebra",
    "skill": "Linear function values",
    "difficulty": "foundation",
    "prompt": "If f(t) = 3t − 8, what is f(5)?",
    "options": [
      "5",
      "6",
      "8",
      "7"
    ],
    "answer": 3,
    "hint": "Substitute for t, then multiply and subtract.",
    "explanation": "f(5) = 3(5) − 8 = 7."
  },
  {
    "id": "expanded-9",
    "domain": "advanced",
    "skill": "Quadratic roots",
    "difficulty": "foundation",
    "prompt": "What is the larger solution of (x − 1)(x − 5) = 0?",
    "options": [
      "5",
      "3",
      "4",
      "6"
    ],
    "answer": 0,
    "hint": "Set each factor equal to zero.",
    "explanation": "The solutions are 1 and 5. The larger is 5."
  },
  {
    "id": "expanded-10",
    "domain": "advanced",
    "skill": "Vertex form",
    "difficulty": "foundation",
    "prompt": "The graph of f(x) = (x − 3)² + 8 is a parabola. What is the x-coordinate of its lowest point?",
    "options": [
      "1",
      "3",
      "2",
      "4"
    ],
    "answer": 1,
    "hint": "A square is smallest when its value is zero.",
    "explanation": "The square is zero at x = 3, so that is the minimizing x-value."
  },
  {
    "id": "expanded-11",
    "domain": "advanced",
    "skill": "Quadratic maximum",
    "difficulty": "foundation",
    "prompt": "What is the maximum value of g(x) = −3(x − 2)² + 8?",
    "options": [
      "6",
      "7",
      "8",
      "9"
    ],
    "answer": 2,
    "hint": "The squared term cannot be negative.",
    "explanation": "The term −3(x − 2)² is at most zero. At x = 2, g(x) = 8, the maximum."
  },
  {
    "id": "expanded-12",
    "domain": "advanced",
    "skill": "Difference of squares",
    "difficulty": "foundation",
    "prompt": "For x ≠ 3, (x² − 9)/(x − 3) = x + k. What is k?",
    "options": [
      "1",
      "2",
      "4",
      "3"
    ],
    "answer": 3,
    "hint": "Factor the numerator.",
    "explanation": "The numerator is (x − 3)(x + 3); canceling leaves x + 3, so k = 3."
  },
  {
    "id": "expanded-13",
    "domain": "advanced",
    "skill": "Exponential growth",
    "difficulty": "foundation",
    "prompt": "A savings jar holds 30 pennies, and the number of pennies doubles every week. How many pennies are in the jar after 3 weeks?",
    "options": [
      "240",
      "238",
      "239",
      "241"
    ],
    "answer": 0,
    "hint": "Three doublings give a factor of 2³.",
    "explanation": "30 × 2³ = 30 × 8 = 240."
  },
  {
    "id": "expanded-14",
    "domain": "advanced",
    "skill": "Radical equations",
    "difficulty": "foundation",
    "prompt": "If √(x + 8) = 6, what is x?",
    "options": [
      "26",
      "28",
      "27",
      "29"
    ],
    "answer": 1,
    "hint": "Square both sides and then subtract.",
    "explanation": "x + 8 = 36, so x = 28. This gives a nonnegative radicand and satisfies the original equation."
  },
  {
    "id": "expanded-15",
    "domain": "advanced",
    "skill": "Quadratic coefficients",
    "difficulty": "foundation",
    "prompt": "The expression (x + 3)(x + 8) equals x² + kx + 24. What is k?",
    "options": [
      "9",
      "10",
      "11",
      "12"
    ],
    "answer": 2,
    "hint": "The two middle terms combine.",
    "explanation": "Expanding gives x² + 3x + 8x + 24, so k = 11."
  },
  {
    "id": "expanded-16",
    "domain": "advanced",
    "skill": "Exponent rules",
    "difficulty": "foundation",
    "prompt": "For z > 0, z^7/z^3 = z^k. What is k?",
    "options": [
      "2",
      "3",
      "5",
      "4"
    ],
    "answer": 3,
    "hint": "Subtract exponents when dividing powers with the same base.",
    "explanation": "k = 7 − 3 = 4."
  },
  {
    "id": "expanded-17",
    "domain": "geometry",
    "skill": "Triangle area",
    "difficulty": "foundation",
    "prompt": "A triangle has base 6 cm and perpendicular height 8 cm. What is its area in square centimeters?",
    "options": [
      "24",
      "22",
      "23",
      "25"
    ],
    "answer": 0,
    "hint": "Use half the base times the height.",
    "explanation": "Area = ½ × 6 × 8 = 24."
  },
  {
    "id": "expanded-18",
    "domain": "geometry",
    "skill": "Pythagorean theorem",
    "difficulty": "foundation",
    "prompt": "A right triangle has legs 3 and 4. What is the hypotenuse?",
    "options": [
      "3",
      "5",
      "4",
      "6"
    ],
    "answer": 1,
    "hint": "Use the Pythagorean theorem.",
    "explanation": "c² = 9 + 16 = 25; c = 5."
  },
  {
    "id": "expanded-19",
    "domain": "geometry",
    "skill": "Circle area",
    "difficulty": "foundation",
    "prompt": "A circle has radius 3. Its area is kπ. What is k?",
    "options": [
      "7",
      "8",
      "9",
      "10"
    ],
    "answer": 2,
    "hint": "Use A = πr².",
    "explanation": "A = π × 3² = 9π, so k = 9."
  },
  {
    "id": "expanded-20",
    "domain": "geometry",
    "skill": "Cylinder volume",
    "difficulty": "foundation",
    "prompt": "A cylinder has radius 3 and height 8. Its volume is kπ. What is k?",
    "options": [
      "70",
      "71",
      "73",
      "72"
    ],
    "answer": 3,
    "hint": "Use V = πr²h.",
    "explanation": "V = π × 3² × 8 = 72π."
  },
  {
    "id": "expanded-21",
    "domain": "geometry",
    "skill": "Sine",
    "difficulty": "foundation",
    "prompt": "In a right triangle, sin θ = 3/5. The hypotenuse is 15. What is the side opposite θ?",
    "options": [
      "9",
      "7",
      "8",
      "10"
    ],
    "answer": 0,
    "hint": "Sine is opposite divided by hypotenuse.",
    "explanation": "Opposite = (3/5) × 15 = 9."
  },
  {
    "id": "expanded-22",
    "domain": "geometry",
    "skill": "Cosine",
    "difficulty": "foundation",
    "prompt": "In a right triangle, cos θ = 4/5. The hypotenuse is 40. What is the side adjacent to θ?",
    "options": [
      "30",
      "32",
      "31",
      "33"
    ],
    "answer": 1,
    "hint": "Cosine is adjacent divided by hypotenuse.",
    "explanation": "Adjacent = (4/5) × 40 = 32."
  },
  {
    "id": "expanded-23",
    "domain": "geometry",
    "skill": "Tangent",
    "difficulty": "foundation",
    "prompt": "In a right triangle, tan θ = 3/4. The side adjacent to θ is 12. What is the opposite side?",
    "options": [
      "7",
      "8",
      "9",
      "10"
    ],
    "answer": 2,
    "hint": "Tangent is opposite divided by adjacent.",
    "explanation": "Opposite = (3/4) × 12 = 9."
  },
  {
    "id": "expanded-24",
    "domain": "geometry",
    "skill": "Similar triangles",
    "difficulty": "foundation",
    "prompt": "Two similar triangles have corresponding sides 3 and 9. A second side in the smaller triangle is 8. What is the corresponding side in the larger triangle?",
    "options": [
      "22",
      "23",
      "25",
      "24"
    ],
    "answer": 3,
    "hint": "Find the ratio of corresponding sides.",
    "explanation": "The scale factor is 9/3 = 3. The requested side is 3 × 8 = 24."
  },
  {
    "id": "expanded-25",
    "domain": "algebra",
    "skill": "Linear equations",
    "difficulty": "medium",
    "prompt": "Solve 4x + 9 = 33. What is x?",
    "options": [
      "6",
      "4",
      "5",
      "7"
    ],
    "answer": 0,
    "hint": "Undo addition before multiplication.",
    "explanation": "Subtract 9: 4x = 24. Divide by 4: x = 6."
  },
  {
    "id": "expanded-26",
    "domain": "algebra",
    "skill": "Distributive property",
    "difficulty": "medium",
    "prompt": "If 4(x − 2) = 16, what is x?",
    "options": [
      "4",
      "6",
      "5",
      "7"
    ],
    "answer": 1,
    "hint": "Divide both sides before isolating x.",
    "explanation": "x − 2 = 4; adding 2 gives 6."
  },
  {
    "id": "expanded-27",
    "domain": "algebra",
    "skill": "Systems of equations",
    "difficulty": "medium",
    "prompt": "If x + y = 15 and x − y = -3, what is x?",
    "options": [
      "4",
      "5",
      "6",
      "7"
    ],
    "answer": 2,
    "hint": "Add the two equations.",
    "explanation": "Adding eliminates y: 2x = 12, so x = 6."
  },
  {
    "id": "expanded-28",
    "domain": "algebra",
    "skill": "Slope",
    "difficulty": "medium",
    "prompt": "A line passes through (1, 13) and (4, 25). What is its slope?",
    "options": [
      "2",
      "3",
      "5",
      "4"
    ],
    "answer": 3,
    "hint": "Divide the change in y by the change in x.",
    "explanation": "Slope = (25 − 13)/(4 − 1) = 12/3 = 4."
  },
  {
    "id": "expanded-29",
    "domain": "algebra",
    "skill": "Intercepts",
    "difficulty": "medium",
    "prompt": "The line y = 4x + b passes through (2, 17). What is b?",
    "options": [
      "9",
      "7",
      "8",
      "10"
    ],
    "answer": 0,
    "hint": "Substitute the point into the equation.",
    "explanation": "17 = 8 + b, giving b = 9."
  },
  {
    "id": "expanded-30",
    "domain": "algebra",
    "skill": "Budget inequalities",
    "difficulty": "medium",
    "prompt": "A club has $33 for supplies. After a $9 delivery charge, each kit costs $4. What is the greatest number of kits it can buy?",
    "options": [
      "4",
      "6",
      "5",
      "7"
    ],
    "answer": 1,
    "hint": "Subtract the fixed charge first.",
    "explanation": "The kit budget is $24; 24/4 = 6 kits."
  },
  {
    "id": "expanded-31",
    "domain": "algebra",
    "skill": "Parallel lines",
    "difficulty": "medium",
    "prompt": "A line parallel to y = 4x + 9 passes through (0, 2). What is its slope?",
    "options": [
      "2",
      "3",
      "4",
      "5"
    ],
    "answer": 2,
    "hint": "Parallel nonvertical lines share a slope.",
    "explanation": "The coefficient of x in the given line is 4, which is also the parallel line's slope."
  },
  {
    "id": "expanded-32",
    "domain": "algebra",
    "skill": "Linear function values",
    "difficulty": "medium",
    "prompt": "If f(t) = 4t − 9, what is f(6)?",
    "options": [
      "13",
      "14",
      "16",
      "15"
    ],
    "answer": 3,
    "hint": "Substitute for t, then multiply and subtract.",
    "explanation": "f(6) = 4(6) − 9 = 15."
  },
  {
    "id": "expanded-33",
    "domain": "advanced",
    "skill": "Quadratic roots",
    "difficulty": "medium",
    "prompt": "What is the larger solution of (x − 2)(x − 6) = 0?",
    "options": [
      "6",
      "4",
      "5",
      "7"
    ],
    "answer": 0,
    "hint": "Set each factor equal to zero.",
    "explanation": "The solutions are 2 and 6. The larger is 6."
  },
  {
    "id": "expanded-34",
    "domain": "advanced",
    "skill": "Vertex form",
    "difficulty": "medium",
    "prompt": "The graph of f(x) = (x − 4)² + 9 is a parabola. What is the x-coordinate of its lowest point?",
    "options": [
      "2",
      "4",
      "3",
      "5"
    ],
    "answer": 1,
    "hint": "A square is smallest when its value is zero.",
    "explanation": "The square is zero at x = 4, so that is the minimizing x-value."
  },
  {
    "id": "expanded-35",
    "domain": "advanced",
    "skill": "Quadratic maximum",
    "difficulty": "medium",
    "prompt": "What is the maximum value of g(x) = −4(x − 2)² + 9?",
    "options": [
      "7",
      "8",
      "9",
      "10"
    ],
    "answer": 2,
    "hint": "The squared term cannot be negative.",
    "explanation": "The term −4(x − 2)² is at most zero. At x = 2, g(x) = 9, the maximum."
  },
  {
    "id": "expanded-36",
    "domain": "advanced",
    "skill": "Difference of squares",
    "difficulty": "medium",
    "prompt": "For x ≠ 4, (x² − 16)/(x − 4) = x + k. What is k?",
    "options": [
      "2",
      "3",
      "5",
      "4"
    ],
    "answer": 3,
    "hint": "Factor the numerator.",
    "explanation": "The numerator is (x − 4)(x + 4); canceling leaves x + 4, so k = 4."
  },
  {
    "id": "expanded-37",
    "domain": "advanced",
    "skill": "Exponential growth",
    "difficulty": "medium",
    "prompt": "A savings jar holds 40 pennies, and the number of pennies doubles every week. How many pennies are in the jar after 3 weeks?",
    "options": [
      "320",
      "318",
      "319",
      "321"
    ],
    "answer": 0,
    "hint": "Three doublings give a factor of 2³.",
    "explanation": "40 × 2³ = 40 × 8 = 320."
  },
  {
    "id": "expanded-38",
    "domain": "advanced",
    "skill": "Radical equations",
    "difficulty": "medium",
    "prompt": "If √(x + 9) = 7, what is x?",
    "options": [
      "38",
      "40",
      "39",
      "41"
    ],
    "answer": 1,
    "hint": "Square both sides and then subtract.",
    "explanation": "x + 9 = 49, so x = 40. This gives a nonnegative radicand and satisfies the original equation."
  },
  {
    "id": "expanded-39",
    "domain": "advanced",
    "skill": "Quadratic coefficients",
    "difficulty": "medium",
    "prompt": "The expression (x + 4)(x + 9) equals x² + kx + 36. What is k?",
    "options": [
      "11",
      "12",
      "13",
      "14"
    ],
    "answer": 2,
    "hint": "The two middle terms combine.",
    "explanation": "Expanding gives x² + 4x + 9x + 36, so k = 13."
  },
  {
    "id": "expanded-40",
    "domain": "advanced",
    "skill": "Exponent rules",
    "difficulty": "medium",
    "prompt": "For z > 0, z^8/z^4 = z^k. What is k?",
    "options": [
      "2",
      "3",
      "5",
      "4"
    ],
    "answer": 3,
    "hint": "Subtract exponents when dividing powers with the same base.",
    "explanation": "k = 8 − 4 = 4."
  },
  {
    "id": "expanded-41",
    "domain": "geometry",
    "skill": "Triangle area",
    "difficulty": "medium",
    "prompt": "A triangle has base 8 cm and perpendicular height 9 cm. What is its area in square centimeters?",
    "options": [
      "36",
      "34",
      "35",
      "37"
    ],
    "answer": 0,
    "hint": "Use half the base times the height.",
    "explanation": "Area = ½ × 8 × 9 = 36."
  },
  {
    "id": "expanded-42",
    "domain": "geometry",
    "skill": "Pythagorean theorem",
    "difficulty": "medium",
    "prompt": "A right triangle has legs 6 and 8. What is the hypotenuse?",
    "options": [
      "8",
      "10",
      "9",
      "11"
    ],
    "answer": 1,
    "hint": "Use the Pythagorean theorem.",
    "explanation": "c² = 36 + 64 = 100; c = 10."
  },
  {
    "id": "expanded-43",
    "domain": "geometry",
    "skill": "Circle area",
    "difficulty": "medium",
    "prompt": "A circle has radius 4. Its area is kπ. What is k?",
    "options": [
      "14",
      "15",
      "16",
      "17"
    ],
    "answer": 2,
    "hint": "Use A = πr².",
    "explanation": "A = π × 4² = 16π, so k = 16."
  },
  {
    "id": "expanded-44",
    "domain": "geometry",
    "skill": "Cylinder volume",
    "difficulty": "medium",
    "prompt": "A cylinder has radius 4 and height 9. Its volume is kπ. What is k?",
    "options": [
      "142",
      "143",
      "145",
      "144"
    ],
    "answer": 3,
    "hint": "Use V = πr²h.",
    "explanation": "V = π × 4² × 9 = 144π."
  },
  {
    "id": "expanded-45",
    "domain": "geometry",
    "skill": "Sine",
    "difficulty": "medium",
    "prompt": "In a right triangle, sin θ = 3/5. The hypotenuse is 20. What is the side opposite θ?",
    "options": [
      "12",
      "10",
      "11",
      "13"
    ],
    "answer": 0,
    "hint": "Sine is opposite divided by hypotenuse.",
    "explanation": "Opposite = (3/5) × 20 = 12."
  },
  {
    "id": "expanded-46",
    "domain": "geometry",
    "skill": "Cosine",
    "difficulty": "medium",
    "prompt": "In a right triangle, cos θ = 4/5. The hypotenuse is 45. What is the side adjacent to θ?",
    "options": [
      "34",
      "36",
      "35",
      "37"
    ],
    "answer": 1,
    "hint": "Cosine is adjacent divided by hypotenuse.",
    "explanation": "Adjacent = (4/5) × 45 = 36."
  },
  {
    "id": "expanded-47",
    "domain": "geometry",
    "skill": "Tangent",
    "difficulty": "medium",
    "prompt": "In a right triangle, tan θ = 3/4. The side adjacent to θ is 16. What is the opposite side?",
    "options": [
      "10",
      "11",
      "12",
      "13"
    ],
    "answer": 2,
    "hint": "Tangent is opposite divided by adjacent.",
    "explanation": "Opposite = (3/4) × 16 = 12."
  },
  {
    "id": "expanded-48",
    "domain": "geometry",
    "skill": "Similar triangles",
    "difficulty": "medium",
    "prompt": "Two similar triangles have corresponding sides 4 and 12. A second side in the smaller triangle is 9. What is the corresponding side in the larger triangle?",
    "options": [
      "25",
      "26",
      "28",
      "27"
    ],
    "answer": 3,
    "hint": "Find the ratio of corresponding sides.",
    "explanation": "The scale factor is 12/4 = 3. The requested side is 3 × 9 = 27."
  },
  {
    "id": "expanded-49",
    "domain": "algebra",
    "skill": "Linear equations",
    "difficulty": "medium",
    "prompt": "Solve 5x + 10 = 45. What is x?",
    "options": [
      "7",
      "5",
      "6",
      "8"
    ],
    "answer": 0,
    "hint": "Undo addition before multiplication.",
    "explanation": "Subtract 10: 5x = 35. Divide by 5: x = 7."
  },
  {
    "id": "expanded-50",
    "domain": "algebra",
    "skill": "Distributive property",
    "difficulty": "medium",
    "prompt": "If 5(x − 3) = 20, what is x?",
    "options": [
      "5",
      "7",
      "6",
      "8"
    ],
    "answer": 1,
    "hint": "Divide both sides before isolating x.",
    "explanation": "x − 3 = 4; adding 3 gives 7."
  },
  {
    "id": "expanded-51",
    "domain": "algebra",
    "skill": "Systems of equations",
    "difficulty": "medium",
    "prompt": "If x + y = 17 and x − y = -3, what is x?",
    "options": [
      "5",
      "6",
      "7",
      "8"
    ],
    "answer": 2,
    "hint": "Add the two equations.",
    "explanation": "Adding eliminates y: 2x = 14, so x = 7."
  },
  {
    "id": "expanded-52",
    "domain": "algebra",
    "skill": "Slope",
    "difficulty": "medium",
    "prompt": "A line passes through (1, 15) and (4, 30). What is its slope?",
    "options": [
      "3",
      "4",
      "6",
      "5"
    ],
    "answer": 3,
    "hint": "Divide the change in y by the change in x.",
    "explanation": "Slope = (30 − 15)/(4 − 1) = 15/3 = 5."
  },
  {
    "id": "expanded-53",
    "domain": "algebra",
    "skill": "Intercepts",
    "difficulty": "medium",
    "prompt": "The line y = 5x + b passes through (2, 20). What is b?",
    "options": [
      "10",
      "8",
      "9",
      "11"
    ],
    "answer": 0,
    "hint": "Substitute the point into the equation.",
    "explanation": "20 = 10 + b, giving b = 10."
  },
  {
    "id": "expanded-54",
    "domain": "algebra",
    "skill": "Budget inequalities",
    "difficulty": "medium",
    "prompt": "A club has $45 for supplies. After a $10 delivery charge, each kit costs $5. What is the greatest number of kits it can buy?",
    "options": [
      "5",
      "7",
      "6",
      "8"
    ],
    "answer": 1,
    "hint": "Subtract the fixed charge first.",
    "explanation": "The kit budget is $35; 35/5 = 7 kits."
  },
  {
    "id": "expanded-55",
    "domain": "algebra",
    "skill": "Parallel lines",
    "difficulty": "medium",
    "prompt": "A line parallel to y = 5x + 10 passes through (0, 2). What is its slope?",
    "options": [
      "3",
      "4",
      "5",
      "6"
    ],
    "answer": 2,
    "hint": "Parallel nonvertical lines share a slope.",
    "explanation": "The coefficient of x in the given line is 5, which is also the parallel line's slope."
  },
  {
    "id": "expanded-56",
    "domain": "algebra",
    "skill": "Linear function values",
    "difficulty": "medium",
    "prompt": "If f(t) = 5t − 10, what is f(7)?",
    "options": [
      "23",
      "24",
      "26",
      "25"
    ],
    "answer": 3,
    "hint": "Substitute for t, then multiply and subtract.",
    "explanation": "f(7) = 5(7) − 10 = 25."
  },
  {
    "id": "expanded-57",
    "domain": "advanced",
    "skill": "Quadratic roots",
    "difficulty": "medium",
    "prompt": "What is the larger solution of (x − 3)(x − 7) = 0?",
    "options": [
      "7",
      "5",
      "6",
      "8"
    ],
    "answer": 0,
    "hint": "Set each factor equal to zero.",
    "explanation": "The solutions are 3 and 7. The larger is 7."
  },
  {
    "id": "expanded-58",
    "domain": "advanced",
    "skill": "Vertex form",
    "difficulty": "medium",
    "prompt": "The graph of f(x) = (x − 5)² + 10 is a parabola. What is the x-coordinate of its lowest point?",
    "options": [
      "3",
      "5",
      "4",
      "6"
    ],
    "answer": 1,
    "hint": "A square is smallest when its value is zero.",
    "explanation": "The square is zero at x = 5, so that is the minimizing x-value."
  },
  {
    "id": "expanded-59",
    "domain": "advanced",
    "skill": "Quadratic maximum",
    "difficulty": "medium",
    "prompt": "What is the maximum value of g(x) = −5(x − 2)² + 10?",
    "options": [
      "8",
      "9",
      "10",
      "11"
    ],
    "answer": 2,
    "hint": "The squared term cannot be negative.",
    "explanation": "The term −5(x − 2)² is at most zero. At x = 2, g(x) = 10, the maximum."
  },
  {
    "id": "expanded-60",
    "domain": "advanced",
    "skill": "Difference of squares",
    "difficulty": "medium",
    "prompt": "For x ≠ 5, (x² − 25)/(x − 5) = x + k. What is k?",
    "options": [
      "3",
      "4",
      "6",
      "5"
    ],
    "answer": 3,
    "hint": "Factor the numerator.",
    "explanation": "The numerator is (x − 5)(x + 5); canceling leaves x + 5, so k = 5."
  },
  {
    "id": "expanded-61",
    "domain": "advanced",
    "skill": "Exponential growth",
    "difficulty": "medium",
    "prompt": "A savings jar holds 50 pennies, and the number of pennies doubles every week. How many pennies are in the jar after 3 weeks?",
    "options": [
      "400",
      "398",
      "399",
      "401"
    ],
    "answer": 0,
    "hint": "Three doublings give a factor of 2³.",
    "explanation": "50 × 2³ = 50 × 8 = 400."
  },
  {
    "id": "expanded-62",
    "domain": "advanced",
    "skill": "Radical equations",
    "difficulty": "medium",
    "prompt": "If √(x + 10) = 8, what is x?",
    "options": [
      "52",
      "54",
      "53",
      "55"
    ],
    "answer": 1,
    "hint": "Square both sides and then subtract.",
    "explanation": "x + 10 = 64, so x = 54. This gives a nonnegative radicand and satisfies the original equation."
  },
  {
    "id": "expanded-63",
    "domain": "advanced",
    "skill": "Quadratic coefficients",
    "difficulty": "medium",
    "prompt": "The expression (x + 5)(x + 10) equals x² + kx + 50. What is k?",
    "options": [
      "13",
      "14",
      "15",
      "16"
    ],
    "answer": 2,
    "hint": "The two middle terms combine.",
    "explanation": "Expanding gives x² + 5x + 10x + 50, so k = 15."
  },
  {
    "id": "expanded-64",
    "domain": "advanced",
    "skill": "Exponent rules",
    "difficulty": "medium",
    "prompt": "For z > 0, z^9/z^5 = z^k. What is k?",
    "options": [
      "2",
      "3",
      "5",
      "4"
    ],
    "answer": 3,
    "hint": "Subtract exponents when dividing powers with the same base.",
    "explanation": "k = 9 − 5 = 4."
  },
  {
    "id": "expanded-65",
    "domain": "geometry",
    "skill": "Triangle area",
    "difficulty": "medium",
    "prompt": "A triangle has base 10 cm and perpendicular height 10 cm. What is its area in square centimeters?",
    "options": [
      "50",
      "48",
      "49",
      "51"
    ],
    "answer": 0,
    "hint": "Use half the base times the height.",
    "explanation": "Area = ½ × 10 × 10 = 50."
  },
  {
    "id": "expanded-66",
    "domain": "geometry",
    "skill": "Pythagorean theorem",
    "difficulty": "medium",
    "prompt": "A right triangle has legs 9 and 12. What is the hypotenuse?",
    "options": [
      "13",
      "15",
      "14",
      "16"
    ],
    "answer": 1,
    "hint": "Use the Pythagorean theorem.",
    "explanation": "c² = 81 + 144 = 225; c = 15."
  },
  {
    "id": "expanded-67",
    "domain": "geometry",
    "skill": "Circle area",
    "difficulty": "medium",
    "prompt": "A circle has radius 5. Its area is kπ. What is k?",
    "options": [
      "23",
      "24",
      "25",
      "26"
    ],
    "answer": 2,
    "hint": "Use A = πr².",
    "explanation": "A = π × 5² = 25π, so k = 25."
  },
  {
    "id": "expanded-68",
    "domain": "geometry",
    "skill": "Cylinder volume",
    "difficulty": "medium",
    "prompt": "A cylinder has radius 5 and height 10. Its volume is kπ. What is k?",
    "options": [
      "248",
      "249",
      "251",
      "250"
    ],
    "answer": 3,
    "hint": "Use V = πr²h.",
    "explanation": "V = π × 5² × 10 = 250π."
  },
  {
    "id": "expanded-69",
    "domain": "geometry",
    "skill": "Sine",
    "difficulty": "medium",
    "prompt": "In a right triangle, sin θ = 3/5. The hypotenuse is 25. What is the side opposite θ?",
    "options": [
      "15",
      "13",
      "14",
      "16"
    ],
    "answer": 0,
    "hint": "Sine is opposite divided by hypotenuse.",
    "explanation": "Opposite = (3/5) × 25 = 15."
  },
  {
    "id": "expanded-70",
    "domain": "geometry",
    "skill": "Cosine",
    "difficulty": "medium",
    "prompt": "In a right triangle, cos θ = 4/5. The hypotenuse is 50. What is the side adjacent to θ?",
    "options": [
      "38",
      "40",
      "39",
      "41"
    ],
    "answer": 1,
    "hint": "Cosine is adjacent divided by hypotenuse.",
    "explanation": "Adjacent = (4/5) × 50 = 40."
  },
  {
    "id": "expanded-71",
    "domain": "geometry",
    "skill": "Tangent",
    "difficulty": "medium",
    "prompt": "In a right triangle, tan θ = 3/4. The side adjacent to θ is 20. What is the opposite side?",
    "options": [
      "13",
      "14",
      "15",
      "16"
    ],
    "answer": 2,
    "hint": "Tangent is opposite divided by adjacent.",
    "explanation": "Opposite = (3/4) × 20 = 15."
  },
  {
    "id": "expanded-72",
    "domain": "geometry",
    "skill": "Similar triangles",
    "difficulty": "medium",
    "prompt": "Two similar triangles have corresponding sides 5 and 15. A second side in the smaller triangle is 10. What is the corresponding side in the larger triangle?",
    "options": [
      "28",
      "29",
      "31",
      "30"
    ],
    "answer": 3,
    "hint": "Find the ratio of corresponding sides.",
    "explanation": "The scale factor is 15/5 = 3. The requested side is 3 × 10 = 30."
  },
  {
    "id": "expanded-73",
    "domain": "algebra",
    "skill": "Linear equations",
    "difficulty": "advanced",
    "prompt": "Solve 6x + 11 = 59. What is x?",
    "options": [
      "8",
      "6",
      "7",
      "9"
    ],
    "answer": 0,
    "hint": "Undo addition before multiplication.",
    "explanation": "Subtract 11: 6x = 48. Divide by 6: x = 8."
  },
  {
    "id": "expanded-74",
    "domain": "algebra",
    "skill": "Distributive property",
    "difficulty": "advanced",
    "prompt": "If 6(x − 4) = 24, what is x?",
    "options": [
      "6",
      "8",
      "7",
      "9"
    ],
    "answer": 1,
    "hint": "Divide both sides before isolating x.",
    "explanation": "x − 4 = 4; adding 4 gives 8."
  },
  {
    "id": "expanded-75",
    "domain": "algebra",
    "skill": "Systems of equations",
    "difficulty": "advanced",
    "prompt": "If x + y = 19 and x − y = -3, what is x?",
    "options": [
      "6",
      "7",
      "8",
      "9"
    ],
    "answer": 2,
    "hint": "Add the two equations.",
    "explanation": "Adding eliminates y: 2x = 16, so x = 8."
  },
  {
    "id": "expanded-76",
    "domain": "algebra",
    "skill": "Slope",
    "difficulty": "advanced",
    "prompt": "A line passes through (1, 17) and (4, 35). What is its slope?",
    "options": [
      "4",
      "5",
      "7",
      "6"
    ],
    "answer": 3,
    "hint": "Divide the change in y by the change in x.",
    "explanation": "Slope = (35 − 17)/(4 − 1) = 18/3 = 6."
  },
  {
    "id": "expanded-77",
    "domain": "algebra",
    "skill": "Intercepts",
    "difficulty": "advanced",
    "prompt": "The line y = 6x + b passes through (2, 23). What is b?",
    "options": [
      "11",
      "9",
      "10",
      "12"
    ],
    "answer": 0,
    "hint": "Substitute the point into the equation.",
    "explanation": "23 = 12 + b, giving b = 11."
  },
  {
    "id": "expanded-78",
    "domain": "algebra",
    "skill": "Budget inequalities",
    "difficulty": "advanced",
    "prompt": "A club has $59 for supplies. After a $11 delivery charge, each kit costs $6. What is the greatest number of kits it can buy?",
    "options": [
      "6",
      "8",
      "7",
      "9"
    ],
    "answer": 1,
    "hint": "Subtract the fixed charge first.",
    "explanation": "The kit budget is $48; 48/6 = 8 kits."
  },
  {
    "id": "expanded-79",
    "domain": "algebra",
    "skill": "Parallel lines",
    "difficulty": "advanced",
    "prompt": "A line parallel to y = 6x + 11 passes through (0, 2). What is its slope?",
    "options": [
      "4",
      "5",
      "6",
      "7"
    ],
    "answer": 2,
    "hint": "Parallel nonvertical lines share a slope.",
    "explanation": "The coefficient of x in the given line is 6, which is also the parallel line's slope."
  },
  {
    "id": "expanded-80",
    "domain": "algebra",
    "skill": "Linear function values",
    "difficulty": "advanced",
    "prompt": "If f(t) = 6t − 11, what is f(8)?",
    "options": [
      "35",
      "36",
      "38",
      "37"
    ],
    "answer": 3,
    "hint": "Substitute for t, then multiply and subtract.",
    "explanation": "f(8) = 6(8) − 11 = 37."
  },
  {
    "id": "expanded-81",
    "domain": "advanced",
    "skill": "Quadratic roots",
    "difficulty": "advanced",
    "prompt": "What is the larger solution of (x − 4)(x − 8) = 0?",
    "options": [
      "8",
      "6",
      "7",
      "9"
    ],
    "answer": 0,
    "hint": "Set each factor equal to zero.",
    "explanation": "The solutions are 4 and 8. The larger is 8."
  },
  {
    "id": "expanded-82",
    "domain": "advanced",
    "skill": "Vertex form",
    "difficulty": "advanced",
    "prompt": "The graph of f(x) = (x − 6)² + 11 is a parabola. What is the x-coordinate of its lowest point?",
    "options": [
      "4",
      "6",
      "5",
      "7"
    ],
    "answer": 1,
    "hint": "A square is smallest when its value is zero.",
    "explanation": "The square is zero at x = 6, so that is the minimizing x-value."
  },
  {
    "id": "expanded-83",
    "domain": "advanced",
    "skill": "Quadratic maximum",
    "difficulty": "advanced",
    "prompt": "What is the maximum value of g(x) = −6(x − 2)² + 11?",
    "options": [
      "9",
      "10",
      "11",
      "12"
    ],
    "answer": 2,
    "hint": "The squared term cannot be negative.",
    "explanation": "The term −6(x − 2)² is at most zero. At x = 2, g(x) = 11, the maximum."
  },
  {
    "id": "expanded-84",
    "domain": "advanced",
    "skill": "Difference of squares",
    "difficulty": "advanced",
    "prompt": "For x ≠ 6, (x² − 36)/(x − 6) = x + k. What is k?",
    "options": [
      "4",
      "5",
      "7",
      "6"
    ],
    "answer": 3,
    "hint": "Factor the numerator.",
    "explanation": "The numerator is (x − 6)(x + 6); canceling leaves x + 6, so k = 6."
  },
  {
    "id": "expanded-85",
    "domain": "advanced",
    "skill": "Exponential growth",
    "difficulty": "advanced",
    "prompt": "A savings jar holds 60 pennies, and the number of pennies doubles every week. How many pennies are in the jar after 3 weeks?",
    "options": [
      "480",
      "478",
      "479",
      "481"
    ],
    "answer": 0,
    "hint": "Three doublings give a factor of 2³.",
    "explanation": "60 × 2³ = 60 × 8 = 480."
  },
  {
    "id": "expanded-86",
    "domain": "advanced",
    "skill": "Radical equations",
    "difficulty": "advanced",
    "prompt": "If √(x + 11) = 9, what is x?",
    "options": [
      "68",
      "70",
      "69",
      "71"
    ],
    "answer": 1,
    "hint": "Square both sides and then subtract.",
    "explanation": "x + 11 = 81, so x = 70. This gives a nonnegative radicand and satisfies the original equation."
  },
  {
    "id": "expanded-87",
    "domain": "advanced",
    "skill": "Quadratic coefficients",
    "difficulty": "advanced",
    "prompt": "The expression (x + 6)(x + 11) equals x² + kx + 66. What is k?",
    "options": [
      "15",
      "16",
      "17",
      "18"
    ],
    "answer": 2,
    "hint": "The two middle terms combine.",
    "explanation": "Expanding gives x² + 6x + 11x + 66, so k = 17."
  },
  {
    "id": "expanded-88",
    "domain": "advanced",
    "skill": "Exponent rules",
    "difficulty": "advanced",
    "prompt": "For z > 0, z^10/z^6 = z^k. What is k?",
    "options": [
      "2",
      "3",
      "5",
      "4"
    ],
    "answer": 3,
    "hint": "Subtract exponents when dividing powers with the same base.",
    "explanation": "k = 10 − 6 = 4."
  },
  {
    "id": "expanded-89",
    "domain": "geometry",
    "skill": "Triangle area",
    "difficulty": "advanced",
    "prompt": "A triangle has base 12 cm and perpendicular height 11 cm. What is its area in square centimeters?",
    "options": [
      "66",
      "64",
      "65",
      "67"
    ],
    "answer": 0,
    "hint": "Use half the base times the height.",
    "explanation": "Area = ½ × 12 × 11 = 66."
  },
  {
    "id": "expanded-90",
    "domain": "geometry",
    "skill": "Pythagorean theorem",
    "difficulty": "advanced",
    "prompt": "A right triangle has legs 12 and 16. What is the hypotenuse?",
    "options": [
      "18",
      "20",
      "19",
      "21"
    ],
    "answer": 1,
    "hint": "Use the Pythagorean theorem.",
    "explanation": "c² = 144 + 256 = 400; c = 20."
  },
  {
    "id": "expanded-91",
    "domain": "geometry",
    "skill": "Circle area",
    "difficulty": "advanced",
    "prompt": "A circle has radius 6. Its area is kπ. What is k?",
    "options": [
      "34",
      "35",
      "36",
      "37"
    ],
    "answer": 2,
    "hint": "Use A = πr².",
    "explanation": "A = π × 6² = 36π, so k = 36."
  },
  {
    "id": "expanded-92",
    "domain": "geometry",
    "skill": "Cylinder volume",
    "difficulty": "advanced",
    "prompt": "A cylinder has radius 6 and height 11. Its volume is kπ. What is k?",
    "options": [
      "394",
      "395",
      "397",
      "396"
    ],
    "answer": 3,
    "hint": "Use V = πr²h.",
    "explanation": "V = π × 6² × 11 = 396π."
  },
  {
    "id": "expanded-93",
    "domain": "geometry",
    "skill": "Sine",
    "difficulty": "advanced",
    "prompt": "In a right triangle, sin θ = 3/5. The hypotenuse is 30. What is the side opposite θ?",
    "options": [
      "18",
      "16",
      "17",
      "19"
    ],
    "answer": 0,
    "hint": "Sine is opposite divided by hypotenuse.",
    "explanation": "Opposite = (3/5) × 30 = 18."
  },
  {
    "id": "expanded-94",
    "domain": "geometry",
    "skill": "Cosine",
    "difficulty": "advanced",
    "prompt": "In a right triangle, cos θ = 4/5. The hypotenuse is 55. What is the side adjacent to θ?",
    "options": [
      "42",
      "44",
      "43",
      "45"
    ],
    "answer": 1,
    "hint": "Cosine is adjacent divided by hypotenuse.",
    "explanation": "Adjacent = (4/5) × 55 = 44."
  },
  {
    "id": "expanded-95",
    "domain": "geometry",
    "skill": "Tangent",
    "difficulty": "advanced",
    "prompt": "In a right triangle, tan θ = 3/4. The side adjacent to θ is 24. What is the opposite side?",
    "options": [
      "16",
      "17",
      "18",
      "19"
    ],
    "answer": 2,
    "hint": "Tangent is opposite divided by adjacent.",
    "explanation": "Opposite = (3/4) × 24 = 18."
  },
  {
    "id": "expanded-96",
    "domain": "geometry",
    "skill": "Similar triangles",
    "difficulty": "advanced",
    "prompt": "Two similar triangles have corresponding sides 6 and 18. A second side in the smaller triangle is 11. What is the corresponding side in the larger triangle?",
    "options": [
      "31",
      "32",
      "34",
      "33"
    ],
    "answer": 3,
    "hint": "Find the ratio of corresponding sides.",
    "explanation": "The scale factor is 18/6 = 3. The requested side is 3 × 11 = 33."
  },
  {
    "id": "expanded-97",
    "domain": "algebra",
    "skill": "Linear equations",
    "difficulty": "advanced",
    "prompt": "Solve 7x + 12 = 75. What is x?",
    "options": [
      "9",
      "7",
      "8",
      "10"
    ],
    "answer": 0,
    "hint": "Undo addition before multiplication.",
    "explanation": "Subtract 12: 7x = 63. Divide by 7: x = 9."
  },
  {
    "id": "expanded-98",
    "domain": "algebra",
    "skill": "Distributive property",
    "difficulty": "advanced",
    "prompt": "If 7(x − 5) = 28, what is x?",
    "options": [
      "7",
      "9",
      "8",
      "10"
    ],
    "answer": 1,
    "hint": "Divide both sides before isolating x.",
    "explanation": "x − 5 = 4; adding 5 gives 9."
  },
  {
    "id": "expanded-99",
    "domain": "algebra",
    "skill": "Systems of equations",
    "difficulty": "advanced",
    "prompt": "If x + y = 21 and x − y = -3, what is x?",
    "options": [
      "7",
      "8",
      "9",
      "10"
    ],
    "answer": 2,
    "hint": "Add the two equations.",
    "explanation": "Adding eliminates y: 2x = 18, so x = 9."
  },
  {
    "id": "expanded-100",
    "domain": "algebra",
    "skill": "Slope",
    "difficulty": "advanced",
    "prompt": "A line passes through (1, 19) and (4, 40). What is its slope?",
    "options": [
      "5",
      "6",
      "8",
      "7"
    ],
    "answer": 3,
    "hint": "Divide the change in y by the change in x.",
    "explanation": "Slope = (40 − 19)/(4 − 1) = 21/3 = 7."
  },
  {
    "id": "expanded-101",
    "domain": "algebra",
    "skill": "Intercepts",
    "difficulty": "advanced",
    "prompt": "The line y = 7x + b passes through (2, 26). What is b?",
    "options": [
      "12",
      "10",
      "11",
      "13"
    ],
    "answer": 0,
    "hint": "Substitute the point into the equation.",
    "explanation": "26 = 14 + b, giving b = 12."
  },
  {
    "id": "expanded-102",
    "domain": "algebra",
    "skill": "Budget inequalities",
    "difficulty": "advanced",
    "prompt": "A club has $75 for supplies. After a $12 delivery charge, each kit costs $7. What is the greatest number of kits it can buy?",
    "options": [
      "7",
      "9",
      "8",
      "10"
    ],
    "answer": 1,
    "hint": "Subtract the fixed charge first.",
    "explanation": "The kit budget is $63; 63/7 = 9 kits."
  },
  {
    "id": "expanded-103",
    "domain": "algebra",
    "skill": "Parallel lines",
    "difficulty": "advanced",
    "prompt": "A line parallel to y = 7x + 12 passes through (0, 2). What is its slope?",
    "options": [
      "5",
      "6",
      "7",
      "8"
    ],
    "answer": 2,
    "hint": "Parallel nonvertical lines share a slope.",
    "explanation": "The coefficient of x in the given line is 7, which is also the parallel line's slope."
  },
  {
    "id": "expanded-104",
    "domain": "algebra",
    "skill": "Linear function values",
    "difficulty": "advanced",
    "prompt": "If f(t) = 7t − 12, what is f(9)?",
    "options": [
      "49",
      "50",
      "52",
      "51"
    ],
    "answer": 3,
    "hint": "Substitute for t, then multiply and subtract.",
    "explanation": "f(9) = 7(9) − 12 = 51."
  },
  {
    "id": "expanded-105",
    "domain": "advanced",
    "skill": "Quadratic roots",
    "difficulty": "advanced",
    "prompt": "What is the larger solution of (x − 5)(x − 9) = 0?",
    "options": [
      "9",
      "7",
      "8",
      "10"
    ],
    "answer": 0,
    "hint": "Set each factor equal to zero.",
    "explanation": "The solutions are 5 and 9. The larger is 9."
  },
  {
    "id": "expanded-106",
    "domain": "advanced",
    "skill": "Vertex form",
    "difficulty": "advanced",
    "prompt": "The graph of f(x) = (x − 7)² + 12 is a parabola. What is the x-coordinate of its lowest point?",
    "options": [
      "5",
      "7",
      "6",
      "8"
    ],
    "answer": 1,
    "hint": "A square is smallest when its value is zero.",
    "explanation": "The square is zero at x = 7, so that is the minimizing x-value."
  },
  {
    "id": "expanded-107",
    "domain": "advanced",
    "skill": "Quadratic maximum",
    "difficulty": "advanced",
    "prompt": "What is the maximum value of g(x) = −7(x − 2)² + 12?",
    "options": [
      "10",
      "11",
      "12",
      "13"
    ],
    "answer": 2,
    "hint": "The squared term cannot be negative.",
    "explanation": "The term −7(x − 2)² is at most zero. At x = 2, g(x) = 12, the maximum."
  },
  {
    "id": "expanded-108",
    "domain": "advanced",
    "skill": "Difference of squares",
    "difficulty": "advanced",
    "prompt": "For x ≠ 7, (x² − 49)/(x − 7) = x + k. What is k?",
    "options": [
      "5",
      "6",
      "8",
      "7"
    ],
    "answer": 3,
    "hint": "Factor the numerator.",
    "explanation": "The numerator is (x − 7)(x + 7); canceling leaves x + 7, so k = 7."
  },
  {
    "id": "expanded-109",
    "domain": "advanced",
    "skill": "Exponential growth",
    "difficulty": "advanced",
    "prompt": "A savings jar holds 70 pennies, and the number of pennies doubles every week. How many pennies are in the jar after 3 weeks?",
    "options": [
      "560",
      "558",
      "559",
      "561"
    ],
    "answer": 0,
    "hint": "Three doublings give a factor of 2³.",
    "explanation": "70 × 2³ = 70 × 8 = 560."
  },
  {
    "id": "expanded-110",
    "domain": "advanced",
    "skill": "Radical equations",
    "difficulty": "advanced",
    "prompt": "If √(x + 12) = 10, what is x?",
    "options": [
      "86",
      "88",
      "87",
      "89"
    ],
    "answer": 1,
    "hint": "Square both sides and then subtract.",
    "explanation": "x + 12 = 100, so x = 88. This gives a nonnegative radicand and satisfies the original equation."
  },
  {
    "id": "expanded-111",
    "domain": "advanced",
    "skill": "Quadratic coefficients",
    "difficulty": "advanced",
    "prompt": "The expression (x + 7)(x + 12) equals x² + kx + 84. What is k?",
    "options": [
      "17",
      "18",
      "19",
      "20"
    ],
    "answer": 2,
    "hint": "The two middle terms combine.",
    "explanation": "Expanding gives x² + 7x + 12x + 84, so k = 19."
  },
  {
    "id": "expanded-112",
    "domain": "advanced",
    "skill": "Exponent rules",
    "difficulty": "advanced",
    "prompt": "For z > 0, z^11/z^7 = z^k. What is k?",
    "options": [
      "2",
      "3",
      "5",
      "4"
    ],
    "answer": 3,
    "hint": "Subtract exponents when dividing powers with the same base.",
    "explanation": "k = 11 − 7 = 4."
  },
  {
    "id": "expanded-113",
    "domain": "geometry",
    "skill": "Triangle area",
    "difficulty": "advanced",
    "prompt": "A triangle has base 14 cm and perpendicular height 12 cm. What is its area in square centimeters?",
    "options": [
      "84",
      "82",
      "83",
      "85"
    ],
    "answer": 0,
    "hint": "Use half the base times the height.",
    "explanation": "Area = ½ × 14 × 12 = 84."
  },
  {
    "id": "expanded-114",
    "domain": "geometry",
    "skill": "Pythagorean theorem",
    "difficulty": "advanced",
    "prompt": "A right triangle has legs 15 and 20. What is the hypotenuse?",
    "options": [
      "23",
      "25",
      "24",
      "26"
    ],
    "answer": 1,
    "hint": "Use the Pythagorean theorem.",
    "explanation": "c² = 225 + 400 = 625; c = 25."
  },
  {
    "id": "expanded-115",
    "domain": "geometry",
    "skill": "Circle area",
    "difficulty": "advanced",
    "prompt": "A circle has radius 7. Its area is kπ. What is k?",
    "options": [
      "47",
      "48",
      "49",
      "50"
    ],
    "answer": 2,
    "hint": "Use A = πr².",
    "explanation": "A = π × 7² = 49π, so k = 49."
  },
  {
    "id": "expanded-116",
    "domain": "geometry",
    "skill": "Cylinder volume",
    "difficulty": "advanced",
    "prompt": "A cylinder has radius 7 and height 12. Its volume is kπ. What is k?",
    "options": [
      "586",
      "587",
      "589",
      "588"
    ],
    "answer": 3,
    "hint": "Use V = πr²h.",
    "explanation": "V = π × 7² × 12 = 588π."
  },
  {
    "id": "expanded-117",
    "domain": "geometry",
    "skill": "Sine",
    "difficulty": "advanced",
    "prompt": "In a right triangle, sin θ = 3/5. The hypotenuse is 35. What is the side opposite θ?",
    "options": [
      "21",
      "19",
      "20",
      "22"
    ],
    "answer": 0,
    "hint": "Sine is opposite divided by hypotenuse.",
    "explanation": "Opposite = (3/5) × 35 = 21."
  },
  {
    "id": "expanded-118",
    "domain": "geometry",
    "skill": "Cosine",
    "difficulty": "advanced",
    "prompt": "In a right triangle, cos θ = 4/5. The hypotenuse is 60. What is the side adjacent to θ?",
    "options": [
      "46",
      "48",
      "47",
      "49"
    ],
    "answer": 1,
    "hint": "Cosine is adjacent divided by hypotenuse.",
    "explanation": "Adjacent = (4/5) × 60 = 48."
  },
  {
    "id": "expanded-119",
    "domain": "geometry",
    "skill": "Tangent",
    "difficulty": "advanced",
    "prompt": "In a right triangle, tan θ = 3/4. The side adjacent to θ is 28. What is the opposite side?",
    "options": [
      "19",
      "20",
      "21",
      "22"
    ],
    "answer": 2,
    "hint": "Tangent is opposite divided by adjacent.",
    "explanation": "Opposite = (3/4) × 28 = 21."
  },
  {
    "id": "expanded-120",
    "domain": "geometry",
    "skill": "Similar triangles",
    "difficulty": "advanced",
    "prompt": "Two similar triangles have corresponding sides 7 and 21. A second side in the smaller triangle is 12. What is the corresponding side in the larger triangle?",
    "options": [
      "34",
      "35",
      "37",
      "36"
    ],
    "answer": 3,
    "hint": "Find the ratio of corresponding sides.",
    "explanation": "The scale factor is 21/7 = 3. The requested side is 3 × 12 = 36."
  }
]);

MATH_BANK.push(...(window.ORBIT_EXTRA_QUESTIONS || []));

// ---------- Subjects: Math and Reading & Writing ----------
// Each subject has its own domains, bank and diagnostic. Practice attempts for both live in one
// attempts list; a question's domain says which subject it belongs to.
const RW_DOMAINS = {
  info: { name: 'Information & Ideas', short: 'Main ideas, inferences & evidence', symbol: '¶', weight: 26 },
  craft: { name: 'Craft & Structure', short: 'Words in context, purpose & paired texts', symbol: 'Aa', weight: 28 },
  expression: { name: 'Expression of Ideas', short: 'Transitions & using notes', symbol: '→', weight: 20 },
  conventions: { name: 'Standard English Conventions', short: 'Punctuation, verbs & sentence structure', symbol: ';', weight: 26 }
};
const RW_BANK = window.SCORELEAP_RW_QUESTIONS || [];
const RW_HINTS = window.SCORELEAP_RW_HINTS || {};
RW_BANK.forEach(question => { question.hint = RW_HINTS[question.skill] || 'Reread the question, then check each choice against the text.'; });
const SUBJECTS = {
  math: { name: 'Math', domains: MATH_DOMAINS, bank: MATH_BANK, secondsPerQuestion: 95, diagnosticName: 'SAT Math diagnostic' },
  rw: { name: 'Reading & Writing', domains: RW_DOMAINS, bank: RW_BANK, secondsPerQuestion: 71, diagnosticName: 'Reading & Writing diagnostic' }
};
const ALL_QUESTIONS = new Map([...MATH_BANK, ...RW_BANK].map(question => [question.id, question]));
const questionById = id => ALL_QUESTIONS.get(id);
const subjectOfDomain = domain => (RW_DOMAINS[domain] ? 'rw' : 'math');

let subject = 'math';
let DOMAINS = MATH_DOMAINS;
let QUESTION_BANK = MATH_BANK;
const isRw = () => subject === 'rw';
// Math diagnostic: 10 questions (3 Algebra, 3 Advanced Math, 2 Problem-Solving & Data, 2 Geometry & Trigonometry),
// two of them grid-in so a new student meets the answer box on day one (QA SL-03). R&W uses its diagnostic flags.
const MATH_DIAGNOSTIC = ['alg-01', 'alg-02', 'adv-01', 'adv-02', 'data-01', 'spr-data-018', 'geo-01', 'geo-02', 'spr-alg-007', 'adv-06'];
const diagnosticIds = () => (isRw()
  ? QUESTION_BANK.filter(question => question.diagnostic).map(question => question.id)
  : MATH_DIAGNOSTIC.filter(id => questionById(id)));
const inSubject = item => subjectOfDomain(item.domain) === subject;
const subjectAttempts = () => state.attempts.filter(inSubject);
// Math keeps its diagnostic in state.diagnostic (saved progress predates subjects); R&W uses state.rwDiagnostic.
const diagnosticState = () => (isRw() ? state.rwDiagnostic : state.diagnostic);

function applySubject() {
  const next = state.subject === 'rw' && RW_BANK.length ? 'rw' : 'math';
  const changed = next !== subject;
  subject = next;
  DOMAINS = SUBJECTS[subject].domains;
  QUESTION_BANK = SUBJECTS[subject].bank;
  document.documentElement.dataset.activeSubject = subject;
  document.querySelectorAll('[data-subject]').forEach(button => {
    const active = button.dataset.subject === subject;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const select = document.querySelector('#domain-select');
  if (select && select.dataset.forSubject !== subject) {
    select.innerHTML = `<option value="all">All domains</option>${Object.entries(DOMAINS).map(([id, domain]) => `<option value="${id}">${escapeHtml(domain.name)}</option>`).join('')}`;
    select.dataset.forSubject = subject;
  }
  const timerHint = document.querySelector('#timer-hint');
  if (timerHint) timerHint.textContent = `About ${SUBJECTS[subject].secondsPerQuestion} seconds per question`;
  return changed;
}

function setSubject(next) {
  if (next === subject || !SUBJECTS[next]) return;
  state.subject = next;
  saveState();
  applySubject();
  clearInterval(timerInterval);
  currentQuestion = null;
  document.querySelector('#question-card').innerHTML = `<div class="empty-practice"><h2>Ready when you are</h2><p>Choose a session style, then start with one question at a time.</p><button class="primary-button" type="button" data-start-practice>Start smart practice</button></div>`;
  routeTo(location.hash.slice(1) || 'home');
  showToast(`Switched to ${SUBJECTS[next].name}.`);
}

// Reading & Writing passages: "Text 1"/"Text 2" labels, "a | b" table rows, "• " bullet notes, ____ blanks.
function passageHtml(text) {
  if (!text) return '';
  const blank = value => escapeHtml(value).replace(/_{3,}/g, '<span class="blank" aria-label="blank">______</span>');
  const blocks = text.split(/\n\n+/).map(block => {
    const lines = block.split('\n');
    if (lines.length > 1 && lines.every(line => line.includes(' | '))) {
      const [head, ...rows] = lines.map(line => line.split(' | '));
      return `<table class="passage-table"><thead><tr>${head.map(cell => `<th scope="col">${blank(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((cell, i) => i ? `<td>${blank(cell)}</td>` : `<th scope="row">${blank(cell)}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
    }
    let html = '', list = [];
    const flush = () => { if (list.length) html += `<ul>${list.join('')}</ul>`; list = []; };
    lines.forEach(line => {
      if (line.startsWith('• ')) { list.push(`<li>${blank(line.slice(2))}</li>`); return; }
      flush();
      if (/^Text [12]$/.test(line.trim())) html += `<h3 class="passage-label">${escapeHtml(line.trim())}</h3>`;
      else if (line.trim()) html += `<p>${blank(line)}</p>`;
    });
    flush();
    return html;
  });
  return `<div class="passage">${blocks.join('')}</div>`;
}

function createDefaultState() {
  return {
    profile: null,
    diagnostic: { completed: false, answers: [], completedAt: null },
    rwDiagnostic: { completed: false, answers: [], completedAt: null },
    subject: 'math',
    attempts: [],
    studyDays: {},
    sessionMinutes: 0,
    lastQuestionId: null,
    tests: [],
    activeTest: null
  };
}

function loadUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (error) {
    console.warn('Orbit recovered from an invalid learner list.', error);
  }
  const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!legacy) return [];
  let name = 'Student';
  try { name = JSON.parse(legacy)?.profile?.name || name; } catch {}
  const migrated = [{ id: crypto.randomUUID(), name, pinHash: null }];
  localStorage.setItem(stateKey(migrated[0].id), legacy);
  localStorage.setItem(USERS_KEY, JSON.stringify(migrated));
  localStorage.removeItem(LEGACY_STORAGE_KEY);
  return migrated;
}

function saveUsers() {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function initialUserId() {
  const remembered = sessionStorage.getItem(SESSION_KEY);
  if (users.some(user => user.id === remembered)) return remembered;
  return remembered === null && users.length === 1 && !users[0].pinHash ? users[0].id : null;
}

// ponytail: PIN is a per-device lock between learners, not account security; real accounts need a backend.
async function hashPin(id, pin) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${id}:${pin}`));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}

function loadState() {
  if (!currentUserId) return createDefaultState();
  try {
    const saved = JSON.parse(localStorage.getItem(stateKey(currentUserId)));
    if (!saved || typeof saved !== 'object') return createDefaultState();
    return {
      ...createDefaultState(),
      ...saved,
      diagnostic: { ...createDefaultState().diagnostic, ...(saved.diagnostic || {}) },
      rwDiagnostic: { ...createDefaultState().rwDiagnostic, ...(saved.rwDiagnostic || {}) },
      attempts: Array.isArray(saved.attempts) ? saved.attempts : [],
      studyDays: saved.studyDays && typeof saved.studyDays === 'object' ? saved.studyDays : {},
      tests: Array.isArray(saved.tests) ? saved.tests : []
    };
  } catch (error) {
    console.warn('Orbit recovered from invalid saved progress.', error);
    return createDefaultState();
  }
}

let users = loadUsers();
let currentUserId = initialUserId();
let state = loadState();
let currentQuestion = null;
let selectedAnswer = null;
let hintShown = false;
let questionAnswered = false;
let questionStartedAt = 0;
let timerInterval = null;
let diagnosticIndex = -1;
let diagnosticAnswers = [];
let toastTimeout = null;

function saveState() {
  if (!currentUserId) return;
  state.updatedAt = new Date().toISOString();
  localStorage.setItem(stateKey(currentUserId), JSON.stringify(state));
  Cloud.queue(currentUserId);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]);
}

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

const roundMinutes = minutes => Math.round(Number(minutes || 0) * 10) / 10;
// One decimal at most: 13.299999999999995 shows as 13.3, 12 as 12 (QA SL-04).
const formatMinutes = minutes => roundMinutes(minutes).toLocaleString(undefined, { maximumFractionDigits: 1 });

function recordStudy(minutes = 2) {
  const key = todayKey();
  state.studyDays[key] = roundMinutes((state.studyDays[key] || 0) + minutes);
  state.sessionMinutes = roundMinutes(state.sessionMinutes + minutes);
}

function domainStats(domain) {
  const attempts = state.attempts.filter(attempt => attempt.domain === domain);
  const correct = attempts.filter(attempt => attempt.correct).length;
  const diagnostic = (subjectOfDomain(domain) === 'rw' ? state.rwDiagnostic : state.diagnostic).answers.filter(answer => answer.domain === domain);
  const diagnosticCorrect = diagnostic.filter(answer => answer.correct).length;
  const total = attempts.length + diagnostic.length;
  const totalCorrect = correct + diagnosticCorrect;
  return { total, correct: totalCorrect, accuracy: total ? Math.round(totalCorrect / total * 100) : 0 };
}

function overallStats() {
  const attempts = subjectAttempts(), answers = diagnosticState().answers;
  const practiceCorrect = attempts.filter(attempt => attempt.correct).length;
  const diagnosticCorrect = answers.filter(answer => answer.correct).length;
  const total = attempts.length + answers.length;
  return { total, correct: practiceCorrect + diagnosticCorrect, accuracy: total ? Math.round((practiceCorrect + diagnosticCorrect) / total * 100) : 0 };
}

// The learner's own latest SAT/PSAT Math score, or null if they haven't entered one (QA SL-09).
const validScore = value => (Number.isFinite(value) && value >= 200 && value <= 800 ? value : null);
function estimatedScore() {
  return validScore(state.profile?.startingScore);
}

function daysUntilTest() {
  if (!state.profile?.testDate) return null;
  const target = new Date(`${state.profile.testDate}T12:00:00`);
  return Math.max(0, Math.ceil((target - new Date()) / 86400000));
}

function activeStreak() {
  let streak = 0;
  const cursor = new Date();
  if (!state.studyDays[todayKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
  while (state.studyDays[todayKey(cursor)]) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 2300);
}

function routeTo(route) {
  const valid = ['home', 'practice', 'review', 'progress', 'test'];
  const next = valid.includes(route) ? route : 'home';
  document.querySelectorAll('.view').forEach(view => view.classList.toggle('active', view.id === `view-${next}`));
  document.querySelectorAll('[data-route]').forEach(button => {
    const active = button.dataset.route === next;
    button.classList.toggle('active', active);
    if (button.classList.contains('nav-button')) active ? button.setAttribute('aria-current', 'page') : button.removeAttribute('aria-current');
  });
  if (location.hash !== `#${next}`) history.replaceState(null, '', `#${next}`);
  applySubject();
  document.querySelector('#profile-panel').hidden = true;
  document.querySelector('#profile-button').setAttribute('aria-expanded', 'false');
  if (next === 'home') renderHome();
  if (next === 'review') renderReview();
  if (next === 'progress') { renderProgress(); renderResources(); }
  if (next === 'test') renderTest();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  document.querySelector('#main-content').focus({ preventScroll: true });
}

function renderHome() {
  applySubject();
  const profile = state.profile || { name: 'Student', startingScore: null, targetScore: null };
  const start = validScore(profile.startingScore), goal = validScore(profile.targetScore);
  const days = daysUntilTest();
  const weakest = Object.keys(DOMAINS).sort((a, b) => domainStats(a).accuracy - domainStats(b).accuracy)[0];
  const hasData = diagnosticState().completed || subjectAttempts().length;
  const setText = (selector, text) => { document.querySelector(selector).textContent = text; };

  setText('#profile-initial', profile.name.slice(0, 1).toUpperCase());
  setText('#home-title', start && goal && goal > start ? `Let’s build your next ${goal - start} points, ${profile.name}.` : `Let’s find your starting point, ${profile.name}.`);
  setText('#home-lede', days === null ? 'Short, focused practice based on what you need most.' : days === 0 ? 'Test day is here. Keep today light and trust your preparation.' : `${days} day${days === 1 ? '' : 's'} until test day. Small focused sessions add up.`);
  document.querySelector('.goal-chip').hidden = !(start || goal);
  setText('#goal-current', start ?? '—');
  setText('#goal-target', goal ?? '—');
  setText('#score-title', start ? 'Your latest SAT Math score' : 'Your SAT Math score');
  setText('#score-unit', start ? 'you entered' : 'not entered');
  setText('#estimated-score', start ?? '—');
  setText('#points-to-go', start && goal ? (goal > start ? `${goal - start} points to your goal` : 'Goal reached') : goal ? `Goal: ${goal}` : 'No score entered yet');
  setText('#score-message', start
    ? 'The score you entered from a real or official practice test. Practice accuracy is tracked separately; use Bluebook to measure score growth.'
    : 'Add your latest SAT, PSAT or Bluebook Math score in settings when you have one. The diagnostic places your study path; it doesn’t estimate a score.');
  setText('#trend-badge', start ? 'Entered by you' : 'No score yet');
  const progress = start && goal && goal <= start ? 100 : 0;
  document.querySelector('#score-track-fill').style.width = `${progress}%`;
  document.querySelector('#score-ring').style.setProperty('--score-angle', `${Math.max(18, progress * 3.6)}deg`);
  setText('#track-start', start ? `${start} latest` : 'Latest: not entered');
  setText('#track-goal', goal ? `${goal} goal` : 'Goal: not set');
  if (isRw()) {
    const stats = overallStats();
    document.querySelector('#home-title').textContent = `Let’s sharpen your reading and writing, ${profile.name}.`;
    document.querySelector('.goal-chip').hidden = true;
    document.querySelector('#score-title').textContent = 'Reading & Writing accuracy';
    document.querySelector('#score-unit').textContent = 'accuracy';
    document.querySelector('#estimated-score').textContent = stats.total ? `${stats.accuracy}%` : '—';
    document.querySelector('#points-to-go').textContent = stats.total ? `${stats.total} question${stats.total === 1 ? '' : 's'} answered` : 'No questions yet';
    document.querySelector('#score-message').textContent = 'Practice accuracy across the four Reading and Writing domains. Your score goal in settings is for Math; use Bluebook to measure your full SAT score.';
    document.querySelector('#trend-badge').textContent = diagnosticState().completed ? 'Diagnostic done' : 'Not started';
    document.querySelector('#score-track-fill').style.width = `${stats.accuracy}%`;
    document.querySelector('#score-ring').style.setProperty('--score-angle', `${Math.max(18, stats.accuracy * 3.6)}deg`);
    document.querySelector('#track-start').textContent = '0%';
    document.querySelector('#track-goal').textContent = '100%';
  }

  const diagnosticDone = diagnosticState().completed;
  const missionTitle = diagnosticDone ? `Strengthen ${DOMAINS[weakest].name}` : 'Find your starting point';
  const missionCopy = diagnosticDone ? `Your current practice shows the biggest opportunity in ${DOMAINS[weakest].short.toLowerCase()}. Scoreleap will start there and adjust as you improve.` : `Take a ${diagnosticIds().length}-question ${isRw() ? 'Reading & Writing ' : ''}diagnostic so Scoreleap can build a study path around your strengths and gaps.`;
  document.querySelector('#mission-title').textContent = missionTitle;
  document.querySelector('#mission-copy').textContent = missionCopy;
  document.querySelector('#mission-button').innerHTML = diagnosticDone ? 'Start focused practice <span aria-hidden="true">→</span>' : 'Start diagnostic <span aria-hidden="true">→</span>';

  document.querySelector('#focus-grid').innerHTML = Object.entries(DOMAINS).map(([id, domain]) => {
    const stats = domainStats(id);
    const description = stats.total ? `${stats.accuracy}% accuracy · ${stats.total} answered` : domain.short;
    return `<button class="focus-card ${hasData && id === weakest ? 'recommended' : ''}" type="button" data-focus-domain="${id}">
      ${hasData && id === weakest ? '<span class="recommend-label">Best next step</span>' : ''}
      <span class="domain-symbol" aria-hidden="true">${domain.symbol}</span><strong>${domain.name}</strong><small>${description}</small>
    </button>`;
  }).join('');

  const due = dueReviews().length, chip = document.querySelector('#review-due-chip');
  chip.hidden = !due;
  chip.innerHTML = `<span aria-hidden="true">↻</span> ${due} question${due === 1 ? '' : 's'} due for spaced review <span aria-hidden="true">→</span>`;
  renderWeek();
}

function renderWeek() {
  const labels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const now = new Date();
  const sunday = new Date(now);
  sunday.setDate(now.getDate() - now.getDay());
  let weekMinutes = 0;
  document.querySelector('#week-dots').innerHTML = labels.map((label, index) => {
    const day = new Date(sunday);
    day.setDate(sunday.getDate() + index);
    const minutes = state.studyDays[todayKey(day)] || 0;
    weekMinutes += minutes;
    return `<span class="day-dot ${minutes ? 'done' : ''}"><i>${minutes ? '✓' : ''}</i>${label}</span>`;
  }).join('');
  const streak = activeStreak();
  document.querySelector('#streak-count').textContent = streak ? `${streak}-day study streak` : 'Start your streak';
  document.querySelector('#weekly-minutes').textContent = formatMinutes(weekMinutes);
}

function practicePool() {
  const mode = document.querySelector('input[name="practice-mode"]:checked')?.value || 'adaptive';
  const domain = document.querySelector('#domain-select').value;
  let pool = QUESTION_BANK.filter(question => domain === 'all' || question.domain === domain);
  if (mode === 'due') {
    const dueIds = new Set(dueReviews().map(item => item.questionId));
    pool = pool.filter(question => dueIds.has(question.id));
    if (!pool.length) {
      const next = reviewSchedule().length ? ` The next review is ${shortDate(nextReviewDate())}.` : '';
      showToast(`Nothing is due for review in that selection.${next} Starting a smart mix instead.`);
      pool = QUESTION_BANK.filter(question => domain === 'all' || question.domain === domain);
    }
  }
  if (mode === 'mistakes') {
    const missedIds = new Set(outstandingMistakes().map(attempt => attempt.questionId));
    pool = pool.filter(question => missedIds.has(question.id));
    if (!pool.length) {
      showToast('No missed questions in that selection yet. Starting a smart mix instead.');
      pool = QUESTION_BANK.filter(question => domain === 'all' || question.domain === domain);
    }
  }
  // SAT-length Reading & Writing questions are kept for timed tests, so they stay new there. They come back
  // in practice only through review and the mistake journal.
  if (mode !== 'due' && mode !== 'mistakes') pool = pool.filter(question => !question.satLength);
  return pool;
}

// Smart mix draws from all four domains, weighted toward weaker ones (QA SL-08). A domain at 50% accuracy comes
// up about twice as often as one at 100%; an untried domain counts as 55%.
function pickSmartDomain(candidates) {
  const domains = [...new Set(candidates.map(question => question.domain))];
  if (domains.length < 2) return candidates;
  const weights = domains.map(domain => { const stats = domainStats(domain); return 120 - (stats.total ? stats.accuracy : 55); });
  let roll = Math.random() * weights.reduce((sum, w) => sum + w, 0);
  const chosen = domains.find((domain, i) => (roll -= weights[i]) < 0) || domains[domains.length - 1];
  return candidates.filter(question => question.domain === chosen);
}

// Today's practice in this subject (not timed tests), oldest first.
const practiceToday = () => state.attempts.filter(attempt => attempt.source !== 'test' && attempt.date?.slice(0, 10) === todayKey() && inSubject(attempt));

function chooseQuestion(preferredId = null) {
  clearInterval(timerInterval);
  if (!canPractice()) { renderPracticeLocked(); openPass(passActive() && isRw() ? 'rw' : 'daily'); return; }
  let pool = practicePool();
  const level = document.querySelector('#difficulty-select')?.value || 'all';
  if (level !== 'all') {
    const filtered = pool.filter(q => q.difficulty === level);
    if (filtered.length) pool = filtered;
  }
  if (!pool.length) return;
  const recentIds = new Set(state.attempts.slice(-5).map(attempt => attempt.questionId));
  const seen = new Set(state.attempts.map(a => a.questionId));
  const unseen = pool.filter(q => !seen.has(q.id) && q.id !== state.lastQuestionId);
  const fresh = unseen.length ? unseen : pool.filter(question => !recentIds.has(question.id) && question.id !== state.lastQuestionId);
  let candidates = fresh.length ? fresh : pool.filter(question => question.id !== state.lastQuestionId);
  const lastFamily = questionById(state.lastQuestionId)?.family;
  if (lastFamily) { const other = candidates.filter(question => question.family !== lastFamily); if (other.length) candidates = other; }
  const mode = document.querySelector('input[name="practice-mode"]:checked')?.value || 'adaptive';
  if (!preferredId && (mode === 'adaptive' || mode === 'mixed')) {
    const today = practiceToday();
    if (mode === 'adaptive' && document.querySelector('#domain-select').value === 'all') candidates = pickSmartDomain(candidates);
    // Don't repeat a skill template already practiced today while other skills are available (QA SL-07).
    const skillsToday = new Set(today.map(attempt => attempt.skill));
    const newSkills = candidates.filter(question => !skillsToday.has(question.skill));
    if (newSkills.length) candidates = newSkills;
    // Math: a grid-in at least every fourth question, like the SAT's share of answer-box questions (QA SL-03).
    if (!isRw() && !today.slice(-3).some(attempt => isSpr(questionById(attempt.questionId)))) {
      const gridIns = candidates.filter(isSpr);
      if (gridIns.length) candidates = gridIns;
    }
  }
  currentQuestion = preferredId ? questionById(preferredId) : (candidates.length ? candidates : pool)[Math.floor(Math.random() * (candidates.length || pool.length))];
  selectedAnswer = null;
  hintShown = false;
  questionAnswered = false;
  questionStartedAt = Date.now();
  state.lastQuestionId = currentQuestion.id;
  saveState();
  renderQuestion();
  startTimer();
}

function renderQuestion() {
  if (!currentQuestion) return;
  const domain = DOMAINS[currentQuestion.domain];
  const letters = ['A', 'B', 'C', 'D'];
  document.querySelector('#question-card').innerHTML = `
    <div class="question-meta"><span>${domain.name} · ${escapeHtml(currentQuestion.skill)}${isSpr(currentQuestion) ? ' · Grid-in' : ''}</span><span class="difficulty">${currentQuestion.difficulty}</span><span class="question-timer" id="question-timer">0:00</span></div>
    ${passageHtml(currentQuestion.passage)}
    <h2 class="question-prompt${currentQuestion.passage ? ' with-passage' : ''}">${escapeHtml(currentQuestion.prompt)}</h2>
    ${currentQuestion.figure ? figureHtml(currentQuestion.figure) : ''}
    ${isSpr(currentQuestion)
      ? `<div class="spr-box"><label for="spr-input">Your answer <small>Grid-in</small></label><input id="spr-input" class="spr-input" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="6"><p class="spr-preview" id="spr-preview"></p><p class="spr-rules">${SPR_RULES}</p></div>`
      : `<div class="options" role="radiogroup" aria-label="Answer choices">
      ${currentQuestion.options.map((option, index) => `<button class="option" type="button" role="radio" aria-checked="false" data-answer="${index}"><span class="option-letter">${letters[index]}</span><span>${escapeHtml(option)}</span></button>`).join('')}
    </div>`}
    <div id="question-support" aria-live="polite"></div>
    <details class="hint-box"><summary>${isRw() ? 'Strategy guide & study tips' : 'Formula guide & study tips'}</summary><p>${studyGuide(currentQuestion.domain)}</p>${isRw() ? '<p>Read the question first so you know what to look for, then read the text. Predict an answer before you look at the choices, and eliminate any choice the text doesn’t support.</p>' : `<p>Write down what the question asks. Choose a method, work it out on paper, then check your answer in the original problem.</p><p><b>Desmos strategy:</b> ${DESMOS_TIP}</p>`}<p><b>Free resources for this topic</b></p><ul class="resource-links">${resourceLinks(currentQuestion.domain)}</ul></details>
    <div class="question-actions"><button class="hint-button" type="button" id="show-hint">Give me a hint</button><button class="primary-button" type="button" id="check-answer" disabled>Check answer</button></div>`;
}

function startTimer() {
  const timed = document.querySelector('#timer-toggle').checked;
  const timer = document.querySelector('#question-timer');
  if (!timer) return;
  timer.hidden = !timed;
  if (!timed) return;
  const update = () => {
    const seconds = Math.floor((Date.now() - questionStartedAt) / 1000);
    timer.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    timer.style.color = seconds > SUBJECTS[subject].secondsPerQuestion ? 'var(--red)' : '';
  };
  update();
  timerInterval = setInterval(update, 1000);
}

function selectAnswer(index) {
  if (questionAnswered) return;
  selectedAnswer = index;
  document.querySelectorAll('.option').forEach((option, optionIndex) => {
    const active = optionIndex === index;
    option.classList.toggle('selected', active);
    option.setAttribute('aria-checked', String(active));
  });
  document.querySelector('#check-answer').disabled = false;
}

function showHint() {
  if (!currentQuestion || questionAnswered) return;
  document.querySelector('#question-support').innerHTML = `<div class="hint-box"><strong>Tutor hint:</strong> ${escapeHtml(currentQuestion.hint)}</div>`;
  document.querySelector('#show-hint').disabled = true;
  hintShown = true;
}

function submitAnswer() {
  if (!currentQuestion || questionAnswered) return;
  const spr = isSpr(currentQuestion);
  let response = selectedAnswer;
  if (spr) {
    response = document.querySelector('#spr-input').value.trim();
    const parsed = parseSpr(response);
    if (parsed.error) { document.querySelector('#spr-preview').textContent = parsed.error; return; }
    document.querySelector('#spr-input').disabled = true;
  } else if (selectedAnswer === null) return;
  clearInterval(timerInterval);
  questionAnswered = true;
  const correct = responseCorrect(currentQuestion, response);
  const why = correct ? null : mistakeFor(currentQuestion, response);
  if (spr) document.querySelector('#spr-input').classList.add(correct ? 'correct' : 'incorrect');
  const seconds = Math.max(1, Math.round((Date.now() - questionStartedAt) / 1000));
  state.attempts.push({ questionId: currentQuestion.id, domain: currentQuestion.domain, skill: currentQuestion.skill, correct, selected: response, seconds, date: new Date().toISOString() });
  recordStudy(Math.round(Math.min(seconds, 1800) / 60 * 10) / 10);
  saveState();
  document.querySelectorAll('.option').forEach((option, index) => {
    option.disabled = true;
    if (index === currentQuestion.answer) option.classList.add('correct');
    if (index === selectedAnswer && !correct) option.classList.add('incorrect');
  });
  document.querySelector('#question-support').innerHTML = `<div class="feedback-box ${correct ? 'correct' : 'incorrect'}"><strong>${correct ? 'Correct — check your reasoning below.' : 'Let’s work through it.'}</strong><p>Answer: ${escapeHtml(spr ? currentQuestion.answer : currentQuestion.options[currentQuestion.answer])}</p>${correct ? '' : yourAnswerNote(currentQuestion, response, why)}<p>${escapeHtml(currentQuestion.explanation)}</p>${currentQuestion.rule ? `<p><b>Rule:</b> ${escapeHtml(currentQuestion.rule)}</p>` : (hintShown ? '' : `<p><b>Remember:</b> ${escapeHtml(currentQuestion.hint)}</p>`)}<label for="reflection">What will you remember next time?</label><textarea id="reflection" rows="2" maxlength="300" placeholder="${isRw() ? 'Example: check whether both sides of a semicolon are complete sentences.' : 'Example: subtract the fixed fee before dividing.'}"></textarea><button class="secondary-button" type="button" id="save-reflection">Save my note</button></div>`;
  const actions = document.querySelector('.question-actions');
  actions.innerHTML = `<button class="secondary-button" type="button" id="similar-question">Try a similar question</button><button class="primary-button" type="button" id="next-question">Next question →</button>`;
  const today = state.attempts.filter(a => a.source !== 'test' && a.date.slice(0, 10) === todayKey()).length;
  document.querySelector('#question-support').insertAdjacentHTML('beforeend', `<p class="hint-box">${today} question${today === 1 ? '' : 's'} practiced today · ${today >= 10 ? 'Daily goal reached. Take a break or keep learning.' : `${10 - today} more to your daily goal of 10.`}</p>`);
}

// Free resources picked from StudentSuite/awesome-study-resources (Mathematics, Statistics, STEM tools).
const RESOURCES = {
  all: [
    { name: 'Khan Academy Official Digital SAT', url: 'https://www.khanacademy.org/digital-sat', use: 'Free official lessons and practice, made with College Board.' },
    { name: 'Desmos Graphing Calculator', url: 'https://www.desmos.com/calculator', use: 'The same calculator built into the digital SAT. Practice with it here.' }
  ],
  algebra: [
    { name: 'Paul’s Online Math Notes: Algebra', url: 'https://tutorial.math.lamar.edu/Classes/Alg/Alg.aspx', use: 'Worked examples for equations, inequalities, lines, and systems.' }
  ],
  advanced: [
    { name: 'Khan Academy: Algebra 2 (Advanced Math topics)', url: 'https://www.khanacademy.org/math/algebra2', use: 'Quadratics, polynomials, exponential growth, radicals, rational equations, and functions.' }
  ],
  data: [
    { name: 'Khan Academy Statistics & Probability', url: 'https://www.khanacademy.org/math/statistics-probability', use: 'Lessons on mean, median, spread, and probability.' },
    { name: 'Seeing Theory (Brown University)', url: 'https://seeing-theory.brown.edu/', use: 'Interactive visuals of probability and distributions.' },
    { name: 'OpenIntro Statistics', url: 'https://www.openintro.org/book/os/', use: 'Free open-source statistics textbook.' }
  ],
  info: [
    { name: 'Purdue OWL: Reading Strategies', url: 'https://owl.purdue.edu/owl/general_writing/the_writing_process/reading_strategies/index.html', use: 'How to find a writer’s main point and the evidence behind it.' }
  ],
  craft: [
    { name: 'Merriam-Webster Dictionary', url: 'https://www.merriam-webster.com/', use: 'Check the different meanings of a word and example sentences for each.' }
  ],
  expression: [
    { name: 'Purdue OWL: Transitional Devices', url: 'https://owl.purdue.edu/owl/general_writing/mechanics/transitions_and_transitional_devices/index.html', use: 'Transition words grouped by the relationship they signal.' }
  ],
  conventions: [
    { name: 'Purdue OWL: Punctuation', url: 'https://owl.purdue.edu/owl/general_writing/punctuation/index.html', use: 'Commas, semicolons, colons and apostrophes, with examples.' },
    { name: 'Purdue OWL: Subject-Verb Agreement', url: 'https://owl.purdue.edu/owl/general_writing/grammar/subject_verb_agreement.html', use: 'How to find the subject and match the verb to it.' }
  ],
  rwAll: [
    { name: 'Khan Academy Official Digital SAT', url: 'https://www.khanacademy.org/digital-sat', use: 'Free official lessons and practice, made with College Board.' }
  ],
  geometry: [
    { name: 'GeoGebra Geometry', url: 'https://www.geogebra.org/geometry', use: 'Draw triangles, circles, and angles to see why formulas work.' },
    { name: 'Mathigon', url: 'https://mathigon.org/courses', use: 'Interactive lessons on triangles, circles, and trigonometry.' }
  ]
};

const DESMOS_TIP = 'On the digital SAT, a Desmos graphing calculator is built into every Math question. To check an equation, graph each side as its own line and read where they cross. To find a quadratic’s vertex or zeros, graph it and tap the points.';

const resourceItem = item => `<li><a href="${item.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.name)} <span aria-hidden="true">↗</span></a><small>${escapeHtml(item.use)}</small></li>`;

function resourceLinks(domain) {
  return [...RESOURCES[domain], ...RESOURCES[subjectOfDomain(domain) === 'rw' ? 'rwAll' : 'all']].map(resourceItem).join('');
}

function renderResources() {
  const groups = [...Object.entries(DOMAINS).map(([key, domain]) => [domain.name, RESOURCES[key]]), ['Every domain', RESOURCES[isRw() ? 'rwAll' : 'all']]];
  document.querySelector('#resource-list').innerHTML = groups.map(([title, items]) =>
    `<div class="resource-group"><h3>${title}</h3><ul class="resource-links">${items.map(resourceItem).join('')}</ul></div>`
  ).join('');
}

function studyGuide(domain) {
  return {
    algebra: 'Linear equations: do the same operation to both sides. Slope = change in y ÷ change in x. Line: y = mx + b. Systems: substitution or elimination. Reverse an inequality only when multiplying or dividing by a negative number.',
    advanced: 'Quadratics: set each factor equal to zero. Vertex form: a(x − h)² + k. Vertex x-coordinate: −b/(2a). Exponents: multiply same bases → add powers; divide → subtract powers. Growth model: initial amount × (1 + rate)^time. Check radical solutions in the original equation.',
    geometry: 'Triangle area = bh/2. Circle area = πr²; circumference = 2πr. Cylinder volume = πr²h. Right triangles: a² + b² = c². SOH-CAH-TOA: sin = opposite/hypotenuse, cos = adjacent/hypotenuse, tan = opposite/adjacent. Similar figures: lengths scale by k, areas by k².',
    data: 'Percent change = (new − old)/old × 100%. Mean = sum/count. Probability = favorable outcomes/total outcomes. Keep units consistent. Residual = observed − predicted.',
    info: 'Main idea: the claim the whole text supports, not one detail. Inference: what must be true based only on the text. Evidence: choose the statement that directly supports the claim. Tables: read titles and labels, and compare percentages when groups differ in size.',
    craft: 'Words in context: predict a word, then match its meaning, not its most common use. Purpose and structure: ask what job a sentence does (example, cause, test, result). Paired texts: decide whether the second writer agrees, disagrees, or adds a condition.',
    expression: 'Transitions: name the relationship first (result: therefore, thus; contrast: however, by contrast; example: for example; sequence: next, then). Notes questions: reread the goal and pick the choice that meets it using accurate details.',
    conventions: 'A comma alone can’t join two complete sentences. A semicolon joins two complete sentences. A colon follows a complete sentence and introduces a list or explanation. Match verbs to the real subject, keep tense consistent, and keep list items parallel.'
  }[domain];
}

function similarQuestion() {
  if (!currentQuestion) return;
  const sameSkill = QUESTION_BANK.filter(q => q.id !== currentQuestion.id && q.skill === currentQuestion.skill && !q.satLength);
  const alternatives = sameSkill.length ? sameSkill : QUESTION_BANK.filter(q => q.id !== currentQuestion.id && q.domain === currentQuestion.domain && q.difficulty === currentQuestion.difficulty);
  const unseen = alternatives.filter(q => !state.attempts.some(a => a.questionId === q.id));
  const pool = unseen.length ? unseen : alternatives;
  if (!pool.length) return chooseQuestion();
  chooseQuestion(pool[Math.floor(Math.random() * pool.length)].id);
}

// Every answered question in time order: diagnostic answers (dated when the diagnostic was finished) plus practice
// and timed-test attempts. Diagnostic misses enter review and spaced repetition like any other miss (QA SL-02).
function answerHistory() {
  const diagnostics = [state.diagnostic, state.rwDiagnostic].flatMap(diagnostic => (diagnostic?.completed && diagnostic.completedAt
    ? diagnostic.answers.map(answer => ({ ...answer, date: diagnostic.completedAt, source: 'diagnostic' }))
    : []));
  return [...diagnostics, ...state.attempts]
    .map((attempt, order) => ({ attempt, order, time: Date.parse(attempt.date) || 0 }))
    .sort((a, b) => a.time - b.time || a.order - b.order)
    .map(item => item.attempt);
}

function outstandingMistakes() {
  const status = new Map();
  answerHistory().forEach(attempt => status.set(attempt.questionId, attempt));
  return [...status.values()].filter(attempt => !attempt.correct && inSubject(attempt)).reverse();
}

// Questions that were missed at some point and answered correctly later. A first-try correct answer is not a
// recovery (QA SL-01).
function recoveredQuestions() {
  const missed = new Set(), recovered = new Set();
  for (const attempt of answerHistory()) {
    if (!inSubject(attempt)) continue;
    if (!attempt.correct) { missed.add(attempt.questionId); recovered.delete(attempt.questionId); }
    else if (missed.has(attempt.questionId)) recovered.add(attempt.questionId);
  }
  return recovered;
}

// The domain whose accuracy has improved most, comparing the first half of its answers with the second half.
// Needs at least 8 answers in the domain across two or more days; otherwise null (QA SL-05).
function bestGrowthDomain() {
  let best = null;
  const history = answerHistory();
  for (const domain of Object.keys(DOMAINS)) {
    const answers = history.filter(attempt => attempt.domain === domain);
    if (answers.length < 8 || new Set(answers.map(attempt => String(attempt.date).slice(0, 10))).size < 2) continue;
    const half = Math.floor(answers.length / 2);
    const rate = list => list.filter(attempt => attempt.correct).length / list.length;
    const growth = rate(answers.slice(half)) - rate(answers.slice(0, half));
    if (growth >= 0.1 && (!best || growth > best.growth)) best = { domain, growth };
  }
  return best?.domain || null;
}

function renderReview() {
  applySubject();
  const mistakes = outstandingMistakes();
  const schedule = reviewSchedule(), plans = new Map(schedule.map(item => [item.questionId, item])), due = schedule.filter(item => item.due <= Date.now());
  document.querySelector('#review-due-panel').innerHTML = !schedule.length ? '' : `<div><span class="eyebrow">Spaced review</span><h2>${due.length ? `${due.length} question${due.length === 1 ? '' : 's'} due today` : `Nothing due today. Next review ${shortDate(nextReviewDate())}.`}</h2><p>Missed questions come back after 1, then 3, 7, and 21 days. Get a question right at each review and it counts as mastered.</p></div>${due.length ? '<button class="primary-button" type="button" data-review-due>Start spaced review</button>' : ''}`;
  const resolved = recoveredQuestions();
  const growth = bestGrowthDomain();
  const started = Object.keys(DOMAINS).filter(domain => domainStats(domain).total);
  const focus = started.sort((a, b) => domainStats(a).accuracy - domainStats(b).accuracy)[0];
  const areaCard = growth
    ? `<article class="summary-card"><strong>${DOMAINS[growth].name}</strong><small>Best growth area</small></article>`
    : `<article class="summary-card"><strong>${focus ? DOMAINS[focus].name : '—'}</strong><small>${focus ? 'Current focus (lowest accuracy so far)' : 'Current focus: take the diagnostic'}</small></article>`;
  document.querySelector('#review-summary').innerHTML = `
    <article class="summary-card"><strong>${mistakes.length}</strong><small>Ready to retry</small></article>
    <article class="summary-card"><strong>${due.length}</strong><small>Due for review today</small></article>
    <article class="summary-card"><strong>${resolved.size}</strong><small>Questions recovered</small></article>
    ${areaCard}`;
  const container = document.querySelector('#mistake-list');
  if (!mistakes.length) {
    container.innerHTML = `<div class="empty-state"><span class="empty-icon" aria-hidden="true">✓</span><h2>Your review queue is clear</h2><p>Missed diagnostic and practice questions will appear here with the concept and explanation.</p><button class="primary-button" type="button" data-route="practice">Start practice</button></div>`;
    return;
  }
  container.innerHTML = mistakes.map(attempt => {
    const question = questionById(attempt.questionId);
    if (!question) return '';
    const why = mistakeFor(question, attempt.selected), plan = plans.get(question.id);
    const planText = plan ? `${plan.due <= Date.now() ? 'Due for review today' : `Next review ${shortDate(plan.due)}`} · review ${plan.step + 1} of ${REVIEW_INTERVALS.length}` : '';
    return `<article class="mistake-item"><div><span class="mistake-domain">${DOMAINS[question.domain].name} · ${escapeHtml(question.skill)}${planText ? ` · ${planText}` : ''}</span>${question.passage ? `<details class="review-passage"><summary>Show the text</summary>${passageHtml(question.passage)}</details>` : ''}<h3>${escapeHtml(question.prompt)}</h3>${yourAnswerNote(question, attempt.selected, why)}<p>${escapeHtml(question.explanation)}</p>${question.rule ? `<p><b>Rule:</b> ${escapeHtml(question.rule)}</p>` : ''}${attempt.note ? `<p><b>My takeaway:</b> ${escapeHtml(attempt.note)}</p>` : ''} </div><button class="secondary-button" type="button" data-retry="${question.id}">Retry question</button></article>`;
  }).join('');
}

function renderProgress() {
  applySubject();
  const stats = overallStats();
  const attempts = subjectAttempts(), diagnostic = diagnosticState();
  const averageSeconds = attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + (attempt.seconds || 0), 0) / attempts.length) : 0;
  const totalMinutes = Object.values(state.studyDays).reduce((sum, minutes) => sum + Number(minutes || 0), 0);
  document.querySelector('#metrics-grid').innerHTML = `
    <article class="metric-card"><strong>${isRw() ? attempts.length : estimatedScore() ?? '—'}</strong><small>${isRw() ? 'Questions answered' : estimatedScore() ? 'Latest Math score (you entered)' : 'Math score not entered'}</small></article>
    <article class="metric-card"><strong>${stats.accuracy}%</strong><small>Overall accuracy</small></article>
    <article class="metric-card"><strong>${averageSeconds || '—'}${averageSeconds ? 's' : ''}</strong><small>Average pace</small></article>
    <article class="metric-card"><strong>${formatMinutes(totalMinutes)}</strong><small>Minutes practiced</small></article>`;
  document.querySelector('#domain-progress-list').innerHTML = Object.entries(DOMAINS).map(([id, domain]) => {
    const stats = domainStats(id);
    return `<div class="domain-progress-row"><strong>${domain.name}</strong><div class="progress-bar"><i style="width:${stats.accuracy}%"></i></div><span>${stats.total ? `${stats.accuracy}%` : 'Not started'}</span></div>`;
  }).join('');
  const history = [
    ...diagnostic.answers.length ? [{ date: diagnostic.completedAt, name: SUBJECTS[subject].diagnosticName, result: `${diagnostic.answers.filter(item => item.correct).length}/${diagnostic.answers.length}`, good: true }] : [],
    ...state.tests.filter(record => testSubject(record) === subject).slice(-3).reverse().map(record => { const { correct, total } = testScore(record); return { date: record.date, name: record.kind === 'section' ? TEST_SETUP[subject].sectionName : 'Timed practice module', result: `${correct}/${total}`, good: correct / total >= 0.7 }; }),
    ...attempts.slice(-12).reverse().map(attempt => ({ date: attempt.date, name: questionById(attempt.questionId)?.skill || 'Practice question', result: attempt.correct ? 'Correct' : 'Missed', good: attempt.correct }))
  ];
  document.querySelector('#history-list').innerHTML = history.length ? history.map(item => `<div class="history-row"><time>${new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time><strong>${escapeHtml(item.name)}</strong><span class="history-result ${item.good ? 'good' : ''}">${item.result}</span></div>`).join('') : '<div class="empty-state">Complete the diagnostic or a practice question to start your history.</div>';
}

let diagnosticQuestions = [];

function openDiagnostic() {
  diagnosticQuestions = diagnosticIds();
  diagnosticIndex = -1;
  diagnosticAnswers = [];
  renderDiagnostic();
  document.querySelector('#diagnostic-dialog').showModal();
}

function renderDiagnostic() {
  const container = document.querySelector('#diagnostic-content');
  if (diagnosticIndex === -1) {
    container.innerHTML = `<div class="diagnostic-intro"><span class="empty-icon" aria-hidden="true">${diagnosticQuestions.length}</span><span class="eyebrow">Quick calibration</span><h1 id="diagnostic-title">Find the skills behind the score.</h1><p>Answer ${diagnosticQuestions.length} original SAT-style questions across all four ${isRw() ? 'Reading and Writing' : 'math'} domains. Take your best shot${isRw() ? '' : ' and use scratch paper'}. There is no penalty for guessing.</p><button class="primary-button" type="button" id="begin-diagnostic">Begin diagnostic</button></div>`;
    return;
  }
  if (diagnosticIndex >= diagnosticQuestions.length) {
    finishDiagnostic();
    return;
  }
  const question = questionById(diagnosticQuestions[diagnosticIndex]);
  container.innerHTML = `<div class="diagnostic-header"><span class="diagnostic-count">Question ${diagnosticIndex + 1} of ${diagnosticQuestions.length}</span><div class="diagnostic-progress"><i style="width:${(diagnosticIndex / diagnosticQuestions.length) * 100}%"></i></div><button class="close-button" type="button" id="close-diagnostic" aria-label="Close diagnostic">×</button></div>
    <span class="eyebrow">${DOMAINS[question.domain].name}</span>${passageHtml(question.passage)}<h2 class="question-prompt${question.passage ? ' with-passage' : ''}" id="diagnostic-title">${escapeHtml(question.prompt)}</h2>
    ${question.figure ? figureHtml(question.figure) : ''}
    ${isSpr(question)
      ? `<div class="spr-box"><label for="diagnostic-spr-input">Your answer <small>Grid-in</small></label><input id="diagnostic-spr-input" class="spr-input" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="6"><p class="spr-preview" id="spr-preview"></p><p class="spr-rules">${SPR_RULES}</p></div>`
      : `<div class="options" role="radiogroup" aria-label="Diagnostic answer choices">${question.options.map((option, index) => `<button class="option" type="button" role="radio" aria-checked="false" data-diagnostic-answer="${index}"><span class="option-letter">${String.fromCharCode(65 + index)}</span><span>${escapeHtml(option)}</span></button>`).join('')}</div>`}
    <div class="question-actions"><span class="question-meta">${isSpr(question) ? 'Grid-in: type your answer' : 'Choose your best answer'}</span><button class="primary-button" type="button" id="diagnostic-next" disabled>${diagnosticIndex === diagnosticQuestions.length - 1 ? 'See my plan' : 'Next question'} →</button></div>`;
}

function selectDiagnosticAnswer(index) {
  document.querySelectorAll('[data-diagnostic-answer]').forEach((option, optionIndex) => {
    option.classList.toggle('selected', optionIndex === index);
    option.setAttribute('aria-checked', String(optionIndex === index));
  });
  document.querySelector('#diagnostic-next').disabled = false;
  document.querySelector('#diagnostic-next').dataset.answer = String(index);
}

function advanceDiagnostic() {
  const nextButton = document.querySelector('#diagnostic-next');
  if (!nextButton || nextButton.disabled || nextButton.dataset.answer === undefined) return;
  const question = questionById(diagnosticQuestions[diagnosticIndex]);
  let selected = Number(nextButton.dataset.answer);
  if (isSpr(question)) {
    selected = nextButton.dataset.answer;
    const parsed = parseSpr(selected);
    if (parsed.error) { document.querySelector('#spr-preview').textContent = parsed.error; return; }
  }
  diagnosticAnswers.push({ questionId: question.id, domain: question.domain, correct: responseCorrect(question, selected), selected });
  diagnosticIndex += 1;
  renderDiagnostic();
}

function finishDiagnostic() {
  state[isRw() ? 'rwDiagnostic' : 'diagnostic'] = { completed: true, answers: diagnosticAnswers, completedAt: new Date().toISOString() };
  recordStudy(12);
  saveState();
  const correct = diagnosticAnswers.filter(answer => answer.correct).length, misses = diagnosticAnswers.length - correct;
  const rate = domain => {
    const items = diagnosticAnswers.filter(answer => answer.domain === domain);
    return items.length ? items.filter(answer => answer.correct).length / items.length : Infinity;
  };
  const lowest = Math.min(...Object.keys(DOMAINS).map(rate));
  // Every domain tied for the lowest result is named, not just the first one (QA SL-22).
  const weakest = Object.keys(DOMAINS).filter(domain => rate(domain) === lowest);
  const weakNames = weakest.map(domain => `<strong>${DOMAINS[domain].name}</strong>`);
  const startWith = weakNames.length === 1 ? `Start with ${weakNames[0]}`
    : `Start with ${weakNames.slice(0, -1).join(', ')}${weakNames.length > 2 ? ',' : ''} and ${weakNames.at(-1)}, tied for your lowest result`;
  document.querySelector('#diagnostic-content').innerHTML = `<div class="diagnostic-results"><span class="eyebrow">Plan calibrated</span><h1 id="diagnostic-title">Your starting path is ready.</h1><div class="diagnostic-score"><strong>${correct}/${diagnosticQuestions.length}</strong><small>diagnostic</small></div><p>${startWith}, then build breadth across all four domains.${misses ? ` The ${misses === 1 ? 'question' : `${misses} questions`} you missed ${misses === 1 ? 'is' : 'are'} in Review, and ${misses === 1 ? 'it comes' : 'they come'} back for spaced review tomorrow.` : ''}</p><div class="result-domains">${Object.entries(DOMAINS).map(([id, domain]) => {
    const items = diagnosticAnswers.filter(answer => answer.domain === id);
    const count = items.filter(answer => answer.correct).length;
    return `<div class="result-domain"><strong>${domain.name}</strong><small>${count} of ${items.length} correct</small></div>`;
  }).join('')}</div><p class="diagnostic-note"><b>Placement only, not a score estimate.</b> ${diagnosticQuestions.length} questions are enough to choose where to start, not to predict an SAT score. For a score, take an official Bluebook practice test${isRw() ? '' : ' and add it in settings'}.</p><button class="primary-button" type="button" id="finish-diagnostic">Start my first practice session</button></div>`;
}

async function completeOnboarding() {
  const name = document.querySelector('#learner-name').value.trim();
  const pin = document.querySelector('#learner-pin').value;
  const startingScore = scoreInput('#starting-score'), targetScore = scoreInput('#target-score');
  if (!name || startingScore === undefined || targetScore === undefined) { showToast('Math scores are optional, but must be from 200 to 800.'); return false; }
  if (pin && !validPin(pin)) { showToast('PIN must be 4 to 8 digits.'); return false; }
  if (!currentUserId) {
    const id = crypto.randomUUID();
    users.push({ id, name, pinHash: pin ? await hashPin(id, pin) : null });
    saveUsers();
    signIn(id);
  }
  state.profile = { name, startingScore, targetScore, testDate: document.querySelector('#test-date').value };
  saveState();
  document.querySelector('#onboarding-dialog').close();
  populateSettings();
  renderHome();
  showToast(`Welcome to Scoreleap, ${name}.`);
  offerChosenPlan();
  return true;
}

// Score boxes may be left empty (null). A number outside 200–800 is invalid (undefined).
function scoreInput(selector) {
  const raw = document.querySelector(selector).value.trim();
  if (!raw) return null;
  return validScore(Number(raw)) ?? undefined;
}
const validPin = pin => /^\d{4,8}$/.test(pin);

function populateSettings() {
  if (!state.profile) return;
  document.querySelector('#learner-name-setting').value = state.profile.name;
  document.querySelector('#test-date-setting').value = state.profile.testDate || '';
  document.querySelector('#start-score-setting').value = validScore(state.profile.startingScore) ?? '';
  document.querySelector('#goal-score-setting').value = validScore(state.profile.targetScore) ?? '';
}

async function saveSettings() {
  const name = document.querySelector('#learner-name-setting').value.trim();
  const startingScore = scoreInput('#start-score-setting'), targetScore = scoreInput('#goal-score-setting');
  if (!name || startingScore === undefined || targetScore === undefined) {
    showToast('Enter a name. Math scores are optional, from 200 to 800.');
    return;
  }
  const pin = document.querySelector('#pin-setting').value;
  if (pin && !validPin(pin)) { showToast('PIN must be 4 to 8 digits.'); return; }
  state.profile = { name, startingScore, targetScore, testDate: document.querySelector('#test-date-setting').value };
  saveState();
  const user = users.find(item => item.id === currentUserId);
  user.name = name;
  if (pin) user.pinHash = await hashPin(user.id, pin);
  saveUsers();
  document.querySelector('#pin-setting').value = '';
  document.querySelector('#profile-panel').hidden = true;
  document.querySelector('#profile-button').setAttribute('aria-expanded', 'false');
  renderHome();
  showToast('Study plan updated.');
}

function chooseTestAnswer(index) {
  state.activeTest.answers[state.activeTest.index] = index;
  saveState();
  renderTest();
  document.querySelector(`[data-test-answer="${index}"]`)?.focus();
}

function handleClick(event) {
  if (event.target.closest('#similar-question')) return similarQuestion();
  if (event.target.closest('#save-reflection')) {
    const last = state.attempts[state.attempts.length - 1];
    if (last) { last.note = document.querySelector('#reflection').value.trim(); saveState(); showToast('Note saved in your review journal.'); }
    return;
  }
  const route = event.target.closest('[data-route]');
  if (route) return routeTo(route.dataset.route);

  if (event.target.closest('[data-next-onboarding]')) {
    const name = document.querySelector('#learner-name');
    const pinInput = document.querySelector('#learner-pin');
    pinInput.setCustomValidity(pinInput.value && !validPin(pinInput.value) ? 'Use 4 to 8 digits, or leave the PIN blank.' : '');
    if (!name.reportValidity() || !pinInput.reportValidity()) return;
    document.querySelector('[data-onboarding-step="1"]').classList.remove('active');
    document.querySelector('[data-onboarding-step="2"]').classList.add('active');
    return;
  }
  if (event.target.closest('[data-prev-onboarding]')) {
    document.querySelector('[data-onboarding-step="2"]').classList.remove('active');
    document.querySelector('[data-onboarding-step="1"]').classList.add('active');
    return;
  }
  if (event.target.closest('#profile-button')) {
    const panel = document.querySelector('#profile-panel');
    panel.hidden = !panel.hidden;
    renderAccount();
    event.target.closest('#profile-button').setAttribute('aria-expanded', String(!panel.hidden));
    return;
  }
  if (event.target.closest('[data-close-profile]')) {
    document.querySelector('#profile-panel').hidden = true;
    document.querySelector('#profile-button').setAttribute('aria-expanded', 'false');
    return;
  }
  if (event.target.closest('#save-settings')) return saveSettings();
  if (event.target.closest('#reset-data')) {
    if (!confirm(`Delete ${state.profile?.name || 'this learner'} and all of their study history from this device?`)) return;
    localStorage.removeItem(stateKey(currentUserId));
    Cloud.queue(currentUserId, 'delete');
    users = users.filter(user => user.id !== currentUserId);
    saveUsers();
    sessionStorage.removeItem(SESSION_KEY);
    location.reload();
    return;
  }
  if (event.target.closest('#switch-learner')) {
    sessionStorage.setItem(SESSION_KEY, '');
    location.reload();
    return;
  }
  const learner = event.target.closest('[data-learner]');
  if (learner) return chooseLearner(learner.dataset.learner);
  if (event.target.closest('#add-learner')) {
    document.querySelector('#login-dialog').close();
    document.querySelector('#onboarding-dialog').showModal();
    return;
  }
  if (event.target.closest('#pin-cancel')) return renderLogin();
  if (event.target.closest('[data-open-account]')) return openAccount();
  if (event.target.closest('[data-open-pass]')) return openPass();
  if (event.target.closest('[data-close-pass]')) { document.querySelector('#pass-dialog').close(); return; }
  if (event.target.closest('#pass-buy-full') || event.target.closest('#pass-upgrade')) return buyPass('full');
  if (event.target.closest('#pass-buy-math')) return buyPass('math');
  if (event.target.closest('#pass-refresh')) return refreshPass(true);
  if (event.target.closest('[data-close-account]')) {
    if (!Cloud.signedIn()) localStorage.removeItem(PENDING_PURCHASE_KEY);
    document.querySelector('#account-dialog').close();
    return;
  }
  if (event.target.closest('#account-change-email')) return openAccount();
  if (event.target.closest('#account-sign-out')) { Cloud.signOut().finally(renderAccount); showToast('Signed out. Progress on this device stays here.'); return; }
  const subjectButton = event.target.closest('[data-subject]');
  if (subjectButton) return setSubject(subjectButton.dataset.subject);
  if (event.target.closest('#mission-button')) return diagnosticState().completed ? (routeTo('practice'), chooseQuestion()) : openDiagnostic();
  if (event.target.closest('#open-diagnostic')) return openDiagnostic();
  if (event.target.closest('#begin-diagnostic')) { diagnosticIndex = 0; renderDiagnostic(); return; }
  if (event.target.closest('#close-diagnostic')) { document.querySelector('#diagnostic-dialog').close(); return; }
  const diagnosticAnswer = event.target.closest('[data-diagnostic-answer]');
  if (diagnosticAnswer) return selectDiagnosticAnswer(Number(diagnosticAnswer.dataset.diagnosticAnswer));
  if (event.target.closest('#diagnostic-next')) return advanceDiagnostic();
  if (event.target.closest('#finish-diagnostic')) {
    document.querySelector('#diagnostic-dialog').close();
    // Smart mix across all four domains, weighted toward the weakest (QA SL-08).
    document.querySelector('input[name="practice-mode"][value="adaptive"]').checked = true;
    document.querySelector('#domain-select').value = 'all';
    routeTo('practice');
    chooseQuestion();
    return;
  }
  const focus = event.target.closest('[data-focus-domain]');
  if (focus) {
    document.querySelector('#domain-select').value = focus.dataset.focusDomain;
    routeTo('practice');
    chooseQuestion();
    return;
  }
  if (event.target.closest('#new-question') || event.target.closest('[data-start-practice]') || event.target.closest('#next-question')) return chooseQuestion();
  const answer = event.target.closest('[data-answer]');
  if (answer) return selectAnswer(Number(answer.dataset.answer));
  if (event.target.closest('#show-hint')) return showHint();
  if (event.target.closest('#check-answer')) return submitAnswer();
  const retry = event.target.closest('[data-retry]');
  if (retry) { routeTo('practice'); chooseQuestion(retry.dataset.retry); return; }
  if (event.target.closest('#print-progress')) return window.print();
  if (event.target.closest('[data-review-due]')) return startDueReview();
  if (event.target.closest('#start-test')) return startTest('module');
  if (event.target.closest('#start-section')) return startTest('section');
  if (event.target.closest('#start-module-two')) return startModuleTwo();
  if (event.target.closest('#test-intro')) return renderTestIntro();
  const pastTest = event.target.closest('[data-test-result]');
  if (pastTest) return renderTestResults(state.tests[Number(pastTest.dataset.testResult)]);
  if (!state.activeTest) return;
  const testAnswer = event.target.closest('[data-test-answer]');
  if (testAnswer) return chooseTestAnswer(Number(testAnswer.dataset.testAnswer));
  const jump = event.target.closest('[data-test-goto]');
  if (jump) { state.activeTest.index = Number(jump.dataset.testGoto); saveState(); return renderTest(); }
  if (event.target.closest('#test-prev')) { state.activeTest.index -= 1; saveState(); return renderTest(); }
  if (event.target.closest('#test-next')) { state.activeTest.index += 1; saveState(); return renderTest(); }
  if (event.target.closest('#test-flag')) { const i = state.activeTest.index; state.activeTest.flagged[i] = !state.activeTest.flagged[i]; saveState(); return renderTest(); }
  if (event.target.closest('#test-finish') || event.target.closest('#test-finish-early')) return confirmFinishTest();
}

// ---------- Grid-in (student-produced response) answers ----------

const isSpr = q => q?.format === 'spr';
const SPR_RULES = 'Type a whole number, decimal, or fraction (like 7/2). Up to 5 characters, or 6 with a minus sign. Mixed numbers like 3 1/2 aren’t accepted.';

// Follows the digital SAT answer-box rules.
function parseSpr(input) {
  const s = String(input ?? '').trim().replace(/\s+/g, ' ').replace(/[−–]/g, '-');
  if (!s) return { error: 'Type an answer first.' };
  if (/^-?\d+ \d+\/\d+$/.test(s)) return { error: 'Mixed numbers aren’t accepted. Enter 3 1/2 as 7/2 or 3.5.' };
  if (!/^-?(\d+\.?\d*|\.\d+|\d+\/\d+)$/.test(s)) return { error: 'Enter a whole number, a decimal, or a fraction such as 7/2.' };
  const max = s.startsWith('-') ? 6 : 5;
  if (s.length > max) return { error: `The SAT answer box fits ${max} characters${max === 6 ? ', including the minus sign' : ''}.` };
  if (s.includes('/')) {
    const [n, d] = s.replace('-', '').split('/').map(Number);
    return d ? { text: s, fraction: [s.startsWith('-') ? -n : n, d] } : { error: 'A fraction can’t have 0 as its denominator.' };
  }
  return { text: s, decimal: Number(s) };
}

const sprValue = parsed => (parsed.fraction ? parsed.fraction[0] / parsed.fraction[1] : parsed.decimal);
const terminates = d => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };

// A repeating decimal counts only if it fills the answer box, truncated or rounded (2/3 → .6666 or .6667).
function fillsBox(parsed, target) {
  if (!parsed.text.includes('.')) return false;
  const scale = 10 ** parsed.text.split('.')[1].length;
  return [Math.trunc(target * scale), Math.round(target * scale)].some(v => Math.abs(v / scale - parsed.decimal) < 1e-9);
}

function sprMatches(parsed, [n, d]) {
  if (parsed.fraction) return parsed.fraction[0] * d === n * parsed.fraction[1];
  const target = n / d;
  return Math.abs(parsed.decimal - target) < 1e-9 || (parsed.text.length === (parsed.text.startsWith('-') ? 6 : 5) && fillsBox(parsed, target));
}

function responseCorrect(q, response) {
  if (!isSpr(q)) return response === q.answer;
  const parsed = parseSpr(response);
  return !parsed.error && sprMatches(parsed, q.exact);
}

function mistakeFor(q, response) {
  if (response === null || response === undefined || response === '') return null;
  if (!isSpr(q)) return q.mistakes?.[response] || null;
  const parsed = parseSpr(response);
  if (parsed.error) return parsed.error;
  const value = sprValue(parsed);
  const trap = q.traps?.find(t => { const p = parseSpr(t.value); return !p.error && Math.abs(sprValue(p) - value) < 1e-6; });
  if (trap) return trap.why;
  if (parsed.decimal !== undefined && !terminates(q.exact[1]) && fillsBox(parsed, q.exact[0] / q.exact[1])) return `Close, but on the SAT a repeating decimal has to fill the answer box. Enter ${q.answer} as a fraction, or use all ${parsed.text.startsWith('-') ? 6 : 5} spaces.`;
  return null;
}

// The "You chose / You entered" line on every missed question, in practice and in Review (QA SL-06).
function yourAnswerNote(q, response, why) {
  if (response === null || response === undefined || response === '') return '';
  const letters = ['A', 'B', 'C', 'D'];
  const label = isSpr(q) ? `You entered ${escapeHtml(response)}` : `You chose ${letters[response] ?? ''}${q.options[response] !== undefined ? `, ${escapeHtml(q.options[response])}` : ''}`;
  return `<p class="mistake-note"><b>${label}${why ? ':' : '.'}</b>${why ? ` ${escapeHtml(why)}` : ''}</p>`;
}

function sprPreview(input) {
  if (!String(input).trim()) return '';
  const parsed = parseSpr(input);
  return parsed.error ? escapeHtml(parsed.error) : `Answer preview: <b>${escapeHtml(parsed.text)}</b>`;
}

// ---------- Spaced review of missed questions ----------

// Days until the next review after each successful step; after the last step the question counts as mastered.
const REVIEW_INTERVALS = [1, 3, 7, 21];
const startOfDay = time => { const day = new Date(time); day.setHours(0, 0, 0, 0); return day.getTime(); };
const addDays = (time, days) => { const day = new Date(startOfDay(time)); day.setDate(day.getDate() + days); return day.getTime(); };

// Derived from attempt history: a miss schedules a review for tomorrow, each correct review on or after
// its due day moves it further out, and another miss starts the ladder again.
function reviewSchedule() {
  const items = new Map();
  for (const attempt of answerHistory()) {
    const time = Date.parse(attempt.date);
    const item = items.get(attempt.questionId);
    if (!attempt.correct) items.set(attempt.questionId, { questionId: attempt.questionId, step: 0, due: addDays(time, REVIEW_INTERVALS[0]) });
    else if (item && !item.mastered && time >= item.due) {
      item.step += 1;
      item.mastered = item.step >= REVIEW_INTERVALS.length;
      item.due = addDays(time, REVIEW_INTERVALS[item.step] || 0);
    }
  }
  return [...items.values()].filter(item => !item.mastered && questionById(item.questionId) && inSubject(questionById(item.questionId)));
}

const dueReviews = () => reviewSchedule().filter(item => item.due <= Date.now());
const nextReviewDate = () => Math.min(...reviewSchedule().map(item => item.due));
const shortDate = time => new Date(time).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

function startDueReview() {
  document.querySelector('input[name="practice-mode"][value="due"]').checked = true;
  document.querySelector('#domain-select').value = 'all';
  routeTo('practice');
  chooseQuestion();
}

// ---------- Geometry figures ----------

function svgLabel(x, y, text, anchor = 'middle') {
  const unknown = String(text).includes('?');
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle" class="fig-text${unknown ? ' fig-unknown' : ''}">${escapeHtml(text)}</text>`;
}

// Keeps extreme shapes readable; when the drawing is squashed, say so, as the SAT does.
function fitRatio(ratio) {
  const clamped = clamp(ratio, 0.3, 1.4);
  return { ratio: clamped, scaled: Math.abs(clamped - ratio) > 1e-9 };
}

let figureCount = 0;

function tableFigure(fig) {
  const rowTotals = fig.cells.map(row => row[0] + row[1]), colTotals = [0, 1].map(c => fig.cells[0][c] + fig.cells[1][c]);
  return `<figure class="question-figure"><table class="fig-table"><thead><tr><td></td>${fig.cols.map(col => `<th scope="col">${escapeHtml(col)}</th>`).join('')}<th scope="col">Total</th></tr></thead><tbody>`
    + fig.rows.map((row, i) => `<tr><th scope="row">${escapeHtml(row)}</th>${fig.cells[i].map(v => `<td>${v}</td>`).join('')}<td>${rowTotals[i]}</td></tr>`).join('')
    + `<tr><th scope="row">Total</th>${colTotals.map(v => `<td>${v}</td>`).join('')}<td>${rowTotals[0] + rowTotals[1]}</td></tr></tbody></table></figure>`;
}

function figureHtml(fig) {
  if (fig.type === 'table') return tableFigure(fig);
  let body = '', note = false, label = '', viewH = 200;
  const pts = list => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  if (fig.type === 'right-triangle') {
    const s = Math.min(220 / fig.b, 140 / fig.a);
    const C = [40, 170], B = [40 + fig.b * s, 170], A = [40, 170 - fig.a * s];
    const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], len = Math.hypot(mid[0] - C[0], mid[1] - C[1]);
    body = `<polygon class="fig-shape" points="${pts([A, B, C])}"/><polyline class="fig-line" points="${pts([[C[0], C[1] - 12], [C[0] + 12, C[1] - 12], [C[0] + 12, C[1]]])}"/>`
      + svgLabel(C[0] - 8, (A[1] + C[1]) / 2, fig.aLabel, 'end') + svgLabel((C[0] + B[0]) / 2, C[1] + 16, fig.bLabel)
      + svgLabel(mid[0] + (mid[0] - C[0]) / len * 16, mid[1] + (mid[1] - C[1]) / len * 16, fig.cLabel);
    if (fig.theta) {
      const u = [(C[0] - B[0]) / Math.hypot(C[0] - B[0], C[1] - B[1]), 0], v = [(A[0] - B[0]), (A[1] - B[1])], vl = Math.hypot(...v);
      const bis = [u[0] + v[0] / vl, u[1] + v[1] / vl], bl = Math.hypot(...bis);
      body += svgLabel(B[0] + bis[0] / bl * 34, B[1] + bis[1] / bl * 34, 'θ');
    }
    label = `Right triangle. Vertical leg ${fig.aLabel}, horizontal leg ${fig.bLabel}, hypotenuse ${fig.cLabel}${fig.theta ? ', angle θ at the bottom right' : ''}.`;
  } else if (fig.type === 'triangle-height') {
    const fit = fitRatio(fig.height / fig.base); note = fit.scaled;
    const w = Math.min(220, 130 / fit.ratio), h = w * fit.ratio;
    const P = [40, 170], Q = [40 + w, 170], R = [40 + w * 0.35, 170 - h];
    body = `<polygon class="fig-shape" points="${pts([P, Q, R])}"/><line class="fig-line fig-dash" x1="${R[0]}" y1="${R[1]}" x2="${R[0]}" y2="170"/><polyline class="fig-line" points="${pts([[R[0], 160], [R[0] + 10, 160], [R[0] + 10, 170]])}"/>`
      + svgLabel((P[0] + Q[0]) / 2, 186, fig.baseLabel) + svgLabel(R[0] + 16, 170 - h / 2, fig.heightLabel, 'start');
    label = `Triangle with base ${fig.baseLabel} and height ${fig.heightLabel}.`;
  } else if (fig.type === 'rectangle') {
    const fit = fitRatio(fig.width / fig.length); note = fit.scaled;
    const w = Math.min(200, 130 / fit.ratio), h = w * fit.ratio, x = 60, y = 90 - h / 2;
    body = `<rect class="fig-shape" x="${x}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`
      + svgLabel(x - 8, y + h / 2, fig.widthLabel, 'end') + svgLabel(x + w / 2, y + h + 16, fig.lengthLabel) + svgLabel(x + w / 2, y + h / 2, fig.inside);
    label = `Rectangle with width ${fig.widthLabel}, length ${fig.lengthLabel}, ${fig.inside}.`;
  } else if (fig.type === 'circle') {
    body = `<circle class="fig-shape" cx="150" cy="95" r="70"/><circle cx="150" cy="95" r="3" class="fig-dot"/><line class="fig-line" x1="150" y1="95" x2="220" y2="95"/>`
      + svgLabel(185, 83, fig.radiusLabel) + (fig.caption ? svgLabel(150, 185, fig.caption) : '');
    label = `Circle with radius ${fig.radiusLabel}${fig.caption ? `, ${fig.caption}` : ''}.`;
  } else if (fig.type === 'sector') {
    const r = 70, cx = 150, cy = 95, t = fig.angle * Math.PI / 180, large = fig.angle > 180 ? 1 : 0;
    const end = [cx + r * Math.cos(t), cy - r * Math.sin(t)], half = [Math.cos(t / 2), -Math.sin(t / 2)];
    body = `<circle class="fig-faint" cx="${cx}" cy="${cy}" r="${r}"/><line class="fig-line" x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}"/><line class="fig-line" x1="${cx}" y1="${cy}" x2="${end[0].toFixed(1)}" y2="${end[1].toFixed(1)}"/>`
      + `<path class="fig-arc" d="M ${cx + r} ${cy} A ${r} ${r} 0 ${large} 0 ${end[0].toFixed(1)} ${end[1].toFixed(1)}"/>`
      + `<path class="fig-line" d="M ${cx + 16} ${cy} A 16 16 0 ${large} 0 ${(cx + 16 * Math.cos(t)).toFixed(1)} ${(cy - 16 * Math.sin(t)).toFixed(1)}"/>`
      + svgLabel(cx + half[0] * 34, cy + half[1] * 34, `${fig.angle}°`) + svgLabel(cx + half[0] * (r + 16), cy + half[1] * (r + 16), fig.arcLabel)
      + svgLabel(cx + r / 2, cy + 13, fig.radiusLabel);
    label = `Circle sector with radius ${fig.radiusLabel} and a ${fig.angle}° central angle; the arc length is unknown.`;
  } else if (fig.type === 'triangle-angles') {
    const A = fig.A * Math.PI / 180, B = fig.B * Math.PI / 180, side = Math.sin(B) / Math.sin(Math.PI - A - B);
    const raw = [[0, 0], [1, 0], [side * Math.cos(A), side * Math.sin(A)]];
    const minX = Math.min(...raw.map(p => p[0])), maxX = Math.max(...raw.map(p => p[0])), maxY = raw[2][1];
    const s = Math.min(220 / (maxX - minX), 140 / maxY);
    const [P, Q, R] = raw.map(([x, y]) => [40 + (x - minX) * s, 170 - y * s]);
    const inside = (V, U, W, deg) => {
      const a = [U[0] - V[0], U[1] - V[1]], b = [W[0] - V[0], W[1] - V[1]], la = Math.hypot(...a), lb = Math.hypot(...b);
      const bis = [a[0] / la + b[0] / lb, a[1] / la + b[1] / lb], bl = Math.hypot(...bis), d = clamp(17 / Math.sin(deg * Math.PI / 360), 32, 70);
      return [V[0] + bis[0] / bl * d, V[1] + bis[1] / bl * d];
    };
    const la = inside(P, Q, R, fig.A), lb = inside(Q, P, R, fig.B), lc = inside(R, P, Q, 180 - fig.A - fig.B);
    body = `<polygon class="fig-shape" points="${pts([P, Q, R])}"/>` + svgLabel(...la, fig.aLabel) + svgLabel(...lb, fig.bLabel) + svgLabel(...lc, fig.cLabel);
    label = `Triangle with angles ${fig.aLabel}, ${fig.bLabel}, and ${fig.cLabel}.`;
  } else if (fig.type === 'function-graph') {
    viewH = 250;
    const { xmin, xmax, ymin, ymax, h, k } = fig, left = 16, right = 286, top = 12, bottom = 238;
    const sx = x => left + (x - xmin) / (xmax - xmin) * (right - left), sy = y => bottom - (y - ymin) / (ymax - ymin) * (bottom - top);
    for (let x = xmin; x <= xmax; x++) body += `<line class="${x === 0 ? 'fig-axis' : 'fig-grid'}" x1="${sx(x)}" y1="${top}" x2="${sx(x)}" y2="${bottom}"/>`;
    for (let y = ymin; y <= ymax; y++) body += `<line class="${y === 0 ? 'fig-axis' : 'fig-grid'}" x1="${left}" y1="${sy(y)}" x2="${right}" y2="${sy(y)}"/>`;
    for (let x = xmin; x <= xmax; x += 2) if (x) body += `<text class="fig-tick" x="${sx(x)}" y="${sy(0) + 12}" text-anchor="middle">${x}</text>`;
    for (let y = ymin; y <= ymax; y += 2) if (y) body += `<text class="fig-tick" x="${sx(0) - 5}" y="${sy(y) + 3.5}" text-anchor="end">${y}</text>`;
    const id = `plot-clip-${++figureCount}`, curve = [];
    for (let x = xmin; x <= xmax + 1e-9; x += 0.1) curve.push([sx(x), sy((x - h) ** 2 + k)]);
    body += `<clipPath id="${id}"><rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}"/></clipPath><polyline class="fig-curve" clip-path="url(#${id})" points="${pts(curve)}"/>`
      + `<text class="fig-axis-title" x="${right - 2}" y="${sy(0) - 5}" text-anchor="end">x</text><text class="fig-axis-title" x="${sx(0) + 6}" y="${top + 9}">y</text>`;
    label = `Graph of y = f(x), an upward-opening parabola on a grid from x = ${xmin} to ${xmax} and y = ${ymin} to ${ymax}. Its lowest point is at (${h}, ${k}) and it crosses the y-axis at (0, ${h * h + k}).`;
  } else if (fig.type === 'scatter') {
    viewH = 250;
    const left = 44, right = 290, top = 10, bottom = 206, xmax = Math.max(11, (fig.xMax || 0) + 1);
    const yTop = Math.ceil(Math.max(...fig.points.map(p => p[1]), fig.m * xmax + fig.b) / 10) * 10, yStep = yTop / 5;
    const sx = x => left + x / xmax * (right - left), sy = y => bottom - y / yTop * (bottom - top);
    for (let y = 0; y <= yTop; y += yStep) body += `<line class="${y ? 'fig-grid' : 'fig-axis'}" x1="${left}" y1="${sy(y)}" x2="${right}" y2="${sy(y)}"/><text class="fig-tick" x="${left - 5}" y="${sy(y) + 3.5}" text-anchor="end">${y}</text>`;
    for (let x = 0; x <= xmax; x++) body += `<line class="${x ? 'fig-grid' : 'fig-axis'}" x1="${sx(x)}" y1="${top}" x2="${sx(x)}" y2="${bottom}"/>${x % 2 ? '' : `<text class="fig-tick" x="${sx(x)}" y="${bottom + 13}" text-anchor="middle">${x}</text>`}`;
    body += `<line class="fig-fit" x1="${sx(0)}" y1="${sy(fig.b)}" x2="${sx(xmax)}" y2="${sy(fig.m * xmax + fig.b)}"/>`
      + fig.points.map(([x, y]) => `<circle class="fig-point" cx="${sx(x).toFixed(1)}" cy="${sy(y).toFixed(1)}" r="3.5"/>`).join('')
      + `<text class="fig-axis-title" x="${(left + right) / 2}" y="${bottom + 30}" text-anchor="middle">${escapeHtml(fig.xLabel)}</text>`
      + `<text class="fig-axis-title" transform="translate(11 ${(top + bottom) / 2}) rotate(-90)" text-anchor="middle">${escapeHtml(fig.yLabel)}</text>`;
    label = `Scatterplot of ${fig.yLabel} versus ${fig.xLabel} with the line of best fit y = ${fig.m}x + ${fig.b}. Data points: ${fig.points.map(([x, y]) => `(${x}, ${y})`).join(', ')}.`;
  } else return '';
  return `<figure class="question-figure"><svg viewBox="0 0 300 ${viewH}" role="img" aria-label="${escapeHtml(label)}">${body}</svg>${note ? '<figcaption>Note: figure not drawn to scale.</figcaption>' : ''}</figure>`;
}

// ---------- Timed practice module ----------

// One digital SAT Math module: 22 questions, weighted like the real domain split (≈35/35/15/15%),
// with about a quarter as grid-in. Each entry is [multiple choice, grid-in].
const TEST_BLUEPRINT = { algebra: [6, 2], advanced: [6, 2], data: [2, 1], geometry: [2, 1] };
// One digital SAT Reading and Writing module: 27 questions, close to the published domain split
// (Information & Ideas ≈26%, Craft & Structure ≈28%, Expression of Ideas ≈20%, Conventions ≈26%).
// Skills are listed in the order they appear on the real test; each entry is [skills, count].
const RW_TEST_BLUEPRINT = [
  [['Words in Context'], 4], [['Text Structure and Purpose'], 2], [['Cross-Text Connections'], 2],
  [['Central Ideas and Details'], 2], [['Command of Evidence (Textual)'], 1], [['Command of Evidence (Quantitative)'], 2], [['Inferences'], 2],
  [['Boundaries'], 4], [['Form, Structure, and Sense', 'Subject–verb agreement'], 3],
  [['Transitions'], 2], [['Rhetorical Synthesis'], 3]
];
const DIFFICULTY_RANK = { foundation: 0, medium: 1, advanced: 2 };
// Per subject: minutes and questions per module, and Scoreleap's own routing rule for Module 2
// (College Board doesn't publish its exact rule): about two thirds right sends you to the harder module.
const TEST_SETUP = {
  math: { minutes: 35, length: 22, threshold: 14, sectionName: 'Full Math section' },
  rw: { minutes: 32, length: 27, threshold: 18, sectionName: 'Full Reading & Writing section' }
};
const testSubject = test => (test?.subject === 'rw' ? 'rw' : 'math');
const testSetup = test => TEST_SETUP[testSubject(test)];
const ROUTE_MIX = { harder: [['advanced', 0.6], ['medium', 1]], easier: [['foundation', 0.5], ['medium', 1]] };
let testInterval = null;

const shuffled = list => list.map(item => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
const formatClock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const testRemaining = () => state.activeTest.startedAt + testSetup(state.activeTest).minutes * 60000 - Date.now();

function takeQuestions(pool, count, route, seen) {
  const ranked = list => { const mixed = shuffled(list); return [...mixed.filter(q => !seen.has(q.id)), ...mixed.filter(q => seen.has(q.id))]; };
  if (!ROUTE_MIX[route]) return ranked(pool).slice(0, count);
  const picked = [];
  for (const [difficulty, share] of ROUTE_MIX[route]) {
    const want = share === 1 ? count - picked.length : Math.ceil(count * share);
    picked.push(...ranked(pool.filter(q => q.difficulty === difficulty && !picked.includes(q))).slice(0, want));
  }
  return [...picked, ...ranked(pool.filter(q => !picked.includes(q))).slice(0, count - picked.length)];
}

function pickTestQuestions(route = 'standard', exclude = [], forSubject = 'math') {
  const seen = new Set(state.attempts.map(attempt => attempt.questionId)), skip = new Set(exclude);
  if (forSubject === 'rw') {
    // Module 1 and the harder Module 2 use the SAT-length questions written for timed tests; the easier
    // Module 2 uses the shorter drill questions. Grouped by skill in test order, easier first within each group.
    return RW_TEST_BLUEPRINT.flatMap(([skills, count]) => {
      const pool = RW_BANK.filter(q => skills.includes(q.skill) && !skip.has(q.id));
      const satLength = pool.filter(q => q.satLength);
      const source = route === 'easier' ? pool.filter(q => !q.satLength) : satLength.length >= count ? satLength : pool;
      return takeQuestions(source, count, route === 'easier' ? route : 'standard', seen).sort((a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]);
    }).map(question => question.id);
  }
  const picked = Object.entries(TEST_BLUEPRINT).flatMap(([domain, [mc, spr]]) => {
    const pool = MATH_BANK.filter(q => q.domain === domain && !skip.has(q.id));
    return [...takeQuestions(pool.filter(q => !isSpr(q)), mc, route, seen), ...takeQuestions(pool.filter(isSpr), spr, route, seen)];
  });
  return shuffled(picked).sort((a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]).map(question => question.id);
}

function beginModule(test, ids) {
  Object.assign(test, { ids, answers: ids.map(() => null), flagged: ids.map(() => false), index: 0, startedAt: Date.now() });
  saveState();
  renderTest();
  resumeTestTimer();
}

function startTest(kind = 'module') {
  if (!subjectUnlocked()) return openPass(passActive() ? 'rwTest' : 'test');
  state.activeTest = { kind, subject, moduleNumber: 1, route: 'standard', completed: [] };
  beginModule(state.activeTest, pickTestQuestions('standard', [], subject));
}

function startModuleTwo() {
  const test = state.activeTest;
  beginModule(test, pickTestQuestions(test.route, test.completed.flatMap(module => module.ids), testSubject(test)));
}

function resumeTestTimer() {
  clearInterval(testInterval);
  if (state.activeTest?.ids) { testInterval = setInterval(tickTest, 1000); tickTest(); }
}

function tickTest() {
  if (!state.activeTest?.ids) return clearInterval(testInterval);
  const remaining = testRemaining();
  if (remaining <= 0) return finishTest(true);
  const timer = document.querySelector('#test-timer');
  if (timer) { timer.textContent = formatClock(remaining); timer.classList.toggle('low', remaining < 5 * 60000); }
}

function testScore(record) {
  const questions = record.ids.map(questionById);
  const correct = questions.filter((q, i) => q && responseCorrect(q, record.answers[i])).length;
  return { questions, correct, total: record.ids.length };
}

function renderModuleBreak() {
  const setup = testSetup(state.activeTest);
  document.querySelector('#test-content').innerHTML = `
    <div class="page-heading"><div><span class="eyebrow">${setup.sectionName}</span><h1 id="test-title">Module 1 complete</h1><p class="page-lede">Module 2 has ${setup.length} more questions and its own ${setup.minutes}-minute timer. As on the digital SAT, its difficulty depends on how Module 1 went. You’ll see results for both modules at the end.</p></div></div>
    <button class="primary-button" type="button" id="start-module-two">Start Module 2</button>`;
}

function renderTest() {
  const container = document.querySelector('#test-content');
  const test = state.activeTest;
  if (test && testSubject(test) !== subject) {
    const other = SUBJECTS[testSubject(test)].name;
    container.innerHTML = `<div class="page-heading"><div><span class="eyebrow">Timed practice</span><h1 id="test-title">You have a ${escapeHtml(other)} test in progress</h1><p class="page-lede">Finish it before starting a ${escapeHtml(SUBJECTS[subject].name)} test. ${test.ids ? 'Its timer is still running.' : 'Module 2 is ready when you are.'}</p></div></div>
      <div class="test-start-buttons"><button class="primary-button" type="button" data-subject="${testSubject(test)}">Switch to ${escapeHtml(other)}</button></div>`;
    return;
  }
  if (!test) return renderTestIntro();
  if (!test.ids) return renderModuleBreak();
  if (testRemaining() <= 0) return finishTest(true);
  const i = test.index, q = questionById(test.ids[i]), last = i === test.ids.length - 1;
  const letters = ['A', 'B', 'C', 'D'];
  const answerArea = isSpr(q)
    ? `<div class="spr-box"><label for="test-spr-input">Your answer <small>Grid-in</small></label><input id="test-spr-input" class="spr-input" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="6" value="${escapeHtml(test.answers[i] ?? '')}"><p class="spr-preview" id="spr-preview">${sprPreview(test.answers[i] ?? '')}</p><p class="spr-rules">${SPR_RULES}</p></div>`
    : `<div class="options" role="radiogroup" aria-label="Answer choices">
        ${q.options.map((option, n) => `<button class="option${test.answers[i] === n ? ' selected' : ''}" type="button" role="radio" aria-checked="${test.answers[i] === n}" data-test-answer="${n}"><span class="option-letter">${letters[n]}</span><span>${escapeHtml(option)}</span></button>`).join('')}
      </div>`;
  container.innerHTML = `
    <div class="test-bar">
      <strong>${test.kind === 'section' ? `Module ${test.moduleNumber} · ` : ''}Question ${i + 1} of ${test.ids.length}</strong>
      <span class="test-timer" id="test-timer" role="timer" aria-label="Time remaining">${formatClock(testRemaining())}</span>
      <button class="text-button" type="button" id="test-flag" aria-pressed="${test.flagged[i]}">${test.flagged[i] ? '★ Marked for review' : '☆ Mark for review'}</button>
    </div>
    <article class="question-card test-card">
      ${passageHtml(q.passage)}
      <h2 class="question-prompt${q.passage ? ' with-passage' : ''}">${escapeHtml(q.prompt)}</h2>
      ${q.figure ? figureHtml(q.figure) : ''}
      ${answerArea}
      <div class="question-actions"><button class="secondary-button" type="button" id="test-prev" ${i === 0 ? 'disabled' : ''}>← Back</button><button class="primary-button" type="button" id="${last ? 'test-finish' : 'test-next'}">${last ? (test.kind === 'section' && test.moduleNumber === 1 ? 'Finish Module 1' : 'Finish and score') : 'Next →'}</button></div>
    </article>
    <nav class="test-grid" aria-label="Question navigator">${test.ids.map((_, n) => `<button type="button" class="test-dot${test.answers[n] !== null ? ' answered' : ''}${test.flagged[n] ? ' flagged' : ''}${n === i ? ' current' : ''}" data-test-goto="${n}" aria-label="Question ${n + 1}${test.answers[n] !== null ? ', answered' : ''}${test.flagged[n] ? ', marked for review' : ''}"${n === i ? ' aria-current="step"' : ''}>${n + 1}</button>`).join('')}</nav>
    <button class="danger-link" type="button" id="test-finish-early">Finish module now</button>`;
}

function renderTestIntro() {
  const setup = TEST_SETUP[subject], rw = isRw();
  const past = state.tests.map((record, index) => ({ record, index })).filter(({ record }) => testSubject(record) === subject).slice(-5).reverse();
  const rules = rw ? `
        <li>Each module has 27 questions in SAT proportions: 8 Craft &amp; Structure, 7 Information &amp; Ideas, 7 Standard English Conventions and 5 Expression of Ideas. As on the real test, questions of the same type are grouped together, easier ones first.</li>
        <li><b>Full section:</b> 54 questions in two ${setup.minutes}-minute modules. Module 2 is harder if you get ${setup.threshold} or more right in Module 1, and easier otherwise, like the adaptive digital SAT. (This cutoff is Scoreleap’s; College Board doesn’t publish its own.)</li>
        <li>No hints or explanations until you finish. You can skip, go back, and mark questions for review.</li>
        <li>The timer keeps running if you leave this page. At 0:00 the module is scored automatically.</li>
        <li>Module 1 and the harder Module 2 use ${RW_BANK.filter(q => q.satLength).length} questions written for timed tests, each with its own SAT-length passage. The easier Module 2 uses Scoreleap’s shorter drill questions.</li>
        <li>This is a practice test for pacing and question types. Its results haven’t been compared with real SAT scores yet, so Scoreleap doesn’t predict a Reading &amp; Writing score from it.</li>` : `
        <li>Each module has 22 questions in SAT proportions: 8 Algebra, 8 Advanced Math, 3 Problem-Solving &amp; Data, 3 Geometry &amp; Trigonometry. About a quarter are grid-in: you type the answer instead of choosing one.</li>
        <li><b>Full section:</b> 44 questions in two ${setup.minutes}-minute modules. Module 2 is harder if you get ${setup.threshold} or more right in Module 1, and easier otherwise, like the adaptive digital SAT. (This cutoff is Scoreleap’s; College Board doesn’t publish its own.)</li>
        <li>No hints or explanations until you finish. You can skip, go back, and mark questions for review.</li>
        <li>The timer keeps running if you leave this page. At 0:00 the module is scored automatically.</li>
        <li>Have scratch paper ready. As on the real test, you can use the <a href="https://www.desmos.com/calculator" target="_blank" rel="noopener noreferrer">Desmos calculator ↗</a>.</li>`;
  document.querySelector('#test-content').innerHTML = `
    <div class="page-heading"><div><span class="eyebrow">${rw ? 'Reading &amp; Writing practice test' : 'Practice test mode'}</span><h1 id="test-title">Timed practice</h1><p class="page-lede">One ${setup.length}-question module in ${setup.minutes} minutes, or the full two-module ${rw ? 'Reading and Writing' : 'Math'} section like the digital SAT.</p></div></div>
    <div class="test-intro-grid">
      <section class="progress-panel"><h2>How it works</h2><ul class="test-rules">${rules}
      </ul><div class="test-start-buttons"><button class="primary-button" type="button" id="start-test">One module · ${setup.minutes} min</button><button class="secondary-button" type="button" id="start-section">Full section · 2 × ${setup.minutes} min</button></div></section>
      <section class="progress-panel"><h2>Past tests</h2>${past.length ? past.map(({ record, index }) => {
        const { correct, total } = testScore(record);
        return `<div class="history-row"><time>${new Date(record.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time><strong>${record.kind === 'section' ? 'Full section' : 'Module'} · ${correct} of ${total} correct · ${formatClock(record.seconds * 1000)}</strong><button class="text-button" type="button" data-test-result="${index}">Review</button></div>`;
      }).join('') : '<p class="page-lede">No modules yet. Your results will appear here.</p>'}</section>
    </div>`;
}

function finishTest(timeUp = false) {
  const test = state.activeTest;
  if (!test?.ids) return;
  clearInterval(testInterval);
  const finishedAt = Math.min(Date.now(), test.startedAt + testSetup(test).minutes * 60000);
  const seconds = Math.round((finishedAt - test.startedAt) / 1000), date = new Date(finishedAt).toISOString();
  test.ids.forEach((id, i) => {
    const q = questionById(id);
    if (q) state.attempts.push({ questionId: id, domain: q.domain, skill: q.skill, correct: responseCorrect(q, test.answers[i]), selected: test.answers[i], seconds: Math.round(seconds / test.ids.length), date, source: 'test' });
  });
  recordStudy(Math.round(seconds / 6) / 10);
  const moduleRecord = { ids: test.ids, answers: test.answers, seconds, timeUp, route: test.route || 'standard' };
  const testFor = testSubject(test);
  const onTestView = document.querySelector('#view-test').classList.contains('active');
  if (test.kind === 'section' && test.moduleNumber === 1) {
    const route = testScore(moduleRecord).correct >= testSetup(test).threshold ? 'harder' : 'easier';
    state.activeTest = { kind: 'section', subject: testFor, moduleNumber: 2, route, completed: [moduleRecord], ids: null };
    saveState();
    renderTest();
    if (timeUp && !onTestView) showToast('Module 1 time is up. Module 2 is ready when you are: Practice → Timed practice.');
    return;
  }
  const modules = [...(test.completed || []), moduleRecord];
  const record = modules.length > 1
    ? { date, subject: testFor, kind: 'section', modules, ids: modules.flatMap(m => m.ids), answers: modules.flatMap(m => m.answers), seconds: modules.reduce((sum, m) => sum + m.seconds, 0), timeUp: modules.some(m => m.timeUp) }
    : { date, subject: testFor, ...moduleRecord };
  state.tests.push(record);
  state.activeTest = null;
  saveState();
  renderTestResults(record);
  if (timeUp && !onTestView) showToast('Time’s up. Your practice test has been scored. Open it from Practice.');
}

function renderTestResults(record) {
  const { questions, correct, total } = testScore(record);
  const letters = ['A', 'B', 'C', 'D'];
  const firstModuleLength = record.modules?.[0].ids.length ?? total;
  const rw = testSubject(record) === 'rw', domains = SUBJECTS[testSubject(record)].domains;
  const byDomain = Object.entries(domains).map(([id, domain]) => {
    const items = questions.map((q, i) => [q, i]).filter(([q]) => q?.domain === id);
    return `<div class="result-domain"><strong>${domain.name}</strong><small>${items.filter(([q, i]) => responseCorrect(q, record.answers[i])).length} of ${items.length} correct</small></div>`;
  }).join('');
  const byModule = record.modules ? `<div class="result-domains">${record.modules.map((module, n) => `<div class="result-domain"><strong>Module ${n + 1}${n ? ` (${module.route} version)` : ''}</strong><small>${testScore(module).correct} of ${module.ids.length} correct · ${formatClock(module.seconds * 1000)}</small></div>`).join('')}</div>` : '';
  const review = questions.map((q, i) => {
    if (!q) return '';
    const chosen = record.answers[i], ok = responseCorrect(q, chosen), answered = chosen !== null && chosen !== '';
    const why = ok ? null : mistakeFor(q, chosen);
    const place = record.modules ? `Module ${i < firstModuleLength ? 1 : 2} · Question ${i < firstModuleLength ? i + 1 : i - firstModuleLength + 1}` : `Question ${i + 1}`;
    const yours = isSpr(q) ? `You entered ${escapeHtml(chosen)}` : `You chose ${letters[chosen]}: ${escapeHtml(q.options[chosen])}`;
    const right = isSpr(q) ? escapeHtml(q.answer) : `${letters[q.answer]}: ${escapeHtml(q.options[q.answer])}`;
    return `<article class="test-review-item ${ok ? 'good' : 'miss'}"><span class="mistake-domain">${place} · ${domains[q.domain].name} · ${escapeHtml(q.skill)}${isSpr(q) ? ' · Grid-in' : ''}</span>${q.passage ? `<details class="review-passage"><summary>Show the text</summary>${passageHtml(q.passage)}</details>` : ''}<h3>${escapeHtml(q.prompt)}</h3>
      <p><b>${ok ? '✓ Correct' : '✗ ' + (answered ? yours : 'No answer')}</b>${ok ? '' : ` · Correct: ${right}`}</p>
      ${why ? `<p class="mistake-note">${escapeHtml(why)}</p>` : ''}<p>${escapeHtml(q.explanation)}</p>${q.rule ? `<p><b>Rule:</b> ${escapeHtml(q.rule)}</p>` : ''}</article>`;
  }).join('');
  document.querySelector('#test-content').innerHTML = `
    <div class="page-heading"><div><span class="eyebrow">${rw ? 'Reading &amp; Writing · ' : ''}${record.kind === 'section' ? 'Full section scored' : 'Module scored'}</span><h1 id="test-title">${correct} of ${total} correct</h1><p class="page-lede">${Math.round(correct / total * 100)}% in ${formatClock(record.seconds * 1000)}${record.timeUp ? ' (time ran out)' : ''}. This is practice accuracy, not an official SAT score${rw ? ' or a score prediction' : ''}. For a scored test, use Bluebook.</p></div></div>
    ${byModule}
    <div class="result-domains">${byDomain}</div>
    <div class="question-actions"><button class="secondary-button" type="button" data-route="review">Open mistake journal</button><button class="primary-button" type="button" id="test-intro">Back to timed practice</button></div>
    <section class="progress-panel"><div class="section-heading"><div><span class="eyebrow">Question by question</span><h2>Review your answers</h2></div></div>${review}</section>`;
}

function confirmFinishTest() {
  const test = state.activeTest;
  const unanswered = test.answers.filter(answer => answer === null).length, flagged = test.flagged.filter(Boolean).length;
  const warnings = [unanswered && `${unanswered} unanswered`, flagged && `${flagged} marked for review`].filter(Boolean).join(' and ');
  if (warnings && !confirm(`You have ${warnings}. Finish and score the module anyway?`)) return;
  finishTest(false);
}

function signIn(id) {
  currentUserId = id;
  sessionStorage.setItem(SESSION_KEY, id);
  state = loadState();
}

let pendingLearnerId = null;

function renderLogin() {
  pendingLearnerId = null;
  document.querySelector('#pin-form').hidden = true;
  document.querySelector('#learner-list').hidden = false;
  document.querySelector('#add-learner').hidden = false;
  document.querySelector('#learner-list').innerHTML = users.map(user =>
    `<button class="radio-card learner-card" type="button" data-learner="${escapeHtml(user.id)}"><span><strong>${escapeHtml(user.name)}</strong><small>${user.pinHash ? 'PIN protected' : 'Tap to continue'}</small></span></button>`
  ).join('');
}

function openLogin() {
  renderLogin();
  document.querySelector('#login-dialog').showModal();
}

function enterApp() {
  document.querySelector('#login-dialog').close();
  populateSettings();
  renderHome();
  renderReview();
  renderProgress();
  routeTo(location.hash.slice(1) || 'home');
  resumeTestTimer();
  showToast(`Welcome back, ${state.profile?.name || 'learner'}.`);
  offerChosenPlan();
}

function chooseLearner(id) {
  const user = users.find(item => item.id === id);
  if (!user) return;
  if (!user.pinHash) { signIn(id); return enterApp(); }
  pendingLearnerId = id;
  document.querySelector('#learner-list').hidden = true;
  document.querySelector('#add-learner').hidden = true;
  document.querySelector('#pin-form').hidden = false;
  document.querySelector('#pin-name').textContent = user.name;
  const input = document.querySelector('#pin-input');
  input.value = '';
  input.focus();
}

async function submitPin() {
  const user = users.find(item => item.id === pendingLearnerId);
  if (!user) return renderLogin();
  if (await hashPin(user.id, document.querySelector('#pin-input').value) !== user.pinHash) {
    showToast('That PIN doesn’t match.');
    return;
  }
  signIn(user.id);
  enterApp();
}

// ---- Accounts and cloud sync (see cloud.js) ----

function readLearnerState(id) {
  try { return JSON.parse(localStorage.getItem(stateKey(id))); } catch { return null; }
}

function learnerRecord(id) {
  const user = users.find(item => item.id === id);
  const saved = readLearnerState(id);
  if (!user || !saved) return null;
  return { id, name: user.name, pin_hash: user.pinHash, state: saved, updated_at: saved.updatedAt || new Date(0).toISOString() };
}

// Merges the account's learners with this device's: for each learner the newer copy wins.
async function syncFromCloud() {
  const rows = await Cloud.pull();
  if (!rows) return;
  const remoteIds = new Set(rows.map(row => row.id));
  let currentChanged = false;
  let currentDeleted = false;
  rows.forEach(row => {
    const localTime = Date.parse(readLearnerState(row.id)?.updatedAt || 0) || 0;
    const remoteTime = Date.parse(row.updated_at) || 0;
    const local = users.find(user => user.id === row.id);
    if (row.deleted) {
      if (local && remoteTime >= localTime) {
        localStorage.removeItem(stateKey(row.id));
        users = users.filter(user => user.id !== row.id);
        if (row.id === currentUserId) currentDeleted = true;
      }
      return;
    }
    if (!local || remoteTime > localTime) {
      localStorage.setItem(stateKey(row.id), JSON.stringify({ ...row.state, updatedAt: row.updated_at }));
      if (local) Object.assign(local, { name: row.name, pinHash: row.pin_hash });
      else users.push({ id: row.id, name: row.name, pinHash: row.pin_hash });
      if (row.id === currentUserId) currentChanged = true;
    } else if (localTime > remoteTime) {
      Cloud.queue(row.id);
    }
  });
  users.filter(user => !remoteIds.has(user.id)).forEach(user => Cloud.queue(user.id));
  saveUsers();
  Cloud.flush();
  renderAccount();
  if (currentDeleted) {
    sessionStorage.removeItem(SESSION_KEY);
    location.reload();
    return;
  }
  if (currentChanged) {
    state = loadState();
    populateSettings();
    renderHome();
    renderReview();
    renderProgress();
  }
  if (!currentUserId && users.length) {
    const onboarding = document.querySelector('#onboarding-dialog');
    if (onboarding.open) onboarding.close();
    openLogin();
  }
}

function renderAccount() {
  const signedIn = Cloud.enabled && Cloud.signedIn();
  // The "sign in" prompts on the welcome and learner screens make no sense once signed in.
  document.querySelectorAll('[data-open-account]').forEach(button => {
    button.hidden = !Cloud.enabled || (signedIn && Boolean(button.closest('#onboarding-dialog, #login-dialog')));
  });
  if (!Cloud.enabled) return;
  const synced = Cloud.lastSyncedAt();
  const pending = Cloud.pendingCount();
  const status = !signedIn ? 'Not signed in. Progress is saved only on this device.'
    : pending ? (navigator.onLine ? 'Saving your latest progress…' : 'Offline. Progress will sync when you reconnect.')
      : synced ? `All progress saved to your account (last synced ${synced.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}).`
        : 'Signed in. Syncing…';
  document.querySelector('#account-status').textContent = status;
  document.querySelector('#account-sync-status').textContent = status;
  document.querySelector('#account-signed-out').hidden = signedIn;
  document.querySelector('#account-signed-in').hidden = !signedIn;
  document.querySelector('#account-email-label').textContent = Cloud.email() || '';
  document.querySelector('#profile-privacy-note').textContent = signedIn
    ? 'Progress is saved on this device and to your account, so it is there on any device you sign in on. Scores and history are never sold or shared.'
    : 'Each learner’s progress is stored only on this device. Sign in to keep it safe and use it on other devices. Scoreleap does not collect or sell learner data.';
}

function openAccount() {
  document.querySelector('#account-checkout-note').hidden = !localStorage.getItem(PENDING_PURCHASE_KEY);
  document.querySelector('#account-email-form').hidden = false;
  document.querySelector('#account-code-form').hidden = true;
  renderAccount();
  document.querySelector('#account-dialog').showModal();
}

let accountEmail = '';

async function sendAccountCode() {
  const email = document.querySelector('#account-email').value.trim();
  const button = document.querySelector('#account-email-form [type="submit"]');
  button.disabled = true;
  const { error } = await Cloud.sendCode(email).catch(failure => ({ error: failure }));
  button.disabled = false;
  if (error) { showToast(navigator.onLine ? 'Couldn’t send the code. Try again in a minute.' : 'You’re offline. Connect to sign in.'); return; }
  accountEmail = email;
  document.querySelector('#account-code-email').textContent = email;
  document.querySelector('#account-email-form').hidden = true;
  document.querySelector('#account-code-form').hidden = false;
  document.querySelector('#account-code').value = '';
  document.querySelector('#account-code').focus();
}

async function verifyAccountCode() {
  const token = document.querySelector('#account-code').value.trim();
  const { error } = await Cloud.verifyCode(accountEmail, token).catch(failure => ({ error: failure }));
  if (error) { showToast('That code didn’t work. Check it or send a new one.'); return; }
  document.querySelector('#account-dialog').close();
  showToast('Signed in. Your progress is now saved to your account.');
}

// ---------- Season Pass (paywall) ----------
// Off unless config.js has a Season Pass payment link and accounts are on. Then free accounts get the diagnostic,
// progress tracking and FREE_DAILY_QUESTIONS practice questions a day; the pass unlocks everything for every learner
// on the account. The pass end date is cached on the device so a paid account keeps working offline.

const CONFIG = window.ORBIT_CONFIG || {};
const FREE_DAILY_QUESTIONS = 10;
const PASS_CACHE_KEY = 'orbitSatMathPass';
// Two one-time passes, both good to the end of the spring SAT season (see docs/PAYMENTS_SETUP.md).
// Full SAT covers Math and Reading & Writing; Math-only covers Math. Before the new Stripe links are in
// config.js, the original $29 Season Pass link is offered as the Full SAT pass, which is what it now unlocks.
const PASS_PLANS = {
  full: { name: 'Full SAT', url: CONFIG.fullPassUrl || '', price: CONFIG.fullPassPrice || 39, covers: 'Math and Reading & Writing' },
  math: { name: 'Math only', url: CONFIG.mathPassUrl || '', price: CONFIG.mathPassPrice || 29, covers: 'SAT Math' }
};
const PASS_END_TEXT = CONFIG.passEndText || 'June 5, 2027';
const LAST_PLAN_KEY = 'scoreleapLastPlan';
const paywallOn = Boolean(Cloud.enabled && (PASS_PLANS.full.url || PASS_PLANS.math.url));

function cachedPass() {
  try { return JSON.parse(localStorage.getItem(PASS_CACHE_KEY)) || {}; } catch { return {}; }
}

function passUntil() {
  const cache = cachedPass();
  return Cloud.signedIn() && cache.userId === Cloud.userId() && cache.until ? new Date(cache.until) : null;
}

function passActive() {
  if (!paywallOn) return true;
  const until = passUntil();
  return Boolean(until && until > new Date());
}

// 'full' or 'math'. Passes bought before Math-only existed are Full SAT.
function passScope() {
  return cachedPass().scope === 'math' ? 'math' : 'full';
}

// Whether the current subject is unlimited for this account.
function subjectUnlocked() {
  if (!paywallOn) return true;
  return passActive() && (!isRw() || passScope() === 'full');
}

function practiceAnsweredToday() {
  const today = todayKey();
  // With a Math-only pass, Math practice is unlimited, so only Reading & Writing counts toward the free limit.
  const counts = attempt => !passActive() || inSubject(attempt);
  return state.attempts.filter(attempt => attempt.source !== 'test' && attempt.date?.slice(0, 10) === today && counts(attempt)).length;
}

function canPractice() {
  return subjectUnlocked() || practiceAnsweredToday() < FREE_DAILY_QUESTIONS;
}

async function refreshPass(userAsked = false) {
  if (!paywallOn || !Cloud.signedIn()) { renderPass(); return; }
  const pass = await Cloud.pass().catch(() => undefined);
  if (pass !== undefined) localStorage.setItem(PASS_CACHE_KEY, JSON.stringify({ userId: Cloud.userId(), until: pass?.until || null, scope: pass?.scope || null }));
  renderPass();
  if (userAsked) showToast(passActive() ? `Your ${PASS_PLANS[passScope()].name} pass is active.` : pass === undefined ? 'Couldn’t check right now. Try again when you’re online.' : 'No Season Pass on this account yet. Payments can take a minute to arrive.');
}

function renderPass() {
  document.querySelectorAll('[data-open-pass]').forEach(button => { button.hidden = !paywallOn; });
  if (!paywallOn) return;
  const active = passActive();
  const scope = passScope();
  const until = passUntil();
  const untilText = until ? until.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }) : '';
  const canUpgrade = active && scope === 'math' && Boolean(PASS_PLANS.full.url);
  document.querySelector('#pass-offer').hidden = active;
  document.querySelector('#pass-active').hidden = !active;
  document.querySelector('#pass-until').textContent = untilText;
  document.querySelector('#pass-active-name').textContent = PASS_PLANS[scope].name;
  document.querySelector('#pass-active-covers').textContent = scope === 'math'
    ? 'Math is unlocked for every learner on this account. Reading & Writing stays at the free daily limit.'
    : 'Math and Reading & Writing are unlocked for every learner on this account.';
  document.querySelector('#pass-upgrade').hidden = !canUpgrade;
  document.querySelector('#pass-upgrade').textContent = `Add Reading & Writing · Full SAT $${PASS_PLANS.full.price}`;
  document.querySelector('#pass-end').textContent = PASS_END_TEXT;
  ['full', 'math'].forEach(id => {
    const plan = PASS_PLANS[id];
    document.querySelector(`#pass-plan-${id}`).hidden = !plan.url;
    document.querySelector(`#pass-price-${id}`).textContent = `$${plan.price}`;
    document.querySelector(`#pass-buy-${id}`).textContent = `Choose ${plan.name}`;
  });
  document.querySelector('#pass-free-limit').textContent = FREE_DAILY_QUESTIONS;
  document.querySelector('#pass-signin-note').hidden = Cloud.signedIn();
  document.querySelector('#pass-refresh').hidden = !Cloud.signedIn() || (active && !canUpgrade);
  document.querySelector('#profile-pass-button').textContent = active ? `${PASS_PLANS[scope].name} pass · active until ${untilText}` : 'Get a Season Pass';
  const status = document.querySelector('#account-pass-status');
  status.hidden = !Cloud.signedIn();
  status.textContent = active ? `${PASS_PLANS[scope].name} pass active until ${untilText}.` : 'Free plan.';
}

// The landing page's Season Pass buttons link to app/?plan=full or ?plan=math (QA SL-12). Once a learner profile
// exists, open the Season Pass screen so a parent who is ready to pay lands on checkout, not on practice.
const WANT_PLAN_KEY = 'scoreleapWantPlan';
(() => {
  const params = new URLSearchParams(location.search), plan = params.get('plan');
  if (!plan) return;
  if (PASS_PLANS[plan]) sessionStorage.setItem(WANT_PLAN_KEY, plan);
  params.delete('plan');
  history.replaceState(null, '', location.pathname + (params.toString() ? `?${params}` : '') + location.hash);
})();

function offerChosenPlan() {
  const plan = sessionStorage.getItem(WANT_PLAN_KEY);
  if (!plan || !currentUserId || !state.profile) return;
  sessionStorage.removeItem(WANT_PLAN_KEY);
  if (!paywallOn) return;
  openPass(planCovered(plan) ? '' : plan === 'math' ? 'chosenMath' : 'chosenFull');
}

const PASS_REASONS = {
  chosenFull: 'You picked the Full SAT Season Pass. Choose it below to pay. If you aren’t signed in yet, you’ll sign in first so the pass is saved to your account.',
  chosenMath: 'You picked the Math Season Pass. Choose it below to pay. If you aren’t signed in yet, you’ll sign in first so the pass is saved to your account.',
  daily: `That’s today’s ${FREE_DAILY_QUESTIONS} free questions. Come back tomorrow for more, or unlock unlimited practice now.`,
  rw: `Your Math-only pass doesn’t include Reading & Writing, and today’s ${FREE_DAILY_QUESTIONS} free questions are used. The Full SAT pass unlocks both subjects.`,
  test: 'Timed practice modules and full sections come with the Season Pass.',
  rwTest: 'Your Math-only pass doesn’t include Reading & Writing. Timed Reading & Writing tests come with the Full SAT pass.',
  thanks: 'Thanks! We’re confirming your payment. This usually takes a few seconds.'
};

function openPass(reason = '') {
  if (!paywallOn) return;
  document.querySelector('#pass-reason').textContent = PASS_REASONS[reason] || '';
  document.querySelector('#pass-reason').hidden = !PASS_REASONS[reason];
  renderPass();
  const dialog = document.querySelector('#pass-dialog');
  if (!dialog.open) dialog.showModal();
}

// Remembers which pass a signed-out buyer chose, so checkout continues by itself once they sign in
// (by code in this tab, or by the email link in a new tab). Expires after 30 minutes.
const PENDING_PURCHASE_KEY = 'orbitSatMathPendingPurchase';

function takePendingPurchase() {
  let pending = null;
  try { pending = JSON.parse(localStorage.getItem(PENDING_PURCHASE_KEY)); } catch {}
  localStorage.removeItem(PENDING_PURCHASE_KEY);
  return pending && Date.now() - pending.at < 30 * 60 * 1000 && PASS_PLANS[pending.plan] ? pending.plan : null;
}

async function continuePendingPurchase() {
  const plan = takePendingPurchase();
  if (!plan) return;
  if (planCovered(plan)) { openPass(); showToast(`This account already has an active ${PASS_PLANS[passScope()].name} pass.`); return; }
  showToast('Signed in. Taking you to checkout…');
  setTimeout(() => buyPass(plan), 800);
}

// True when the account's active pass already includes everything the plan would add.
function planCovered(plan) {
  return passActive() && (plan === 'math' || passScope() === 'full');
}

function buyPass(plan) {
  const link = PASS_PLANS[plan]?.url;
  if (!link) return;
  if (!Cloud.signedIn()) {
    localStorage.setItem(PENDING_PURCHASE_KEY, JSON.stringify({ plan, at: Date.now() }));
    document.querySelector('#pass-dialog').close();
    openAccount();
    return;
  }
  if (!navigator.onLine) { showToast('You’re offline. Connect to buy the Season Pass.'); return; }
  const url = new URL(link);
  url.searchParams.set('client_reference_id', Cloud.userId());
  if (Cloud.email()) url.searchParams.set('prefilled_email', Cloud.email());
  localStorage.setItem(LAST_PLAN_KEY, plan);
  location.href = url.toString();
}

function renderPracticeLocked() {
  currentQuestion = null;
  document.querySelector('#question-card').innerHTML = `
    <div class="practice-locked">
      <h2 class="question-prompt">You’ve done today’s ${FREE_DAILY_QUESTIONS} free questions.</h2>
      <p>Nice work. Your review list and progress are still open, and ${FREE_DAILY_QUESTIONS} more questions unlock tomorrow.</p>
      <button class="primary-button" type="button" data-open-pass>${passActive() && isRw() ? 'Add Reading & Writing' : 'Unlock unlimited practice'}</button>
    </div>`;
}

// Stripe sends the buyer back with ?pass=thanks. The webhook may land a moment later, so check a few times.
async function welcomeBackFromCheckout() {
  const params = new URLSearchParams(location.search);
  if (params.get('pass') !== 'thanks') return;
  history.replaceState(null, '', location.pathname + location.hash);
  openPass('thanks');
  const plan = localStorage.getItem(LAST_PLAN_KEY) || 'math';
  localStorage.removeItem(LAST_PLAN_KEY);
  for (let tries = 0; tries < 8 && !planCovered(plan); tries++) {
    await new Promise(resolve => setTimeout(resolve, tries ? 3000 : 1000));
    await refreshPass();
  }
  document.querySelector('#pass-reason').textContent = planCovered(plan)
    ? `You’re all set. ${PASS_PLANS[passScope()].covers} ${passScope() === 'full' ? 'are' : 'is'} unlocked.`
    : 'Payment received by Stripe, but your pass hasn’t shown up yet. Tap “Already paid? Check again” in a minute. Your receipt email has the details if you need help.';
}

function init() {
  document.addEventListener('click', handleClick);
  document.querySelector('#onboarding-form').addEventListener('submit', event => {
    event.preventDefault();
    completeOnboarding();
  });
  window.addEventListener('hashchange', () => routeTo(location.hash.slice(1)));
  document.addEventListener('keydown', event => {
    if (event.target.closest('input, textarea, select') || document.querySelector('dialog[open]')) return;
    const key = Number(event.key);
    if (state.activeTest?.ids && document.querySelector('#view-test').classList.contains('active') && key >= 1 && key <= 4) {
      if (!isSpr(questionById(state.activeTest.ids[state.activeTest.index]))) chooseTestAnswer(key - 1);
      return;
    }
    if (!currentQuestion || questionAnswered || !document.querySelector('#view-practice').classList.contains('active')) return;
    const number = Number(event.key);
    if (number >= 1 && number <= 4) selectAnswer(number - 1);
  });
  document.addEventListener('input', event => {
    if (['learner-pin', 'pin-setting', 'pin-input'].includes(event.target.id)) {
      event.target.value = event.target.value.replace(/\D/g, '').slice(0, 8);
      event.target.setCustomValidity('');
    }
    if (['spr-input', 'diagnostic-spr-input', 'test-spr-input'].includes(event.target.id)) {
      const raw = event.target.value, max = /^\s*[-−–]/.test(raw) ? 6 : 5;
      const capped = raw.trimStart().slice(0, max);
      if (capped !== raw) event.target.value = capped;
    }
    if (event.target.id === 'diagnostic-spr-input') {
      const value = event.target.value.trim(), next = document.querySelector('#diagnostic-next');
      next.disabled = !value;
      if (value) next.dataset.answer = value; else delete next.dataset.answer;
      document.querySelector('#spr-preview').innerHTML = sprPreview(value);
    }
    if (event.target.id === 'spr-input') {
      document.querySelector('#check-answer').disabled = !event.target.value.trim();
      document.querySelector('#spr-preview').innerHTML = sprPreview(event.target.value);
    }
    if (event.target.id === 'test-spr-input' && state.activeTest?.ids) {
      const i = state.activeTest.index, value = event.target.value.trim();
      state.activeTest.answers[i] = value || null;
      saveState();
      document.querySelector('#spr-preview').innerHTML = sprPreview(value);
      document.querySelector(`[data-test-goto="${i}"]`)?.classList.toggle('answered', Boolean(value));
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.id === 'spr-input') { event.preventDefault(); submitAnswer(); }
    if (event.key === 'Enter' && event.target.id === 'diagnostic-spr-input') { event.preventDefault(); advanceDiagnostic(); }
  });
  document.querySelector('#pin-form').addEventListener('submit', event => {
    event.preventDefault();
    submitPin();
  });
  document.querySelector('#account-email-form').addEventListener('submit', event => {
    event.preventDefault();
    sendAccountCode();
  });
  document.querySelector('#account-code-form').addEventListener('submit', event => {
    event.preventDefault();
    verifyAccountCode();
  });
  window.addEventListener('online', renderAccount);
  window.addEventListener('offline', renderAccount);
  renderAccount();
  Cloud.init({
    recordFor: learnerRecord,
    onSignedIn: () => { syncFromCloud(); refreshPass().then(welcomeBackFromCheckout).then(continuePendingPurchase); },
    onStatus: () => { renderAccount(); renderPass(); }
  });
  renderPass();
  document.querySelector('#login-dialog').addEventListener('cancel', event => event.preventDefault());
  document.querySelector('#onboarding-dialog').addEventListener('cancel', event => {
    if (currentUserId) return;
    event.preventDefault();
    if (users.length) { document.querySelector('#onboarding-dialog').close(); openLogin(); }
  });
  populateSettings();
  renderHome();
  renderReview();
  renderProgress();
  routeTo(location.hash.slice(1) || 'home');
  resumeTestTimer();
  if (!currentUserId && users.length) openLogin();
  else if (!state.profile) document.querySelector('#onboarding-dialog').showModal();
  else offerChosenPlan();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('./sw.js').catch(() => {});
}

init();
