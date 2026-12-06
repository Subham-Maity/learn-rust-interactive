import { TopBar } from './_components/top-bar';

export default function LearnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-anvil text-chalk">
      <TopBar />
      <div className="flex-1">{children}</div>
    </div>
  );
}

