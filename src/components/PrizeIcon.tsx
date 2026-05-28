import { 
  Gamepad2, 
  Smartphone, 
  Music, 
  Ticket, 
  Gift, 
  Trophy, 
  Award, 
  Laptop, 
  Coins, 
  Diamond, 
  Star, 
  Heart,
  Tv,
  ShoppingBag
} from 'lucide-react';

interface PrizeIconProps {
  name: string | undefined;
  className?: string;
  size?: number;
}

export default function PrizeIcon({ name, className = "text-orange-500", size = 20 }: PrizeIconProps) {
  switch (name) {
    case 'gamepad':
      return <Gamepad2 className={className} size={size} />;
    case 'phone':
    case 'smartphone':
      return <Smartphone className={className} size={size} />;
    case 'music':
    case 'headphone':
      return <Music className={className} size={size} />;
    case 'ticket':
    case 'coupon':
      return <Ticket className={className} size={size} />;
    case 'laptop':
    case 'computer':
      return <Laptop className={className} size={size} />;
    case 'coins':
    case 'money':
      return <Coins className={className} size={size} />;
    case 'diamond':
      return <Diamond className={className} size={size} />;
    case 'star':
      return <Star className={className} size={size} />;
    case 'heart':
      return <Heart className={className} size={size} />;
    case 'tv':
      return <Tv className={className} size={size} />;
    case 'shopping':
    case 'bag':
      return <ShoppingBag className={className} size={size} />;
    case 'trophy':
      return <Trophy className={className} size={size} />;
    case 'award':
      return <Award className={className} size={size} />;
    case 'gift':
    default:
      return <Gift className={className} size={size} />;
  }
}
