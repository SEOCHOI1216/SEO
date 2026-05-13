import './globals.css';

export const metadata = {
  title: 'atelier — quiet clothing',
  description: '깔끔 모던한 의류·잡화 셀렉트샵',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
