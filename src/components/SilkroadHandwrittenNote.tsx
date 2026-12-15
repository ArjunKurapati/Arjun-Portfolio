import { useRef } from "react";
import { useCenteredCardTrigger } from "@/hooks/useCenteredCardTrigger";
import "./SilkroadHandwrittenNote.css";

// Custom single-line handwritten lettering. Each pen stroke is a real SVG
// path, animated in reading order, rather than a font outline or typewriter.
const strokes = [{"d":"M8 1 Q2 -1 1 8 Q0 14 5 14 Q10 14 9 9 Q8 5 2 8","x":0,"y":0},{"d":"M1 14 L2 1 Q5 5 7 10 L12 1 L12 14","x":15.3,"y":0},{"d":"M7 7 Q3 4 1 8 Q-1 14 4 14 Q9 14 7 7","x":29.45,"y":0},{"d":"M1 14 L2 6 L1.5 10 Q6 3 8 7 Q9 10 8 14","x":38.6,"y":0},{"d":"M4 2 Q3 9 3 12 Q3 15 6 13","x":48.75,"y":0},{"d":"M0 6 L6 5.5","x":48.75,"y":0},{"d":"M1 14 L3 0 L1.5 10 Q6 3 8 7 Q9 10 8 14","x":55.9,"y":0},{"d":"M7 6 Q2 4 1 8 Q1 10 5 10 Q9 12 5 14 Q2 15 0 13","x":66.05,"y":0},{"d":"M7 7 Q3 4 1 8 Q-1 14 4 14 Q9 14 7 7","x":79.35,"y":0},{"d":"M1 19 Q3 8 4 3 Q6 -1 8 1","x":88.5,"y":0},{"d":"M0 7 L7 6","x":88.5,"y":0},{"d":"M3 0 Q2 8 1 14 Q6 13 10 14","x":101.8,"y":0},{"d":"M1 10 Q9 10 7 6 Q4 4 2 8 Q-1 14 5 14 Q7 14 8 12","x":112.95,"y":0},{"d":"M0 6 Q2 13 3.5 14 Q6 10 8 6","x":122.1,"y":0},{"d":"M1 10 Q9 10 7 6 Q4 4 2 8 Q-1 14 5 14 Q7 14 8 12","x":131.25,"y":0},{"d":"M1 11 Q7 -1 4 0 Q0 1 1 12 Q1 15 5 13","x":140.4,"y":0},{"d":"M3 1 L1 14","x":151.7,"y":0},{"d":"M1 1 Q13 -1 12 7 Q11 14 1 14","x":151.7,"y":0},{"d":"M1 10 Q9 10 7 6 Q4 4 2 8 Q-1 14 5 14 Q7 14 8 12","x":164.85,"y":0},{"d":"M7 6 Q2 4 1 8 Q1 10 5 10 Q9 12 5 14 Q2 15 0 13","x":174,"y":0},{"d":"M2 6 L1 12 Q1 15 4 13","x":182.15,"y":0},{"d":"M2.7 2 L2.8 2.2","x":182.15,"y":0},{"d":"M7 7 Q3 4 1 8 Q-1 14 4 14 Q7 13 8 7 L7 16 Q6 21 1 18","x":187.3,"y":0},{"d":"M1 14 L2 6 L1.5 10 Q6 3 8 7 Q9 10 8 14","x":197.45,"y":0},{"d":"M7 7 Q3 4 1 8 Q-1 14 4 14 Q7 14 8 7 Q6 15 9 13","x":0,"y":23},{"d":"M4 2 Q3 9 3 12 Q3 15 6 13","x":10.15,"y":23},{"d":"M0 6 L6 5.5","x":10.15,"y":23},{"d":"M10 2 Q4 -2 1 3 Q-1 6 5 8 Q11 9 9 12 Q5 17 0 13","x":22.45,"y":23},{"d":"M2 6 L1 12 Q1 15 4 13","x":33.6,"y":23},{"d":"M2.7 2 L2.8 2.2","x":33.6,"y":23},{"d":"M1 11 Q7 -1 4 0 Q0 1 1 12 Q1 15 5 13","x":38.75,"y":23},{"d":"M1 14 L3 0","x":44.9,"y":23},{"d":"M8 6 L2 10 Q5 11 9 14","x":44.9,"y":23},{"d":"M1 14 L2 6 L1.5 10 Q4 4 7 7","x":55.05,"y":23},{"d":"M7 7 Q3 4 1 8 Q-1 14 4 14 Q9 14 7 7","x":63.2,"y":23},{"d":"M7 7 Q3 4 1 8 Q-1 14 4 14 Q7 14 8 7 Q6 15 9 13","x":72.35,"y":23},{"d":"M7 7 Q3 4 1 8 Q-1 14 4 14 Q8 14 8 7 L9 0 Q6 15 9 13","x":82.5,"y":23},{"d":"M10 2 Q4 -2 1 3 Q-1 6 5 8 Q11 9 9 12 Q5 17 0 13","x":97.8,"y":23},{"d":"M4 2 Q3 9 3 12 Q3 15 6 13","x":108.95,"y":23},{"d":"M0 6 L6 5.5","x":108.95,"y":23},{"d":"M2 6 Q-1 14 4 14 Q7 14 8 6 Q6 14 9 14","x":116.1,"y":23},{"d":"M7 7 Q3 4 1 8 Q-1 14 4 14 Q8 14 8 7 L9 0 Q6 15 9 13","x":126.25,"y":23},{"d":"M2 6 L1 12 Q1 15 4 13","x":136.4,"y":23},{"d":"M2.7 2 L2.8 2.2","x":136.4,"y":23},{"d":"M7 7 Q3 4 1 8 Q-1 14 4 14 Q9 14 7 7","x":141.55,"y":23},{"d":"M7 6 Q2 4 1 8 Q1 10 5 10 Q9 12 5 14 Q2 15 0 13","x":150.7,"y":23}];
const STROKE_TIME = 2.08 / strokes.length;

