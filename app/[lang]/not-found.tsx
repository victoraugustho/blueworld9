import { NotFoundContent } from "@/components/not-found-content"
import { getDictionary, getLocale } from "@/lib/dictionaries"

export default async function NotFound() {
  const locale = await getLocale()
  const dict = await getDictionary()
  return <NotFoundContent t={dict.notFound} locale={locale} />
}
