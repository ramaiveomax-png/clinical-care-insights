import type { FC } from 'react';

const Header: FC = () => {
  return (
    <header className="bg-card border-b sticky top-0 z-20 flex-shrink-0">
      <div className="container mx-auto px-4 max-w-screen-sm">
        <div className="flex items-center justify-between h-16">
          <h1 className="text-2xl font-bold font-headline text-primary">
            CCInsights.Lab ✨
          </h1>
        </div>
      </div>
    </header>
  );
};

export default Header;
