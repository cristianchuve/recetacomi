export interface IngredientItem {
  amount: number | null;
  unit: string;
  name: string;
}

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  category: 'Platos Fuertes' | 'Postres' | 'Desayunos' | 'Bebidas';
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: 'Fácil' | 'Media' | 'Difícil';
  emoji: string;
  gradient: string;
  description: string;
  tips: string;
  ingredients: IngredientItem[];
  steps: string[];
}

export const initialRecipes: Recipe[] = [
  {
    id: '1',
    slug: 'majadito-batido-de-charque',
    title: 'Majadito Batido de Charque',
    category: 'Platos Fuertes',
    prepTimeMinutes: 20,
    cookTimeMinutes: 35,
    servings: 4,
    difficulty: 'Media',
    emoji: '🍛',
    gradient: 'from-amber-500 via-orange-600 to-red-600',
    description: 'Clásico cruceño jugoso con arroz cocido en caldo intenso de charque, color vibrante de urucú, huevo frito y plátano maduro.',
    tips: 'No dejes que el arroz se seque por completo; el secreto del majadito batido es retirar del fuego cuando aún conserva un brillo cremoso.',
    ingredients: [
      { amount: 2, unit: 'tazas', name: 'arroz grano largo' },
      { amount: 300, unit: 'g', name: 'charque de res desmenuzado' },
      { amount: 1, unit: 'unidad', name: 'cebolla grande picada fina' },
      { amount: 1, unit: 'unidad', name: 'pimentón rojo picado' },
      { amount: 2, unit: 'cdas', name: 'urucú (achiote) disuelto en aceite' },
      { amount: 6, unit: 'tazas', name: 'caldo de cocción del charque' },
      { amount: 2, unit: 'unidades', name: 'plátanos maduros en tajadas' },
      { amount: 4, unit: 'unidades', name: 'huevos frescos' },
    ],
    steps: [
      'Hierve el charque durante 25 minutos hasta que esté tierno. Reserva el caldo y desmenuza la carne en hebras finas.',
      'Calienta el aceite con urucú en una olla amplia y sofríe la cebolla junto al pimentón por 5 minutos.',
      'Agrega el charque desmenuzado y tuéstalo ligeramente durante 3 minutos para potenciar su sabor.',
      'Incorpora el arroz, remueve 2 minutos para nacarar los granos y vierte el caldo caliente.',
      'Cocina a fuego medio removiendo ocasionalmente hasta lograr una textura jugosa y batida.',
      'Fríe los plátanos maduros y los huevos al gusto. Sirve el majadito caliente coronado con ambos.'
    ],
  },
  {
    id: '2',
    slug: 'tarta-vasca-de-queso',
    title: 'Tarta Vasca de Queso',
    category: 'Postres',
    prepTimeMinutes: 15,
    cookTimeMinutes: 40,
    servings: 8,
    difficulty: 'Fácil',
    emoji: '🍰',
    gradient: 'from-yellow-400 via-amber-500 to-orange-500',
    description: 'Exterior caramelizado y corazón ultra cremoso. Sin base de galleta y con apenas 5 ingredientes.',
    tips: 'Saca la tarta del horno cuando el centro aún tiemble como flan; terminará de cuajar mientras se enfría.',
    ingredients: [
      { amount: 600, unit: 'g', name: 'queso crema a temperatura ambiente' },
      { amount: 200, unit: 'g', name: 'azúcar blanco' },
      { amount: 4, unit: 'unidades', name: 'huevos grandes' },
      { amount: 300, unit: 'ml', name: 'crema de leche (nata para montar)' },
      { amount: 1, unit: 'cda', name: 'harina de trigo tamizada' },
    ],
    steps: [
      'Precalienta el horno a 210 °C y forra un molde desmontable de 20 cm con papel encerado arrugado.',
      'Bate el queso crema con el azúcar a velocidad baja hasta lograr una textura completamente lisa.',
      'Añade los huevos de uno en uno, integrando bien antes de agregar el siguiente.',
      'Vierte la crema de leche y espolvorea la harina tamizada mezclando suavemente sin incorporar aire.',
      'Hornea entre 35 y 40 minutos hasta que la superficie esté bien tostada.',
      'Deja enfriar a temperatura ambiente y refrigera mínimo 4 horas antes de desmoldar.'
    ],
  },
  {
    id: '3',
    slug: 'tostadas-francesas-caramelizadas',
    title: 'Tostadas Francesas con Canela y Miel',
    category: 'Desayunos',
    prepTimeMinutes: 10,
    cookTimeMinutes: 12,
    servings: 2,
    difficulty: 'Fácil',
    emoji: '🥞',
    gradient: 'from-rose-500 via-pink-600 to-amber-600',
    description: 'Pan brioche dorado en mantequilla con baño aromático de vainilla, canela y frutos rojos frescos.',
    tips: 'Usa pan del día anterior ligeramente firme para que absorba la mezcla sin deshacerse.',
    ingredients: [
      { amount: 4, unit: 'rebanadas', name: 'pan brioche grueso' },
      { amount: 2, unit: 'unidades', name: 'huevos' },
      { amount: 120, unit: 'ml', name: 'leche entera' },
      { amount: 1, unit: 'cdta', name: 'extracto de vainilla' },
      { amount: 1, unit: 'cdta', name: 'canela en polvo' },
      { amount: 20, unit: 'g', name: 'mantequilla sin sal' },
      { amount: null, unit: 'al gusto', name: 'miel de abeja y frutos rojos' },
    ],
    steps: [
      'Bate en un plato hondo los huevos, la leche, la vainilla y la canela hasta integrar.',
      'Sumerge cada rebanada de pan brioche durante 15 segundos por lado.',
      'Derrite la mantequilla en una sartén antiadherente a fuego medio.',
      'Dora las tostadas 3 minutos por cada cara hasta que estén crujientes por fuera y tiernas por dentro.',
      'Sirve de inmediato bañadas en miel y acompañadas de frutos rojos.'
    ],
  },
  {
    id: '4',
    slug: 'limonada-de-hierbabuena-y-jengibre',
    title: 'Limonada Frappé de Hierbabuena y Jengibre',
    category: 'Bebidas',
    prepTimeMinutes: 8,
    cookTimeMinutes: 0,
    servings: 3,
    difficulty: 'Fácil',
    emoji: '🍹',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-600',
    description: 'Refrescante, cítrica y ligeramente picante. Ideal para acompañar comidas intensas o tardes calurosas.',
    tips: 'No licúes los limones con cáscara blanca en exceso para evitar amargor; usa solo el jugo recién exprimido.',
    ingredients: [
      { amount: 4, unit: 'unidades', name: 'limones jugosos exprimidos' },
      { amount: 15, unit: 'hojas', name: 'hierbabuena fresca' },
      { amount: 10, unit: 'g', name: 'jengibre fresco pelado' },
      { amount: 3, unit: 'cdas', name: 'azúcar o miel' },
      { amount: 500, unit: 'ml', name: 'agua fría' },
      { amount: 2, unit: 'tazas', name: 'cubos de hielo' },
    ],
    steps: [
      'Coloca en la licuadora el jugo de limón, el agua fría, el jengibre pelado y el endulzante.',
      'Licúa a máxima potencia durante 20 segundos hasta triturar bien el jengibre.',
      'Agrega las hojas de hierbabuena y el hielo, y pulsa hasta obtener textura frappé.',
      'Sirve inmediatamente decorando con una ramita de hierbabuena fresca.'
    ],
  },
];