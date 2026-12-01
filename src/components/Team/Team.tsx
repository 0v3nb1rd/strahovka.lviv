import siteConfig from '@/config/site'

import { TeamElement } from './TeamElement'

const Team = () => {
  return (
    <div>
      <div className="w-full px-4 pt-10 sm:px-10">
        <div className="container mx-auto">
          <ul
            aria-label="Команда агентства"
            className="flex-wrap items-stretch sm:flex sm:justify-around xl:justify-between xl:gap-6"
          >
            {siteConfig.ourTeam.map((itm) => (
              <TeamElement key={itm.name} {...itm} />
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Team
