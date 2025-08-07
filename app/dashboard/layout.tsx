import { SideNav } from './side-nav'
import { UserSetup } from './_components/user-setup'

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <main className="container mx-auto pt-12">
      <UserSetup />
      <div className="flex gap-8">
        <SideNav />

        <div className="w-full">{children}</div>
      </div>
    </main>
  )
}
