import { 
  Cpu, 
  Smartphone, 
  Watch, 
  Glasses, 
  Gamepad2, 
  Headphones, 
  Home, 
  Sparkles, 
  ArrowRight 
} from 'lucide-react';
export const CATEGORIES = [
    {
      id: 'neural-tech',
      name: 'Neural Tech',
      itemCount: '1,240+ Items',
      description: 'Next-gen cognitive enhancements',
      icon: Cpu,
      gradient: 'from-indigo-500/20 via-purple-500/20 to-pink-500/20',
      borderHover: 'hover:border-indigo-500/50',
    },
    {
      id: 'quantum-wearables',
      name: 'Quantum Wearables',
      itemCount: '850+ Items',
      description: 'Smart fabrics & holo-watches',
      icon: Watch,
      gradient: 'from-blue-500/20 via-indigo-500/20 to-purple-500/20',
      borderHover: 'hover:border-blue-500/50',
    },
    {
      id: 'holo-displays',
      name: 'Holo Displays',
      itemCount: '430+ Items',
      description: 'Immersive projection units',
      icon: Glasses,
      gradient: 'from-pink-500/20 via-rose-500/20 to-orange-500/20',
      borderHover: 'hover:border-pink-500/50',
    },
    {
      id: 'cyber-audio',
      name: 'Cyber Audio',
      itemCount: '920+ Items',
      description: 'Spatial acoustic gear',
      icon: Headphones,
      gradient: 'from-purple-500/20 via-pink-500/20 to-indigo-500/20',
      borderHover: 'hover:border-purple-500/50',
    },
    {
      id: 'smart-habitat',
      name: 'Smart Habitat',
      itemCount: '1,100+ Items',
      description: 'Automated environment controllers',
      icon: Home,
      gradient: 'from-emerald-500/20 via-teal-500/20 to-cyan-500/20',
      borderHover: 'hover:border-emerald-500/50',
    },
    {
      id: 'quantum-gaming',
      name: 'Quantum Gaming',
      itemCount: '670+ Items',
      description: 'Zero-latency rigs & controllers',
      icon: Gamepad2,
      gradient: 'from-amber-500/20 via-orange-500/20 to-rose-500/20',
      borderHover: 'hover:border-amber-500/50',
    },
  ];

export const HERO_SLIDES = [
  {
    id: 1,
    tag: 'NEXT-GEN AUDIO',
    title: 'Aura Studio Wireless Spatial Headphones',
    description: 'Immerse yourself in lossless spatial audio with ultra-active noise cancellation and 60-hour battery life.',
    price: '$349.99',
    originalPrice: '$429.99',
    rating: 4.9,
    reviews: 1280,
    colors: ['#3b82f6', '#10b981', '#ec4899', '#6366f1'],
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1000&auto=format&fit=crop',
    accent: 'from-blue-600/30 to-indigo-600/30'
  },
  {
    id: 2,
    tag: 'LIMITED EDITION',
    title: 'Cyber Chrono X Titanium Smartwatch',
    description: 'Forged from aerospace-grade titanium with holographic AMOLED display and bio-metric tracking precision.',
    price: '$599.00',
    originalPrice: '$699.00',
    rating: 5.0,
    reviews: 940,
    colors: ['#d97706', '#4b5563', '#000000'],
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop',
    accent: 'from-amber-600/30 to-orange-600/30'
  }
];

export const FLASH_PRODUCTS = [
  {
    id: 'f1',
    name: 'Pulse VR Vision Pro Headset',
    price: 899,
    originalPrice: 1199,
    rating: 4.8,
    reviews: 320,
    stockLeft: 7,
    totalStock: 30,
    tag: '-25%',
    image: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=800&auto=format&fit=crop',
    category: 'electronics'
  },
  {
    id: 'f2',
    name: 'Aero Mech RGB Gaming Keyboard',
    price: 149,
    originalPrice: 220,
    rating: 4.9,
    reviews: 512,
    stockLeft: 12,
    totalStock: 50,
    tag: '-32%',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=800&auto=format&fit=crop',
    category: 'gaming'
  },
  {
    id: 'f3',
    name: 'Vortex Sonic Earbuds ANC Pro',
    price: 129,
    originalPrice: 199,
    rating: 4.7,
    reviews: 890,
    stockLeft: 4,
    totalStock: 40,
    tag: '-35%',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=800&auto=format&fit=crop',
    category: 'audio'
  },
  {
    id: 'f4',
    name: 'Urban Oversized Heavy Hoodie',
    price: 85,
    originalPrice: 130,
    rating: 4.9,
    reviews: 210,
    stockLeft: 19,
    totalStock: 60,
    tag: '-34%',
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop',
    category: 'streetwear'
  }
];

export const PRODUCTS = [
  {
    id: 'p1',
    name: 'Apex Precision Drone 4K HDR',
    category: 'electronics',
    price: 749,
    originalPrice: 899,
    rating: 4.9,
    reviews: 420,
    isNew: true,
    isTrending: true,
    colors: ['#000000', '#9ca3af'],
    image: 'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'p2',
    name: 'Minimalist Ceramic Analog Watch',
    category: 'watches',
    price: 210,
    originalPrice: 280,
    rating: 4.7,
    reviews: 180,
    isNew: false,
    isTrending: true,
    colors: ['#ffffff', '#000000', '#d97706'],
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'p3',
    name: 'Cyberpunk Neon Studio Controller',
    category: 'gaming',
    price: 99,
    originalPrice: 130,
    rating: 4.8,
    reviews: 650,
    isNew: true,
    isTrending: false,
    colors: ['#ec4899', '#3b82f6', '#10b981'],
    image: 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'p4',
    name: 'Ultra Slim OLED Smart Monitor 32"',
    category: 'electronics',
    price: 1199,
    originalPrice: 1399,
    rating: 5.0,
    reviews: 95,
    isNew: false,
    isTrending: true,
    colors: ['#1f2937'],
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'p5',
    name: 'Futuristic Runner Sneakers X-1',
    category: 'streetwear',
    price: 189,
    originalPrice: 240,
    rating: 4.6,
    reviews: 310,
    isNew: true,
    isTrending: true,
    colors: ['#ef4444', '#3b82f6', '#10b981', '#000000'],
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'p6',
    name: 'Studio Soundbar Atmos Surround',
    category: 'audio',
    price: 450,
    originalPrice: 550,
    rating: 4.8,
    reviews: 240,
    isNew: false,
    isTrending: false,
    colors: ['#111827', '#6b7280'],
    image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'p7',
    name: 'Smart Mirrorless Camera 8K',
    category: 'electronics',
    price: 1899,
    originalPrice: 2100,
    rating: 4.9,
    reviews: 142,
    isNew: true,
    isTrending: true,
    colors: ['#000000'],
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'p8',
    name: 'Techwear Waterproof Cargo Jacket',
    category: 'streetwear',
    price: 260,
    originalPrice: 320,
    rating: 4.7,
    reviews: 88,
    isNew: false,
    isTrending: true,
    colors: ['#1e293b', '#064e3b'],
    image: 'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=800&auto=format&fit=crop'
  }
];

export const INSTAGRAM_POSTS = [
  { id: 1, image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=600&auto=format&fit=crop', likes: '2.4k', product: 'Streetwear Cargo' },
  { id: 2, image: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?q=80&w=600&auto=format&fit=crop', likes: '5.1k', product: 'Chronograph Watch' },
  { id: 3, image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600&auto=format&fit=crop', likes: '1.9k', product: 'Cyberpunk Setup' },
  { id: 4, image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=600&auto=format&fit=crop', likes: '8.3k', product: 'Minimalist Tote' },
];