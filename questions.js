// Add questions here. Check every answer yourself before publishing.
export const subjects = {
  trig: { name: "Trigonometry", text: "Right triangles and the unit circle.", questions: [
    { q: "A right triangle has opposite side 3 and hypotenuse 5. What is sin θ?", a: 0.6, hints: ["Sine is one of the SOH CAH TOA ratios.", "sin θ = opposite ÷ hypotenuse"], why: "3 ÷ 5 = 0.6" },
    { q: "The hypotenuse is 10 and one angle is 30°. How long is the side opposite that angle?", a: 5, hints: ["Which ratio links opposite and hypotenuse?", "opposite = 10 × sin 30°"], why: "10 × 0.5 = 5" },
    { q: "What is cos 60°?", a: 0.5, hints: ["Picture the unit circle.", "Cosine is the x-coordinate."], why: "The point at 60° is (1/2, √3/2), so cos 60° = 0.5" },
    { q: "From 12 m away, the angle of elevation to the top of a wall is 45°, measured from ground level. How tall is the wall in metres?", a: 12, hints: ["Use tangent.", "height = 12 × tan 45°"], why: "tan 45° = 1, so the height is 12 m" }
  ]},
  chem: { name: "Chemistry", text: "Moles and molar mass.", questions: [
    { q: "What is the molar mass of water, H₂O, in g/mol?", a: 18.02, hints: ["Add the mass of every atom.", "H = 1.008, O = 16.00"], why: "2 × 1.008 + 16.00 = 18.02" },
    { q: "What is the molar mass of CO₂ in g/mol?", a: 44.01, hints: ["One carbon and two oxygens.", "C = 12.01, O = 16.00"], why: "12.01 + 2 × 16.00 = 44.01" },
    { q: "How many moles are in 36.04 g of water?", a: 2, hints: ["moles = mass ÷ molar mass", "Find the molar mass of water first."], why: "36.04 ÷ 18.02 = 2" },
    { q: "What is the mass in grams of 0.5 mol of NaCl?", a: 29.22, hints: ["mass = moles × molar mass", "Na = 22.99, Cl = 35.45"], why: "0.5 × 58.44 = 29.22 g" }
  ]}
};
