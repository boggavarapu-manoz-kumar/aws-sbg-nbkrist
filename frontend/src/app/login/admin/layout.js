export const metadata = {
  title: "Admin Console · AWS SBG NBKRIST",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({ children }) {
  return <div className="min-h-screen bg-[#080808] text-[#f5f5f5]">{children}</div>;
}
