import { Participant, Prize } from '../types';

export const DEFAULT_PARTICIPANTS: Participant[] = [
  { id: '1', name: 'Ana Silva' },
  { id: '2', name: 'Bruno Lima' },
  { id: '3', name: 'Carlos Santos' },
  { id: '4', name: 'Daniela Costa' },
  { id: '5', name: 'Eduardo Pereira' },
  { id: '6', name: 'Fernanda Souza' },
  { id: '7', name: 'Gabriel Martins' },
  { id: '8', name: 'Helena Oliveira' },
  { id: '9', name: 'Igor Rocha' },
  { id: '10', name: 'Juliana Fernandes' },
  { id: '11', name: 'Lucas Gomes' },
  { id: '12', name: 'Mariana Castro' },
  { id: '13', name: 'Neto Ribeiro' },
  { id: '14', name: 'Olivia Barros' },
  { id: '15', name: 'Pedro Alves' }
];

export const DEFAULT_PRIZES: Prize[] = [
  { id: 'p1', name: 'PlayStation 5 Slim', quantity: 1, icon: 'gamepad' },
  { id: 'p2', name: 'iPhone 15 Pro Max', quantity: 1, icon: 'phone' },
  { id: 'p3', name: 'Headset Gamer Sem Fio', quantity: 2, icon: 'music' },
  { id: 'p4', name: 'Vale Compras R$ 200', quantity: 5, icon: 'ticket' }
];

export const PRESET_CATEGORIES = [
  {
    name: 'Apenas Números (1 a 50)',
    items: Array.from({ length: 50 }, (_, i) => `Número ${i + 1}`)
  },
  {
    name: 'Apenas Números (1 a 100)',
    items: Array.from({ length: 100 }, (_, i) => `Número ${i + 1}`)
  },
  {
    name: 'Equipe Corporativa',
    items: [
      'Aléxia Fernandes', 'Bernardo Vieira', 'Catarina Mendes', 'Diego Rodrigues',
      'Eliane Martins', 'Fabrício Correia', 'Gisele Barbosa', 'Heitor Carvalho',
      'Isabela Neves', 'Jonathan Souza', 'Karina Antunes', 'Leonardo Peixoto',
      'Milena Silveira', 'Nicolas Costa', 'Patrícia Rocha'
    ]
  },
  {
    name: 'Lista de Chás / Chá de Bebê',
    items: [
      'Fralda P', 'Fralda M', 'Fralda G', 'Lenço Umedecido', 'Pomada Antiassaduras',
      'Mamadeira', 'Chupeta', 'Sabonete Líquido', 'Shampoo Soft', 'Toalha de Banho',
      'Body Curto', 'Body Longo', 'Babador', 'Manta', 'Pantufa'
    ]
  }
];
