import {
  Bone,
  Brain,
  Droplets,
  Dumbbell,
  Eye,
  Fingerprint,
  Flower2,
  HeartPulse,
  Layers,
  ShieldPlus,
  Sparkles,
  Users,
  Utensils,
  Wind,
  type LucideProps,
} from 'lucide-react';
import type { AnatomySystem } from '../../types/anatomy';

interface SystemIconProps extends LucideProps {
  iconName: AnatomySystem['iconName'] | 'Layers';
}

export function SystemIcon({ iconName, ...props }: SystemIconProps) {
  switch (iconName) {
    case 'Bone':
      return <Bone {...props} />;
    case 'Dumbbell':
      return <Dumbbell {...props} />;
    case 'Wind':
      return <Wind {...props} />;
    case 'Utensils':
      return <Utensils {...props} />;
    case 'HeartPulse':
      return <HeartPulse {...props} />;
    case 'Brain':
      return <Brain {...props} />;
    case 'Droplets':
      return <Droplets {...props} />;
    case 'Users':
      return <Users {...props} />;
    case 'ShieldPlus':
      return <ShieldPlus {...props} />;
    case 'Sparkles':
      return <Sparkles {...props} />;
    case 'Eye':
      return <Eye {...props} />;
    case 'Flower2':
      return <Flower2 {...props} />;
    case 'Fingerprint':
      return <Fingerprint {...props} />;
    default:
      return <Layers {...props} />;
  }
}
