export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-neutral-50 text-gray-900">
      <header className="bg-white shadow-sm">
        <div className="container mx-auto p-4 flex justify-between items-center">
          <div className="text-xl font-medium">Tenants Panel</div>
          <div className="text-sm text-gray-500">admin@admin.com</div>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
