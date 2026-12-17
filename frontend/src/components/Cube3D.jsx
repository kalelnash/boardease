import { House, BedDouble, MapPin, Banknote, ShieldCheck, KeyRound } from 'lucide-react';

const FACES = [
  { cls: 'front',  bg: 'bg-pine-700',  Icon: House },
  { cls: 'back',   bg: 'bg-pine-800',  Icon: BedDouble },
  { cls: 'right',  bg: 'bg-honey-500', Icon: MapPin },
  { cls: 'left',   bg: 'bg-honey-400', Icon: Banknote },
  { cls: 'top',    bg: 'bg-pine-600',  Icon: ShieldCheck },
  { cls: 'bottom', bg: 'bg-pine-900',  Icon: KeyRound },
];

export default function Cube3D({ size = 96 }) {
  const half = size / 2;
  return (
    <div className="cube-scene inline-block">
      <div className="cube" style={{ width: size, height: size }}>
        {FACES.map(({ cls, bg, Icon }) => (
          <div key={cls} className={`cube-face ${cls} ${bg} text-white`}>
            <Icon size={size * 0.42} strokeWidth={1.6} />
          </div>
        ))}
        {/* translateZ must match half size */}
        <style>{`
          .cube-face.front  { transform: translateZ(${half}px); }
          .cube-face.back   { transform: rotateY(180deg) translateZ(${half}px); }
          .cube-face.right  { transform: rotateY(90deg) translateZ(${half}px); }
          .cube-face.left   { transform: rotateY(-90deg) translateZ(${half}px); }
          .cube-face.top    { transform: rotateX(90deg) translateZ(${half}px); }
          .cube-face.bottom { transform: rotateX(-90deg) translateZ(${half}px); }
        `}</style>
      </div>
      <div className="cube-shadow" style={{ width: size * 1.15 }} />
    </div>
  );
}
