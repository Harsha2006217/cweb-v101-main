"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Building2,
  GraduationCap,
  Calendar,
  Sparkles,
  Users,
  FileText,
  LogOut,
  Edit3,
  TrendingUp,
  Shield,
  Loader2,
} from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";

// Admin gebruiker interface
interface AdminUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: "admin" | "superadmin";
}

// Statistieken interface
interface DashboardStats {
  institutions: number;
  institutionsApproved: number;
  institutionsPending: number;
  teachers: number;
  teachersConfirmed: number;
  teachersPending: number;
  classes: number;
  totalStudents: number;
  growth: {
    institutions: number;
    teachers: number;
    classes: number;
    students: number;
  };
}

// Recente activiteit interface
interface RecentActivity {
  type: "institution" | "teacher";
  id: string;
  name: string;
  subtitle: string | null;
  timeAgo: string;
}

export default function AdminDashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const router = useRouter();

  // Controleer authenticatie
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/admin/auth/me");
        const data = await response.json();

        if (!response.ok || !data.success) {
          router.push("/admin/login");
          return;
        }

        setAdmin(data.admin);
      } catch (error) {
        console.error("Auth check error:", error);
        router.push("/admin/login");
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  // Haal statistieken op van de database
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/admin/stats");
        const data = await response.json();

        if (response.ok && data.success) {
          setStats(data.stats);
          setRecentActivity(data.recentActivity || []);
        }
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setStatsLoading(false);
      }
    };

    // Alleen ophalen als gebruiker ingelogd is
    if (!isLoading && admin) {
      fetchStats();
    }
  }, [isLoading, admin]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout error:", error);
    }
    router.push("/admin/login");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          </div>
        </div>
      </div>
    );
  }

  const userName = admin ? `${admin.first_name} ${admin.last_name}` : "Admin";

  // Standaard waarden als stats nog laden
  const displayStats = stats || {
    institutions: 0,
    teachers: 0,
    classes: 0,
    totalStudents: 0,
    growth: { institutions: 0, teachers: 0, classes: 0, students: 0 },
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <Breadcrumbs />

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-black mb-2 text-orange-900">
              Admin Dashboard
            </h1>
            <p className="text-lg text-gray-700">
              Culturele INTROWEEK MBO 2026 - Beheer & Overzicht
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 font-medium">
              Welkom, {userName}
            </span>
            <Button onClick={handleLogout} variant="outline" size="sm">
              <LogOut className="mr-2 h-4 w-4" />
              Uitloggen
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-orange-200">
            <div className="flex items-center justify-between mb-4">
              <div className="h-14 w-14 bg-linear-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                <Building2 className="h-7 w-7 text-white" />
              </div>
              {statsLoading ? (
                <Loader2 className="h-8 w-8 text-orange-600 animate-spin" />
              ) : (
                <span className="text-4xl font-black text-orange-600">
                  {displayStats.institutions}
                </span>
              )}
            </div>
            <div className="text-sm font-medium text-gray-700">
              Aangemelde Instellingen
            </div>
            {!statsLoading && displayStats.growth.institutions > 0 && (
              <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />+
                {displayStats.growth.institutions} deze week
              </div>
            )}
          </Card>

          <Card className="p-6 hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-purple-200">
            <div className="flex items-center justify-between mb-4">
              <div className="h-14 w-14 bg-linear-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <GraduationCap className="h-7 w-7 text-white" />
              </div>
              {statsLoading ? (
                <Loader2 className="h-8 w-8 text-purple-600 animate-spin" />
              ) : (
                <span className="text-4xl font-black text-purple-600">
                  {displayStats.teachers}
                </span>
              )}
            </div>
            <div className="text-sm font-medium text-gray-700">
              Aangemelde Docenten
            </div>
            {!statsLoading && displayStats.growth.teachers > 0 && (
              <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />+
                {displayStats.growth.teachers} deze week
              </div>
            )}
          </Card>

          <Card className="p-6 hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-pink-200">
            <div className="flex items-center justify-between mb-4">
              <div className="h-14 w-14 bg-linear-to-br from-pink-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                <Users className="h-7 w-7 text-white" />
              </div>
              {statsLoading ? (
                <Loader2 className="h-8 w-8 text-pink-600 animate-spin" />
              ) : (
                <span className="text-4xl font-black text-pink-600">
                  {displayStats.classes}
                </span>
              )}
            </div>
            <div className="text-sm font-medium text-gray-700">
              Aangemelde Klassen
            </div>
            {!statsLoading && displayStats.growth.classes > 0 && (
              <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />+{displayStats.growth.classes}{" "}
                deze week
              </div>
            )}
          </Card>

          <Card className="p-6 hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-blue-200">
            <div className="flex items-center justify-between mb-4">
              <div className="h-14 w-14 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Users className="h-7 w-7 text-white" />
              </div>
              {statsLoading ? (
                <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
              ) : (
                <span className="text-4xl font-black text-blue-600">
                  {displayStats.totalStudents.toLocaleString("nl-NL")}
                </span>
              )}
            </div>
            <div className="text-sm font-medium text-gray-700">
              Totaal Studenten
            </div>
            {!statsLoading && displayStats.growth.students > 0 && (
              <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />+
                {displayStats.growth.students} deze week
              </div>
            )}
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="mb-8">
          <Card className="p-6 border-2 border-orange-200">
            <h2 className="text-xl font-bold mb-4 text-gray-900">
              Recente Aanmeldingen
            </h2>
            {statsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 text-orange-600 animate-spin" />
              </div>
            ) : recentActivity.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.map((activity) => (
                  <div
                    key={`${activity.type}-${activity.id}`}
                    className="flex items-center gap-4 p-4 bg-linear-to-r from-orange-50 to-pink-50 rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div
                      className={`h-12 w-12 rounded-xl flex items-center justify-center shadow-md ${
                        activity.type === "institution"
                          ? "bg-linear-to-br from-orange-500 to-orange-600"
                          : "bg-linear-to-br from-purple-500 to-purple-600"
                      }`}
                    >
                      {activity.type === "institution" ? (
                        <Building2 className="h-6 w-6 text-white" />
                      ) : (
                        <GraduationCap className="h-6 w-6 text-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-gray-900">
                        {activity.name}
                        {activity.subtitle && (
                          <span className="font-normal text-gray-600">
                            {" "}
                            - {activity.subtitle}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-600">
                        {activity.timeAgo}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>Nog geen recente aanmeldingen</p>
              </div>
            )}
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 text-gray-900">
            Snelle Acties
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="p-6 hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-orange-200">
              <div className="h-14 w-14 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
                <Edit3 className="h-7 w-7 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">
                Content Beheer
              </h3>
              <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                Bewerk teksten op de website zonder code aan te passen
              </p>
              <Button
                asChild
                className="w-full bg-orange-600 hover:bg-orange-700 font-bold"
              >
                <Link href="/admin/content">Beheer Content</Link>
              </Button>
            </Card>

            <Card className="p-6 hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-orange-200">
              <div className="h-14 w-14 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
                <Building2 className="h-7 w-7 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">
                Instellingen Beheren
              </h3>
              <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                Bekijk en beheer alle aangemelde culturele instellingen, hun
                beschikbaarheid en capaciteit
              </p>
              <Button
                asChild
                className="w-full bg-orange-600 hover:bg-orange-700 font-bold"
              >
                <Link href="/admin/instellingen">Bekijk Instellingen</Link>
              </Button>
            </Card>

            <Card className="p-6 hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-orange-200">
              <div className="h-14 w-14 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
                <GraduationCap className="h-7 w-7 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">
                Docenten Beheren
              </h3>
              <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                Overzicht van alle aangemelde docenten en hun klassen met
                voorkeuren en eerdere bezoeken
              </p>
              <Button
                asChild
                className="w-full bg-orange-600 hover:bg-orange-700 font-bold"
              >
                <Link href="/admin/docenten">Bekijk Docenten</Link>
              </Button>
            </Card>

            <Card className="p-6 hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-orange-200">
              <div className="h-14 w-14 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
                <Sparkles className="h-7 w-7 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">
                Automatische Planning
              </h3>
              <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                Genereer een optimaal programma op basis van locatie, capaciteit
                en diversiteit
              </p>
              <Button
                asChild
                className="w-full bg-orange-600 hover:bg-orange-700 font-bold"
              >
                <Link href="/admin/planning">Genereer Planning</Link>
              </Button>
            </Card>

            <Card className="p-6 hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-orange-200">
              <div className="h-14 w-14 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
                <Calendar className="h-7 w-7 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">
                Planning Overzicht
              </h3>
              <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                Bekijk het volledige programma per dag, instelling of klas met
                mogelijkheid tot aanpassen
              </p>
              <Button
                asChild
                variant="outline"
                className="w-full border-2 border-orange-600 hover:bg-orange-50 font-bold bg-transparent"
              >
                <Link href="/admin/schema">Bekijk Schema</Link>
              </Button>
            </Card>

            <Card className="p-6 hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-orange-200">
              <div className="h-14 w-14 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
                <FileText className="h-7 w-7 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">
                Rapporten & Export
              </h3>
              <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                Exporteer programma's voor instellingen, docenten en algemeen
                overzicht naar Excel/PDF
              </p>
              <Button
                asChild
                variant="outline"
                className="w-full border-2 border-orange-600 hover:bg-orange-50 font-bold bg-transparent"
              >
                <Link href="/admin/export">Exporteer Data</Link>
              </Button>
            </Card>

            {admin?.role === "superadmin" && (
              <Card className="p-6 hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-yellow-200 bg-linear-to-br from-yellow-50 to-amber-50">
                <div className="h-14 w-14 bg-yellow-100 rounded-xl flex items-center justify-center mb-4">
                  <Shield className="h-7 w-7 text-yellow-600" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-gray-900">
                  Admin Beheer
                </h3>
                <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                  Beheer admin accounts en nodig nieuwe admins uit via magic
                  link
                </p>
                <Button
                  asChild
                  className="w-full bg-yellow-600 hover:bg-yellow-700 font-bold"
                >
                  <Link href="/admin/beheer">Beheer Admins</Link>
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
