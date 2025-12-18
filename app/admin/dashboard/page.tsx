import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Building2, GraduationCap, Calendar, LogOut } from "lucide-react"

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/admin/login")
  }

  // Check if user is admin
  const { data: adminUser } = await supabase.from("admin_users").select("*").eq("id", user.id).single()

  if (!adminUser) {
    redirect("/admin/login")
  }

  // Get counts
  const { count: instellingenCount } = await supabase
    .from("culturele_instellingen")
    .select("*", { count: "exact", head: true })

  const { count: docentenCount } = await supabase
    .from("docenten_aanmeldingen")
    .select("*", { count: "exact", head: true })

  const { count: programmaCount } = await supabase.from("programma").select("*", { count: "exact", head: true })

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-purple-50 to-blue-50 py-6 sm:py-12 px-3 sm:px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-gray-900">Admin Dashboard</h1>
            <p className="text-sm sm:text-base md:text-lg text-gray-700 mt-1 sm:mt-2">Welkom, {adminUser.email}</p>
          </div>
          <form action="/api/auth/signout" method="post">
            <Button variant="outline" className="font-bold bg-transparent">
              <LogOut className="h-4 w-4 mr-2" />
              Uitloggen
            </Button>
          </form>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
          <Card className="border-2 sm:border-4 border-pink-500">
            <CardHeader className="bg-linear-to-r from-pink-500 to-purple-600 text-white">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-6 w-6" />
                Instellingen
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="text-4xl font-black text-pink-500 mb-4">{instellingenCount || 0}</div>
              <Button asChild className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold">
                <Link href="/admin/instellingen">Beheer Instellingen</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-4 border-yellow-400">
            <CardHeader className="bg-linear-to-r from-yellow-400 to-pink-500 text-black">
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-6 w-6" />
                Docenten
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="text-4xl font-black text-yellow-600 mb-4">{docentenCount || 0}</div>
              <Button asChild className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold">
                <Link href="/admin/docenten">Beheer Docenten</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-4 border-blue-500">
            <CardHeader className="bg-linear-to-r from-blue-500 to-purple-600 text-white">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-6 w-6" />
                Programma
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="text-4xl font-black text-blue-500 mb-4">{programmaCount || 0}</div>
              <Button asChild className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold">
                <Link href="/admin/programma">Beheer Programma</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="border-4 border-purple-500">
          <CardHeader className="bg-linear-to-r from-purple-500 to-pink-600 text-white">
            <CardTitle className="text-2xl">Snelle acties</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-2 gap-4">
              <Button asChild variant="outline" className="h-auto py-4 font-bold bg-transparent">
                <Link href="/admin/programma/genereren">
                  <Calendar className="h-5 w-5 mr-2" />
                  Programma Genereren
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-4 font-bold bg-transparent">
                <Link href="/admin/export">
                  <Building2 className="h-5 w-5 mr-2" />
                  Exporteer naar PDF
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
