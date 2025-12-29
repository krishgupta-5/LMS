type CardProps = {
  children: React.ReactNode;
  className?: string;
};

export default function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-white/5 bg-[#0a0a0c]/50 backdrop-blur-md shadow-2xl ${className}`}
    >
      {children}
    </div>
  );
}