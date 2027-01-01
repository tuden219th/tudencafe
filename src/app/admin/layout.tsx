import Frame from "./Frame";
export const metadata = { robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Frame>{children}</Frame>;
}