const SilkroadHandwrittenNote = () => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useCenteredCardTrigger(ref, "silkroad-note");
  return (
  <div ref={ref} className="silkroad-note pointer-events-none select-none" data-draw={visible ? "true" : "false"}>
    <svg viewBox="0 0 250 104" className="silkroad-note-desktop" role="img" aria-label="6 Months of Level Design at Silkroad Studios">
      <g fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path className="silkroad-pen" pathLength="1" d="M50 68 C38 81 21 84 3 75" style={{ animationDelay: "0s", animationDuration: ".43s" }} />
        <path className="silkroad-pen" pathLength="1" d="M13 70 L3 75 L15 81" style={{ animationDelay: ".43s", animationDuration: ".16s" }} />
        <g transform="translate(14 12) rotate(-4 100 15)">
          {strokes.map((stroke, index) => (
            <path key={index} className="silkroad-pen" pathLength="1" d={stroke.d} transform={`translate(${stroke.x} ${stroke.y}) skewX(-7)`} style={{ animationDelay: `${0.62 + index * STROKE_TIME}s`, animationDuration: `${STROKE_TIME * 1.08}s` }} />
          ))}
        </g>
      </g>
    </svg>
    <svg viewBox="0 0 250 83" className="silkroad-note-mobile" role="img" aria-label="6 Months of Level Design at Silkroad Studios">
      <g fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path className="silkroad-pen" pathLength="1" d="M49 21 C40 20 32 13 30 3" style={{ animationDelay: "0s", animationDuration: ".43s" }} />
        <path className="silkroad-pen" pathLength="1" d="M24 13 L30 3 L39 10" style={{ animationDelay: ".43s", animationDuration: ".16s" }} />
        <g transform="translate(14 33) rotate(-4 100 15)">
          {strokes.map((stroke, index) => (
            <path key={index} className="silkroad-pen" pathLength="1" d={stroke.d} transform={`translate(${stroke.x} ${stroke.y}) skewX(-7)`} style={{ animationDelay: `${0.62 + index * STROKE_TIME}s`, animationDuration: `${STROKE_TIME * 1.08}s` }} />
          ))}
        </g>
      </g>
    </svg>
  </div>
  );
};

export default SilkroadHandwrittenNote;
