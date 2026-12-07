import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatWidget from '../features/chat/ChatWidget.jsx';

export default function AppLayout({ children }) {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <ChatWidget />
    </>
  );
}
