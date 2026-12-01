import type { Sandwich } from '@/types'

export const sandwichesInitiales: Sandwich[] = [
  {
    id: '1',
    nom: 'Le Classique Jambon-Beurre',
    categorie: 'Classique',
    pain: 'Baguette',
    prix: 4.5,
    description:
      'Jambon blanc, beurre demi-sel et cornichons sur une baguette tradition croustillante.',
    ingredients: ['Jambon blanc', 'Beurre demi-sel', 'Cornichons', 'Baguette tradition'],
    image: 'https://images.unsplash.com/photo-1553909489-cd47e0907980?w=900&q=80',
    note: 4.5,
    disponible: true
  },
  {
    id: '2',
    nom: 'Poulet César',
    categorie: 'Poulet',
    pain: 'Ciabatta',
    prix: 7.9,
    description:
      'Poulet grillé mariné, sauce César maison, parmesan et cœur de romaine croquant.',
    ingredients: ['Poulet grillé', 'Sauce César', 'Parmesan', 'Romaine', 'Ciabatta'],
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=900&q=80',
    note: 4.7,
    disponible: true
  },
  {
    id: '3',
    nom: 'Végétarien Halloumi',
    categorie: 'Végétarien',
    pain: 'Focaccia',
    prix: 8.5,
    description:
      'Halloumi grillé, aubergines rôties, pesto de basilic et tomates confites sur focaccia tiède.',
    ingredients: ['Halloumi', 'Aubergine rôtie', 'Pesto basilic', 'Tomates confites', 'Focaccia'],
    image: 'https://images.unsplash.com/photo-1539252554453-80ab65ce3586?w=900&q=80',
    note: 4.6,
    disponible: true
  },
  {
    id: '4',
    nom: 'Saumon-Gruyère',
    categorie: 'Poisson',
    pain: 'Pain complet',
    prix: 9.2,
    description:
      'Saumon fumé, gruyère affiné, aneth frais et cream cheese citronné. Frais et généreux.',
    ingredients: ['Saumon fumé', 'Gruyère', 'Aneth', 'Cream cheese citronné', 'Pain complet'],
    image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=900&q=80',
    note: 4.8,
    disponible: true
  },
  {
    id: '5',
    nom: 'Vegan Falafel',
    categorie: 'Vegan',
    pain: 'Wrap',
    prix: 7.5,
    description:
      'Falafels croustillants, houmous crémeux, crudités croquantes et sauce tahini citronnée.',
    ingredients: ['Falafels', 'Houmous', 'Crudités', 'Sauce tahini', 'Wrap'],
    image: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=900&q=80',
    note: 4.4,
    disponible: true
  },
  {
    id: '6',
    nom: 'Gourmand 3 Fromages',
    categorie: 'Gourmand',
    pain: 'Pain brioché',
    prix: 8.9,
    description:
      'Chèvre, comté et mozzarella fondants, miel d’acacia et noix torréfiées.',
    ingredients: ['Chèvre', 'Comté', 'Mozzarella', 'Miel', 'Noix', 'Pain brioché'],
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=900&q=80',
    note: 4.9,
    disponible: false
  }
]
