import { Box, Clapperboard, Flame, Megaphone, Mountain, Shuffle, Sparkles, User, UtensilsCrossed, Video, type LucideProps } from "lucide-react";
const MAP = { Video, Box, Clapperboard, User, Shuffle, Flame, Megaphone, Sparkles, UtensilsCrossed, Mountain };
export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const I = MAP[name as keyof typeof MAP] ?? Box;
  return <I aria-hidden {...props} />;
}
