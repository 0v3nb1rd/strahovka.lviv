import { Nav } from './Nav'
import SignButton from './SignButton'

type Props = { user: { name: string; role?: string | null } | null }

export const DrawerAdm = ({ user }: Props) => {
  return (
    <div className="drawer-side">
      <label htmlFor="drawer-adm" className="drawer-overlay"></label>
      <nav className="flex min-h-full w-80 flex-col overflow-y-auto bg-white p-4">
        <Nav role={user?.role} className="flex flex-col gap-2" />

        <hr className="mt-auto py-4" />
        {user && <SignButton name={user.name} />}
      </nav>
    </div>
  )
}
