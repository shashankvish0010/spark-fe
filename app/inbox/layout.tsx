import Header from '@/components/header';

export default function InboxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-[calc(100vh-80px)] bg-gray-50">
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
} 