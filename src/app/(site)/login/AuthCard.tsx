// Shared frame of the sign-in, forgot-password and reset-password pages.
export default function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="main pt-32">
      <div className="container mx-auto">
        <section className="mx-auto mb-14 mt-2 max-w-md rounded-2xl bg-white p-6 shadow-md sm:p-10">
          <h1 className="mb-6 text-center text-2xl font-bold sm:text-3xl">{title}</h1>
          {children}
        </section>
      </div>
    </main>
  )
}
