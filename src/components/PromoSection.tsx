import Link from 'next/link'
import Image from 'next/image'
import { buttonVariants } from '@/components/ui/button'

const PromoSection = () => {
  return (
    <div className="relative  flex overflow-hidden rounded-2xl bg-white">
      <div className="flex min-h-[176px] flex-col justify-between p-8 pr-12">
        <p>
          Поліс ОСАЦВ не захищає Ваш автомобіль. Він захищає інших учасників дорожнього руху, яким може бути завдано
          шкоди, якщо Ви стали винуватцем ДТП.
        </p>
        <Link href="/" className={buttonVariants({ variant: 'outline', size: 'cta' })}>
          Детальніше
        </Link>
      </div>
      <div className="pic">
        <Image src="https://picsum.photos/600/300" width={520} height={300} alt="" />
      </div>
    </div>
  )
}

export default PromoSection
