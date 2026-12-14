import { FC, ReactNode } from "react";

export interface SlideCardProps {
  // kept for the callers; the chips wrap instead of sliding
  size?: "4" | "2" | "1";
  data: ReactNode[];
}

// the related entities of a card (its place, activities, hotel...) as chips
// that wrap onto the next line, with their names in full
const SlideCard: FC<SlideCardProps> = ({ data }) => (
  <div className="chip-row">
    {data.map((d, idx) => (
      <div key={idx} className="chip-row-item">
        {d}
      </div>
    ))}
  </div>
);

export default SlideCard;
