type CardProps = {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
};

export default function Card({ children, className = "", onClick }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-white/5 bg-[#0a0a0c]/50 backdrop-blur-md shadow-2xl ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
