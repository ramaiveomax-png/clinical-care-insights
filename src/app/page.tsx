import Header from '@/components/Header';
import AppContainer from '@/components/AppContainer';

export default function Home() {
  return (
    <div className="flex flex-col h-screen">
      <Header />
      <AppContainer />
    </div>
  );
}
