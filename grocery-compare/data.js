// Grocery price data (AUD) – indicative prices as of early 2025
// null = product not carried by that store
const PRODUCTS = [
  // ── Dairy & Eggs ──────────────────────────────────────────────────
  { id: 1,  name: "Full Cream Milk 2L",         category: "Dairy & Eggs",    unit: "2L",   aldi: 2.29, coles: 2.50, woolies: 2.50 },
  { id: 2,  name: "Full Cream Milk 3L",         category: "Dairy & Eggs",    unit: "3L",   aldi: 3.29, coles: 3.40, woolies: 3.40 },
  { id: 3,  name: "Skim Milk 2L",               category: "Dairy & Eggs",    unit: "2L",   aldi: 2.29, coles: 2.50, woolies: 2.50 },
  { id: 4,  name: "Free Range Eggs 12pk",       category: "Dairy & Eggs",    unit: "12pk", aldi: 4.99, coles: 6.50, woolies: 6.00 },
  { id: 5,  name: "Cage Eggs 12pk",             category: "Dairy & Eggs",    unit: "12pk", aldi: 3.49, coles: 4.00, woolies: 4.20 },
  { id: 6,  name: "Cheddar Cheese 500g",        category: "Dairy & Eggs",    unit: "500g", aldi: 5.49, coles: 6.50, woolies: 6.00 },
  { id: 7,  name: "Tasty Cheese 1kg",           category: "Dairy & Eggs",    unit: "1kg",  aldi: 9.99, coles: 11.00, woolies: 10.50 },
  { id: 8,  name: "Greek Yoghurt 1kg",          category: "Dairy & Eggs",    unit: "1kg",  aldi: 4.49, coles: 5.50, woolies: 5.00 },
  { id: 9,  name: "Butter 500g",                category: "Dairy & Eggs",    unit: "500g", aldi: 4.99, coles: 5.50, woolies: 5.50 },
  { id: 10, name: "Cream 300mL",                category: "Dairy & Eggs",    unit: "300mL",aldi: 2.19, coles: 2.50, woolies: 2.50 },
  { id: 11, name: "Sour Cream 250g",            category: "Dairy & Eggs",    unit: "250g", aldi: 1.99, coles: 2.50, woolies: 2.30 },
  { id: 12, name: "Mozzarella 250g",            category: "Dairy & Eggs",    unit: "250g", aldi: 3.49, coles: 4.00, woolies: 3.80 },

  // ── Bread & Bakery ────────────────────────────────────────────────
  { id: 13, name: "White Sandwich Bread 650g",  category: "Bread & Bakery",  unit: "650g", aldi: 1.49, coles: 1.65, woolies: 1.65 },
  { id: 14, name: "Wholemeal Bread 700g",       category: "Bread & Bakery",  unit: "700g", aldi: 2.49, coles: 2.80, woolies: 2.75 },
  { id: 15, name: "Multigrain Bread 700g",      category: "Bread & Bakery",  unit: "700g", aldi: 2.49, coles: 3.00, woolies: 2.90 },
  { id: 16, name: "Sourdough Loaf 680g",        category: "Bread & Bakery",  unit: "680g", aldi: 3.49, coles: 5.00, woolies: 4.50 },
  { id: 17, name: "Bread Rolls 6pk",            category: "Bread & Bakery",  unit: "6pk",  aldi: 1.99, coles: 2.50, woolies: 2.50 },
  { id: 18, name: "Croissants 4pk",             category: "Bread & Bakery",  unit: "4pk",  aldi: 3.49, coles: 4.00, woolies: 4.20 },
  { id: 19, name: "English Muffins 6pk",        category: "Bread & Bakery",  unit: "6pk",  aldi: 2.29, coles: 2.80, woolies: 2.75 },

  // ── Fruit & Vegetables ────────────────────────────────────────────
  { id: 20, name: "Bananas",                    category: "Fruit & Veg",     unit: "kg",   aldi: 1.79, coles: 1.90, woolies: 1.90 },
  { id: 21, name: "Apples Pink Lady",           category: "Fruit & Veg",     unit: "kg",   aldi: 3.49, coles: 4.90, woolies: 4.50 },
  { id: 22, name: "Oranges Navel",              category: "Fruit & Veg",     unit: "kg",   aldi: 2.49, coles: 2.90, woolies: 2.90 },
  { id: 23, name: "Strawberries 250g punnet",   category: "Fruit & Veg",     unit: "250g", aldi: 2.99, coles: 3.50, woolies: 3.50 },
  { id: 24, name: "Blueberries 125g",           category: "Fruit & Veg",     unit: "125g", aldi: 2.49, coles: 3.00, woolies: 3.00 },
  { id: 25, name: "Avocado each",               category: "Fruit & Veg",     unit: "each", aldi: 1.49, coles: 1.80, woolies: 1.80 },
  { id: 26, name: "Tomatoes",                   category: "Fruit & Veg",     unit: "kg",   aldi: 3.49, coles: 4.90, woolies: 4.90 },
  { id: 27, name: "Baby Spinach 120g",          category: "Fruit & Veg",     unit: "120g", aldi: 2.49, coles: 3.00, woolies: 3.00 },
  { id: 28, name: "Broccoli",                   category: "Fruit & Veg",     unit: "kg",   aldi: 2.99, coles: 3.90, woolies: 3.90 },
  { id: 29, name: "Carrots 1kg bag",            category: "Fruit & Veg",     unit: "1kg",  aldi: 1.29, coles: 1.50, woolies: 1.50 },
  { id: 30, name: "Potatoes 1kg bag",           category: "Fruit & Veg",     unit: "1kg",  aldi: 1.99, coles: 2.50, woolies: 2.50 },
  { id: 31, name: "Onions 1kg bag",             category: "Fruit & Veg",     unit: "1kg",  aldi: 1.49, coles: 1.90, woolies: 1.90 },
  { id: 32, name: "Garlic Bulb",                category: "Fruit & Veg",     unit: "each", aldi: 0.79, coles: 1.00, woolies: 0.99 },
  { id: 33, name: "Capsicum Red each",          category: "Fruit & Veg",     unit: "each", aldi: 1.49, coles: 2.00, woolies: 1.90 },
  { id: 34, name: "Zucchini",                   category: "Fruit & Veg",     unit: "kg",   aldi: 2.99, coles: 4.90, woolies: 4.90 },
  { id: 35, name: "Cucumber Continental",       category: "Fruit & Veg",     unit: "each", aldi: 1.19, coles: 1.50, woolies: 1.50 },
  { id: 36, name: "Lemons 500g bag",            category: "Fruit & Veg",     unit: "500g", aldi: 1.99, coles: 2.50, woolies: 2.50 },
  { id: 37, name: "Sweet Corn each",            category: "Fruit & Veg",     unit: "each", aldi: 0.99, coles: 1.20, woolies: 1.20 },

  // ── Meat & Seafood ────────────────────────────────────────────────
  { id: 38, name: "Chicken Breast",             category: "Meat & Seafood",  unit: "kg",   aldi: 9.99, coles: 11.00, woolies: 11.00 },
  { id: 39, name: "Chicken Thigh Fillets",      category: "Meat & Seafood",  unit: "kg",   aldi: 7.99, coles: 9.50, woolies: 9.00 },
  { id: 40, name: "Beef Mince 500g",            category: "Meat & Seafood",  unit: "500g", aldi: 5.49, coles: 6.00, woolies: 6.00 },
  { id: 41, name: "Lean Beef Mince 500g",       category: "Meat & Seafood",  unit: "500g", aldi: 6.49, coles: 7.50, woolies: 7.00 },
  { id: 42, name: "Pork Sausages 500g",         category: "Meat & Seafood",  unit: "500g", aldi: 4.49, coles: 5.50, woolies: 5.50 },
  { id: 43, name: "Bacon Rashers 250g",         category: "Meat & Seafood",  unit: "250g", aldi: 4.49, coles: 5.00, woolies: 5.00 },
  { id: 44, name: "Lamb Chops",                 category: "Meat & Seafood",  unit: "kg",   aldi: 14.99, coles: 17.00, woolies: 16.00 },
  { id: 45, name: "Salmon Fillet",              category: "Meat & Seafood",  unit: "kg",   aldi: 19.99, coles: 22.00, woolies: 22.00 },
  { id: 46, name: "Tuna in Spring Water 95g",   category: "Meat & Seafood",  unit: "95g",  aldi: 0.99, coles: 1.30, woolies: 1.25 },
  { id: 47, name: "Frozen Prawns 400g",         category: "Meat & Seafood",  unit: "400g", aldi: 8.99, coles: 11.00, woolies: 10.00 },

  // ── Pantry & Dry Goods ────────────────────────────────────────────
  { id: 48, name: "Pasta Spaghetti 500g",       category: "Pantry",          unit: "500g", aldi: 0.89, coles: 1.10, woolies: 1.10 },
  { id: 49, name: "Pasta Penne 500g",           category: "Pantry",          unit: "500g", aldi: 0.89, coles: 1.10, woolies: 1.10 },
  { id: 50, name: "Rice Basmati 1kg",           category: "Pantry",          unit: "1kg",  aldi: 2.49, coles: 3.00, woolies: 3.00 },
  { id: 51, name: "Rice Jasmine 2kg",           category: "Pantry",          unit: "2kg",  aldi: 4.49, coles: 5.50, woolies: 5.50 },
  { id: 52, name: "Oats Rolled 1kg",            category: "Pantry",          unit: "1kg",  aldi: 1.79, coles: 2.30, woolies: 2.30 },
  { id: 53, name: "Plain Flour 1kg",            category: "Pantry",          unit: "1kg",  aldi: 1.19, coles: 1.50, woolies: 1.50 },
  { id: 54, name: "Self Raising Flour 1kg",     category: "Pantry",          unit: "1kg",  aldi: 1.19, coles: 1.50, woolies: 1.50 },
  { id: 55, name: "Sugar White 1kg",            category: "Pantry",          unit: "1kg",  aldi: 1.79, coles: 2.00, woolies: 2.00 },
  { id: 56, name: "Olive Oil Extra Virgin 750mL",category: "Pantry",         unit: "750mL",aldi: 6.99, coles: 9.00, woolies: 8.50 },
  { id: 57, name: "Canola Oil 1L",              category: "Pantry",          unit: "1L",   aldi: 2.49, coles: 3.00, woolies: 3.00 },
  { id: 58, name: "Canned Diced Tomatoes 400g", category: "Pantry",          unit: "400g", aldi: 0.69, coles: 0.90, woolies: 0.90 },
  { id: 59, name: "Canned Chickpeas 400g",      category: "Pantry",          unit: "400g", aldi: 0.89, coles: 1.10, woolies: 1.00 },
  { id: 60, name: "Canned Baked Beans 420g",    category: "Pantry",          unit: "420g", aldi: 0.89, coles: 1.10, woolies: 1.10 },
  { id: 61, name: "Tomato Pasta Sauce 500g",    category: "Pantry",          unit: "500g", aldi: 1.49, coles: 2.00, woolies: 2.00 },
  { id: 62, name: "Soy Sauce 250mL",            category: "Pantry",          unit: "250mL",aldi: 1.49, coles: 2.00, woolies: 1.90 },
  { id: 63, name: "Honey 500g",                 category: "Pantry",          unit: "500g", aldi: 4.49, coles: 5.50, woolies: 5.50 },
  { id: 64, name: "Vegemite 220g",              category: "Pantry",          unit: "220g", aldi: null, coles: 4.60, woolies: 4.60 },
  { id: 65, name: "Peanut Butter Smooth 375g",  category: "Pantry",          unit: "375g", aldi: 2.49, coles: 3.00, woolies: 3.00 },
  { id: 66, name: "Strawberry Jam 500g",        category: "Pantry",          unit: "500g", aldi: 1.99, coles: 2.50, woolies: 2.50 },
  { id: 67, name: "Mayonnaise 385g",            category: "Pantry",          unit: "385g", aldi: 1.99, coles: 2.50, woolies: 2.50 },
  { id: 68, name: "Tomato Sauce 500mL",         category: "Pantry",          unit: "500mL",aldi: 1.49, coles: 1.90, woolies: 1.90 },

  // ── Breakfast & Cereals ───────────────────────────────────────────
  { id: 69, name: "Weet-Bix 750g",              category: "Breakfast",       unit: "750g", aldi: null, coles: 4.80, woolies: 4.80 },
  { id: 70, name: "Corn Flakes 500g",           category: "Breakfast",       unit: "500g", aldi: 2.29, coles: 3.00, woolies: 3.00 },
  { id: 71, name: "Muesli Toasted 500g",        category: "Breakfast",       unit: "500g", aldi: 3.49, coles: 4.50, woolies: 4.50 },
  { id: 72, name: "Pancake Mix 375g",           category: "Breakfast",       unit: "375g", aldi: 1.99, coles: 2.50, woolies: 2.50 },

  // ── Beverages ─────────────────────────────────────────────────────
  { id: 73, name: "Orange Juice 2L",            category: "Beverages",       unit: "2L",   aldi: 3.49, coles: 4.20, woolies: 4.20 },
  { id: 74, name: "Apple Juice 2L",             category: "Beverages",       unit: "2L",   aldi: 3.49, coles: 4.00, woolies: 4.00 },
  { id: 75, name: "Still Water 600mL",          category: "Beverages",       unit: "600mL",aldi: 0.49, coles: 0.55, woolies: 0.55 },
  { id: 76, name: "Sparkling Water 1.25L",      category: "Beverages",       unit: "1.25L",aldi: 0.89, coles: 1.00, woolies: 1.00 },
  { id: 77, name: "Cola 1.25L",                 category: "Beverages",       unit: "1.25L",aldi: 1.29, coles: 2.20, woolies: 2.20 },
  { id: 78, name: "Instant Coffee 100g",        category: "Beverages",       unit: "100g", aldi: 3.49, coles: 4.00, woolies: 4.00 },
  { id: 79, name: "Tea Bags 100pk",             category: "Beverages",       unit: "100pk",aldi: 2.49, coles: 3.00, woolies: 3.00 },

  // ── Snacks & Confectionery ────────────────────────────────────────
  { id: 80, name: "Potato Chips 175g",          category: "Snacks",          unit: "175g", aldi: 1.99, coles: 3.50, woolies: 3.50 },
  { id: 81, name: "Rice Crackers 100g",         category: "Snacks",          unit: "100g", aldi: 1.49, coles: 2.00, woolies: 2.00 },
  { id: 82, name: "Chocolate Block 200g",       category: "Snacks",          unit: "200g", aldi: 2.49, coles: 3.50, woolies: 3.50 },
  { id: 83, name: "Muesli Bars 6pk",            category: "Snacks",          unit: "6pk",  aldi: 2.49, coles: 3.50, woolies: 3.50 },
  { id: 84, name: "Trail Mix 500g",             category: "Snacks",          unit: "500g", aldi: 4.49, coles: 5.50, woolies: 5.50 },
  { id: 85, name: "Almonds 500g",               category: "Snacks",          unit: "500g", aldi: 6.99, coles: 8.00, woolies: 8.00 },

  // ── Frozen Foods ──────────────────────────────────────────────────
  { id: 86, name: "Frozen Peas 1kg",            category: "Frozen",          unit: "1kg",  aldi: 2.49, coles: 3.00, woolies: 3.00 },
  { id: 87, name: "Frozen Mixed Veg 1kg",       category: "Frozen",          unit: "1kg",  aldi: 2.49, coles: 3.00, woolies: 3.00 },
  { id: 88, name: "Frozen Chips 1kg",           category: "Frozen",          unit: "1kg",  aldi: 2.99, coles: 4.00, woolies: 3.90 },
  { id: 89, name: "Ice Cream 2L",               category: "Frozen",          unit: "2L",   aldi: 4.99, coles: 6.00, woolies: 6.00 },
  { id: 90, name: "Frozen Pizza 420g",          category: "Frozen",          unit: "420g", aldi: 3.99, coles: 5.50, woolies: 5.50 },

  // ── Cleaning & Household ──────────────────────────────────────────
  { id: 91, name: "Dishwashing Liquid 500mL",   category: "Household",       unit: "500mL",aldi: 1.29, coles: 1.80, woolies: 1.80 },
  { id: 92, name: "Laundry Detergent Powder 2kg",category:"Household",       unit: "2kg",  aldi: 5.99, coles: 8.00, woolies: 8.00 },
  { id: 93, name: "Toilet Paper 12pk",          category: "Household",       unit: "12pk", aldi: 4.49, coles: 6.00, woolies: 6.00 },
  { id: 94, name: "Paper Towels 3pk",           category: "Household",       unit: "3pk",  aldi: 3.49, coles: 4.50, woolies: 4.50 },
  { id: 95, name: "Bin Bags 30pk",              category: "Household",       unit: "30pk", aldi: 3.49, coles: 4.50, woolies: 4.50 },
  { id: 96, name: "Aluminium Foil 30m",         category: "Household",       unit: "30m",  aldi: 2.49, coles: 3.20, woolies: 3.20 },
  { id: 97, name: "Cling Wrap 30m",             category: "Household",       unit: "30m",  aldi: 1.99, coles: 2.50, woolies: 2.50 },

  // ── Personal Care ─────────────────────────────────────────────────
  { id: 98,  name: "Shampoo 400mL",             category: "Personal Care",   unit: "400mL",aldi: 1.99, coles: 3.00, woolies: 3.00 },
  { id: 99,  name: "Conditioner 400mL",         category: "Personal Care",   unit: "400mL",aldi: 1.99, coles: 3.00, woolies: 3.00 },
  { id: 100, name: "Body Wash 500mL",           category: "Personal Care",   unit: "500mL",aldi: 1.99, coles: 3.00, woolies: 3.00 },
  { id: 101, name: "Toothpaste 110g",           category: "Personal Care",   unit: "110g", aldi: 1.49, coles: 2.50, woolies: 2.50 },
  { id: 102, name: "Deodorant 150mL",           category: "Personal Care",   unit: "150mL",aldi: 1.99, coles: 3.00, woolies: 3.00 },
];
