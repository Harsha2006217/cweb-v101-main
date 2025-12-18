"use client";

import type React from "react";

import { useState, useEffect, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  Check,
  Edit2,
  User,
  School,
  MapPin,
  Users,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";


const COLLEGES = [
  {
    name: "Hout en Meubileringscollege",
    street: "Hout en Meubileringscollege",
    number: "173-175",
    postcode: "1000 AA",
    city: "Amsterdam",
  },
  {
    name: "Mediacollege Amsterdam",
    street: "Contactweg",
    number: "36",
    postcode: "1014 AN",
    city: "Amsterdam",
  },
  {
    name: "MBO College Amstelland",
    street: "Maalderij",
    number: "37",
    postcode: "1185 ZC",
    city: "Amstelveen",
  },
  {
    name: "MBO College Airport",
    street: "Oppaallaan",
    number: "25",
    postcode: "2132 XV",
    city: "Hoofddorp",
  },
  {
    name: "MBO College Almere",
    street: "Straat van Florida",
    number: "1",
    postcode: "1334 PA",
    city: "Almere",
  },
  {
    name: "MBO College Poort (Almere)",
    street: "Winterspelenplein",
    number: "25",
    postcode: "1362 LE",
    city: "Almere",
  },
  {
    name: "MBO College Centrum",
    street: "Da Costastraat",
    number: "60",
    postcode: "1053 ZP",
    city: "Amsterdam",
  },
  {
    name: "MBO College Hilversum",
    street: "Arena",
    number: "301",
    postcode: "1213 NW",
    city: "Hilversum",
  },
  {
    name: "MBO College Lelystad",
    street: "Agorawagenplein",
    number: "1",
    postcode: "8224 KP",
    city: "Lelystad",
  },
  {
    name: "MBO College Noord",
    street: "Gare du Nord",
    number: "13",
    postcode: "1022 LD",
    city: "Amsterdam",
  },
  {
    name: "MBO College West",
    street: "Laan van Spartaan",
    number: "2",
    postcode: "1061 MA",
    city: "Amsterdam",
  },
  {
    name: "MBO College Westpoort",
    street: "Tempelhofstraat",
    number: "80",
    postcode: "1043 EB",
    city: "Amsterdam",
  },
  {
    name: "MBO College Zuid",
    street: "Europaboulevard",
    number: "13",
    postcode: "1079 PC",
    city: "Amsterdam",
  },
  {
    name: "MBO College Zuidoost",
    street: "Fraijlemaborg",
    number: "135",
    postcode: "1102 CV",
    city: "Amsterdam",
  },
];

const DAYS = [
  { value: "monday", label: "Maandag 31 augustus 2026" },
  { value: "tuesday", label: "Dinsdag 1 september 2026" },
  { value: "wednesday", label: "Woensdag 2 september 2026" },
  { value: "thursday", label: "Donderdag 3 september 2026" },
  { value: "friday", label: "Vrijdag 4 september 2026" },
];

interface ClassInfo {
  id: string;
  name: string;
  studentCount: string;
  year: string;
  customYear: string;
  previousParticipation: string;
  previousVisits: string;
  mentorAttending: boolean;
  mentorName: string;
  mentorPhone: string;
  mentorEmail: string;
}

function DocentenEditContent() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const token = searchParams.get("token");


  const [formData, setFormData] = useState({
    teacherName: "",
    email: "",
    emailConfirm: "",
    function: "",
    college: "",
    customCollege: "",
    program: "",
    street: "",
    number: "",
    postcode: "",
    city: "",
  });

  const [selectedDays, setSelectedDays] = useState<{
    [key: string]: {
      selected: boolean;
      activityCount: "1" | "2";
      dayPart: "morning" | "afternoon" | "both" | "";
    };
  }>({
    monday: { selected: false, activityCount: "1", dayPart: "morning" },
    tuesday: { selected: false, activityCount: "1", dayPart: "morning" },
    wednesday: { selected: false, activityCount: "1", dayPart: "morning" },
    thursday: { selected: false, activityCount: "1", dayPart: "morning" },
    friday: { selected: false, activityCount: "1", dayPart: "morning" },
  });

  const [classes, setClasses] = useState<ClassInfo[]>([
    {
      id: "1",
      name: "",
      studentCount: "",
      year: "1",
      customYear: "",
      previousParticipation: "no",
      previousVisits: "",
      mentorAttending: false,
      mentorName: "",
      mentorPhone: "",
      mentorEmail: "",
    },
  ]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (field === "emailConfirm" || field === "email") {
      if (field === "emailConfirm" && value !== formData.email) {
        setEmailError("E-mailadressen komen niet overeen");
      } else if (
        field === "email" &&
        formData.emailConfirm &&
        value !== formData.emailConfirm
      ) {
        setEmailError("E-mailadressen komen niet overeen");
      } else {
        setEmailError("");
      }
    }
  };

  const handleClassChange = (
    id: string,
    field: keyof ClassInfo,
    value: string | boolean
  ) => {
    setClasses((prev) =>
      prev.map((cls) => (cls.id === id ? { ...cls, [field]: value } : cls))
    );
  };

  const addClass = () => {
    const newId = (
      Math.max(...classes.map((c) => Number.parseInt(c.id))) + 1
    ).toString();
    setClasses((prev) => [
      ...prev,
      {
        id: newId,
        name: "",
        studentCount: "",
        year: "1",
        customYear: "",
        previousParticipation: "no",
        previousVisits: "",
        mentorAttending: false,
        mentorName: "",
        mentorPhone: "",
        mentorEmail: "",
      },
    ]);
  };

  const onCollegePicked = (college: string) => {
    const selectedCollege = COLLEGES.find((c) => c.name === college);
    setFormData((prev) => ({
      ...prev,
      college,
      street: selectedCollege?.street || prev.street,
      number: selectedCollege?.number || prev.number,
      postcode: selectedCollege?.postcode || prev.postcode,
      city: selectedCollege?.city || prev.city,
    }));
  };

  const removeClass = (id: string) => {
    if (classes.length > 1) {
      setClasses((prev) => prev.filter((cls) => cls.id !== id));
    }
  };

  const getSelectedDaysCount = () =>
    Object.values(selectedDays).filter((d) => d.selected).length;

  const toggleDay = (day: string) => {
    const currentlySelected = selectedDays[day].selected;
    const selectedCount = getSelectedDaysCount();

    // If trying to select and already have 2 selected, don't allow
    if (!currentlySelected && selectedCount >= 2) return;

    setSelectedDays((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        selected: !currentlySelected,
        // Reset options when deselecting
        activityCount: currentlySelected ? "1" : prev[day].activityCount,
        dayPart: currentlySelected ? "" : prev[day].dayPart,
      },
    }));
  };

  const updateDayOption = (
    day: string,
    field: "activityCount" | "dayPart",
    value: string
  ) => {
    setSelectedDays((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }));
  };

  const getDayPartLabel = (dayPart: string) => {
    switch (dayPart) {
      case "morning":
        return "Ochtend (09:00 - 13:00)";
      case "afternoon":
        return "Middag (13:00 - 17:00)";
      case "both":
        return "Hele dag (09:00 - 17:00)";
      default:
        return dayPart;
    }
  };

  const isFormValid = () => {
    // Check basic form fields
    const basicFieldsValid =
      formData.teacherName &&
      formData.email &&
      formData.emailConfirm &&
      !emailError &&
      formData.function &&
      formData.college &&
      formData.program &&
      formData.street &&
      formData.number &&
      formData.postcode &&
      formData.city;

    if (!basicFieldsValid) return false;

    // Check if customCollege is filled when college is 'anders'
    if (formData.college === "anders" && !formData.customCollege) return false;

    // Check if at least one day is selected with valid options
    const selectedDayEntries = Object.entries(selectedDays).filter(
      ([_, d]) => d.selected
    );
    if (selectedDayEntries.length === 0) return false;

    // Check each selected day has dayPart selected
    const allDaysValid = selectedDayEntries.every(([_, day]) => {
      // If 2 activities, dayPart should be "both" (hele dag)
      if (day.activityCount === "2") return true;
      // If 1 activity, dayPart must be selected
      return day.dayPart !== "";
    });

    // Check if all classes have required fields
    const allClassesValid = classes.every((classInfo) => {
      const basicValid =
        classInfo.name && classInfo.studentCount && classInfo.year;

      // If year is "anders", customYear is required
      if (classInfo.year === "anders" && !classInfo.customYear) return false;

      // If not first year and previous participation is yes, check if previousVisits is filled (optional but good UX)
      return basicValid;
    });

    return allClassesValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.email !== formData.emailConfirm) {
      setEmailError("E-mailadressen komen niet overeen");
      return;
    }

    // Show confirmation page instead of submitting directly
    setShowConfirmation(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/aanmelden/docenten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          classes,
          selectedDays: Object.entries(selectedDays)
            .map(([dayKey, day]) => ({
              day: dayKey,
              selectedDay: day.selected,
              activityCount: day.activityCount,
              dayPart: day.dayPart,
            })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Er is iets misgegaan");
      }

      toast({
        title: "Aanmelding succesvol!",
        description:
          "U ontvangt een bevestigingsmail met het programma voor uw klas(sen).",
      });

      router.push("/docenten/aanmelden/bevestiging");
    } catch (error: any) {
      toast({
        title: "Fout bij aanmelden",
        description:
          error?.message || "Er is iets misgegaan. Probeer het opnieuw.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = () => {
    setShowConfirmation(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getDayLabel = (value: string) => {
    return DAYS.find((d) => d.value === value)?.label || value;
  };

  const getStudentCountLabel = (value: string) => {
    switch (value) {
      case "<20":
        return "Minder dan 20";
      case "<25":
        return "Minder dan 25";
      case "<30":
        return "Minder dan 30";
      default:
        return value;
    }
  };

  const getYearLabel = (year: string, customYear: string) => {
    if (year === "anders") return customYear;
    return `${year}e jaar`;
  };

  //Fetching data from DB
  useEffect(() => {
    async function fetchData() {
      if (!token) {
        router.push("/404");
        return;
      }

      try {
        const supabase = createClient();

        // Fetch institution
        const { data: docData, error: docError } = await supabase
          .from("docenten_aanmeldingen")
          .select()
          .eq("edit_token", token)
          .single();
          console.log("Fetched institution data:", docData, docError);
          console.log("Example:", docData.street);

        if (docError) throw docError;

        // Pre-fill form data
        setFormData({
          teacherName: docData.naam_docent,
          email: docData.email_docent,
          emailConfirm: docData.email_docent,
          function: docData.functie,
          college: docData.college !== COLLEGES.map((c) => c.name) ? docData.custom_college : docData.college && docData.college !== "anders" ? docData.college : "anders",
          customCollege: docData.custom_college || "",
          program: docData.opleiding,
          street: docData.adres_opleiding.street,
          number: docData.adres_opleiding.number,
          postcode: docData.adres_opleiding.postcode,
          city: docData.adres_opleiding.city,
        });

        // All chosen days
        const grouped: Record<string, string[]> = {};
        const parsedSelectedDays = JSON.parse(docData.selectedDays) || [];
        setSelectedDays(
          parsedSelectedDays.reduce((acc: any, day: any) => {
            acc[day.day] = {
              selected: day.selected,
              activityCount: day.activityCount,
              dayPart: day.dayPart,
            };
            return acc;
          }, {})
        );
      } catch (error) {
        console.error("[v0] Error fetching data:", error);
        toast({
          title: "Fout",
          description: "Kon gegevens niet laden",
          variant: "destructive",
        });
      } finally {
        return false;
      }
    }

    fetchData();
  }, [token, toast]);

  // Confirmation Page
  if (showConfirmation) {
    return (
      <div className="min-h-screen bg-linear-to-br from-purple-100 via-purple-50 to-pink-50 py-6 sm:py-12 px-3 sm:px-4">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            className="mb-4 sm:mb-6 text-sm sm:text-base"
            onClick={handleEdit}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Terug naar formulier</span>
            <span className="sm:hidden">Terug</span>
          </Button>

          <Card className="p-4 sm:p-6 md:p-8 border-2 sm:border-4 border-purple-400 bg-white">
            <div className="mb-6 sm:mb-8">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <Check className="h-5 w-5 text-purple-600" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  Controleer uw aanmelding
                </h1>
              </div>
              <p className="text-sm sm:text-base text-gray-600 ml-13">
                Controleer of alle gegevens correct zijn voordat u de aanmelding
                verstuurt.
              </p>
            </div>

            <div className="space-y-6">
              {/* Teacher Information Summary */}
              <div className="border rounded-lg p-4 sm:p-6 bg-gray-50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <User className="h-5 w-5 text-purple-600" />
                    <h2 className="text-lg font-semibold text-gray-900">
                      Uw Gegevens
                    </h2>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleEdit}
                    className="text-purple-600 hover:text-purple-700"
                  >
                    <Edit2 className="h-4 w-4 mr-1" />
                    Wijzigen
                  </Button>
                </div>
                <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                  <div>
                    <dt className="text-gray-500">Naam</dt>
                    <dd className="font-medium text-gray-900">
                      {formData.teacherName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gray-500">E-mailadres</dt>
                    <dd className="font-medium text-gray-900">
                      {formData.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gray-500">Functie</dt>
                    <dd className="font-medium text-gray-900">
                      {formData.function}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gray-500">College</dt>
                    <dd className="font-medium text-gray-900">
                      {formData.college === "anders"
                        ? formData.customCollege
                        : formData.college}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-gray-500">Opleiding</dt>
                    <dd className="font-medium text-gray-900">
                      {formData.program}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Address Summary */}
              <div className="border rounded-lg p-4 sm:p-6 bg-gray-50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-purple-600" />
                    <h2 className="text-lg font-semibold text-gray-900">
                      Adres Opleiding
                    </h2>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleEdit}
                    className="text-purple-600 hover:text-purple-700"
                  >
                    <Edit2 className="h-4 w-4 mr-1" />
                    Wijzigen
                  </Button>
                </div>
                <p className="text-sm font-medium text-gray-900">
                  {formData.street} {formData.number}, {formData.postcode}{" "}
                  {formData.city}
                </p>
              </div>

              {/* Classes Summary */}
              <div className="border rounded-lg p-4 sm:p-6 bg-gray-50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-purple-600" />
                    <h2 className="text-lg font-semibold text-gray-900">
                      Klassen ({classes.length})
                    </h2>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleEdit}
                    className="text-purple-600 hover:text-purple-700"
                  >
                    <Edit2 className="h-4 w-4 mr-1" />
                    Wijzigen
                  </Button>
                </div>
                <div className="space-y-4">
                  {classes.map((cls, index) => (
                    <div
                      key={cls.id}
                      className="border-l-4 border-purple-400 pl-4 py-2"
                    >
                      <h3 className="font-semibold text-gray-900">
                        Klas {index + 1}: {cls.name}
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm mt-2">
                        <div>
                          <span className="text-gray-500">
                            Aantal studenten:
                          </span>{" "}
                          <span className="font-medium">
                            {getStudentCountLabel(cls.studentCount)}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Leerjaar:</span>{" "}
                          <span className="font-medium">
                            {getYearLabel(cls.year, cls.customYear)}
                          </span>
                        </div>
                        {cls.mentorAttending && (
                          <div className="sm:col-span-2">
                            <span className="inline-flex items-center text-green-700 bg-green-100 px-2 py-0.5 rounded text-xs">
                              <Check className="h-3 w-3 mr-1" />
                              Mentor gaat mee: {cls.mentorName} (
                              {cls.mentorPhone}, {cls.mentorEmail})
                            </span>
                          </div>
                        )}
                        {cls.year !== "1" &&
                          cls.year !== "anders" &&
                          cls.previousParticipation === "yes" && (
                            <div className="sm:col-span-2 mt-1">
                              <span className="text-gray-500">
                                Vorige deelname:
                              </span>{" "}
                              <span className="font-medium">
                                {cls.previousVisits || "Niet gespecificeerd"}
                              </span>
                            </div>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Preferences Summary */}
              <div className="border rounded-lg p-4 sm:p-6 bg-gray-50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-purple-600" />
                    <h2 className="text-lg font-semibold text-gray-900">
                      Programma Voorkeuren
                    </h2>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleEdit}
                    className="text-purple-600 hover:text-purple-700"
                  >
                    <Edit2 className="h-4 w-4 mr-1" />
                    Wijzigen
                  </Button>
                </div>
                <dl className="space-y-3 text-sm">
                  {Object.entries(selectedDays)
                    .filter(([_, day]) => day.selected)
                    .map(([dayKey, day]) => (
                      <div
                        key={dayKey}
                        className="border-l-4 border-purple-400 pl-4 py-2"
                      >
                        <dt className="font-semibold text-gray-900">
                          {getDayLabel(dayKey)}
                        </dt>
                        <dd className="text-gray-600 mt-1">
                          {day.activityCount} activiteit
                          {day.activityCount !== "1" ? "en" : ""}
                          {day.activityCount === "1" && day.dayPart && (
                            <span> • {getDayPartLabel(day.dayPart)}</span>
                          )}
                          {day.activityCount === "2" && (
                            <span> • Hele dag</span>
                          )}
                        </dd>
                      </div>
                    ))}
                </dl>
              </div>

              {/* Important Notice */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-800">
                  <strong>Let op:</strong> Na het versturen van uw aanmelding
                  ontvangt u een bevestigingsmail. Het programma voor uw
                  klas(sen) wordt rond 1 juni 2026 per e-mail verzonden.
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto order-2 sm:order-1"
                  onClick={handleEdit}
                  disabled={isSubmitting}
                >
                  <Edit2 className="mr-2 h-4 w-4" />
                  Gegevens wijzigen
                </Button>
                <Button
                  size="lg"
                  className="w-full sm:flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold order-1 sm:order-2"
                  onClick={handleFinalSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Bezig met versturen...
                    </>
                  ) : (
                    <>
                      <Check className="mr-2 h-5 w-5" />
                      Aanmelding Bevestigen & Versturen
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-100 via-purple-50 to-pink-50 py-6 sm:py-12 px-3 sm:px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-start gap-3 sm:gap-0 mb-4 sm:mb-6 animate-fadeInDown">
          <Button
            asChild
            variant="ghost"
            className="hover:bg-pink-100 transition-colors text-sm sm:text-base"
          >
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Terug naar home</span>
              <span className="sm:hidden">Terug</span>
            </Link>
          </Button>
        </div>

        <Card className="p-4 sm:p-6 md:p-8 border-2 sm:border-4 border-purple-400 bg-white">
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2 text-gray-900">
              Aanmelden Docent
            </h1>
            <p className="text-sm sm:text-base text-gray-600">
              Meld uw klas(sen) aan voor de Culturele INTROWEEK MBO 2026 (31
              augustus - 4 september 2026)
            </p>
            <p className="text-xs sm:text-sm text-orange-600 font-bold mt-2">
              Deadline: 1 mei 2026
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* Teacher Information */}
            <div className="space-y-3 sm:space-y-4">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                Uw Gegevens
              </h2>

              <div>
                <Label htmlFor="teacherName">
                  Naam docent/aanmelder <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="teacherName"
                  value={formData.teacherName}
                  onChange={(e) =>
                    handleInputChange("teacherName", e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="email">
                  E-mailadres <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="emailConfirm">
                  Bevestig e-mailadres <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="emailConfirm"
                  type="email"
                  value={formData.emailConfirm}
                  onChange={(e) =>
                    handleInputChange("emailConfirm", e.target.value)
                  }
                  required
                  className={emailError ? "border-red-500" : ""}
                />
                {emailError && (
                  <p className="text-sm text-red-600 mt-1">{emailError}</p>
                )}
              </div>

              <div>
                <Label htmlFor="function">
                  Functie <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="function"
                  value={formData.function}
                  onChange={(e) =>
                    handleInputChange("function", e.target.value)
                  }
                  placeholder="Bijv. Docent, Mentor, Cultuurcoördinator"
                  required
                />
              </div>

              <div>
                <Label htmlFor="college">
                  College <span className="text-red-500">*</span>
                </Label>
                <select
                  id="college"
                  value={formData.college}
                  onChange={(e) => onCollegePicked(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  required
                >
                  <option disabled value="">
                    Selecteer een college
                  </option>
                  {COLLEGES.map((college) => (
                    <option key={college.name} value={college.name}>
                      {college.name}
                    </option>
                  ))}
                  <option value="anders">Anders..</option>
                </select>
              </div>

              {formData.college === "anders" && (
                <div>
                  <Label htmlFor="customCollege">
                    Naam van uw college <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="customCollege"
                    value={formData.customCollege}
                    onChange={(e) =>
                      handleInputChange("customCollege", e.target.value)
                    }
                    placeholder="Vul de naam van uw college in"
                    required
                  />
                </div>
              )}

              <div>
                <Label htmlFor="program">
                  Opleiding <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="program"
                  value={formData.program}
                  onChange={(e) => handleInputChange("program", e.target.value)}
                  placeholder="Naam van de opleiding"
                  required
                />
              </div>

              <div className="space-y-4">
                <Label className="font-semibold">
                  Adres waar de opleiding is gevestigd{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="street" className="text-sm">
                      Straatnaam
                    </Label>
                    <Input
                      id="street"
                      value={formData.street}
                      onChange={(e) =>
                        handleInputChange("street", e.target.value)
                      }
                      placeholder="Straatnaam"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="number" className="text-sm">
                      Huisnummer
                    </Label>
                    <Input
                      id="number"
                      value={formData.number}
                      onChange={(e) =>
                        handleInputChange("number", e.target.value)
                      }
                      placeholder="Huisnummer"
                      required
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="postcode" className="text-sm">
                      Postcode
                    </Label>
                    <Input
                      id="postcode"
                      value={formData.postcode}
                      onChange={(e) =>
                        handleInputChange("postcode", e.target.value)
                      }
                      placeholder="1234 AB"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="city" className="text-sm">
                      Plaats
                    </Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) =>
                        handleInputChange("city", e.target.value)
                      }
                      placeholder="Plaats"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Class Information */}
            <div className="space-y-3 sm:space-y-4 pt-4 sm:pt-6 border-t">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                  Klas Informatie
                </h2>
                <Button
                  type="button"
                  onClick={addClass}
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto text-sm"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Klas Toevoegen
                </Button>
              </div>

              {classes.map((classInfo, index) => (
                <Card
                  key={classInfo.id}
                  className="p-3 sm:p-4 bg-gray-50 border-2 border-gray-200"
                >
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                      Klas {index + 1}
                    </h3>
                    {classes.length > 1 && (
                      <Button
                        type="button"
                        onClick={() => removeClass(classInfo.id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor={`className-${classInfo.id}`}>
                        Naam van de klas <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id={`className-${classInfo.id}`}
                        value={classInfo.name}
                        onChange={(e) =>
                          handleClassChange(
                            classInfo.id,
                            "name",
                            e.target.value
                          )
                        }
                        placeholder="Bijv. 1A, 2B, etc."
                        required
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor={`studentCount-${classInfo.id}`}>
                          Aantal studenten{" "}
                          <span className="text-red-500">*</span>
                        </Label>
                        <select
                          id={`studentCount-${classInfo.id}`}
                          value={classInfo.studentCount}
                          onChange={(e) =>
                            handleClassChange(
                              classInfo.id,
                              "studentCount",
                              e.target.value
                            )
                          }
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          required
                        >
                          <option value="">Selecteer aantal</option>
                          <option value="<20">Minder dan 20</option>
                          <option value="<25">Minder dan 25</option>
                          <option value="<30">Minder dan 30</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor={`year-${classInfo.id}`}>
                          Leerjaar <span className="text-red-500">*</span>
                        </Label>
                        <select
                          id={`year-${classInfo.id}`}
                          value={classInfo.year}
                          onChange={(e) =>
                            handleClassChange(
                              classInfo.id,
                              "year",
                              e.target.value
                            )
                          }
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          required
                        >
                          <option value="1">1e jaar</option>
                          <option value="2">2e jaar</option>
                          <option value="3">3e jaar</option>
                          <option value="4">4e jaar</option>
                          <option value="anders">Anders, namelijk...</option>
                        </select>
                      </div>
                    </div>

                    {classInfo.year === "anders" && (
                      <div>
                        <Label htmlFor={`customYear-${classInfo.id}`}>
                          Specificeer leerjaar{" "}
                          <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id={`customYear-${classInfo.id}`}
                          value={classInfo.customYear}
                          onChange={(e) =>
                            handleClassChange(
                              classInfo.id,
                              "customYear",
                              e.target.value
                            )
                          }
                          placeholder="Bijv. gemengd, schakelklas, etc."
                          required
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`mentorAttending-${classInfo.id}`}
                        checked={classInfo.mentorAttending}
                        onChange={(e) =>
                          handleClassChange(
                            classInfo.id,
                            "mentorAttending",
                            e.target.checked
                          )
                        }
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      <Label
                        htmlFor={`mentorAttending-${classInfo.id}`}
                        className="font-normal cursor-pointer"
                      >
                        De mentor gaat mee
                      </Label>
                    </div>

                    {classInfo.mentorAttending && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
                        <div>
                          <Label htmlFor={`mentorName-${classInfo.id}`}>
                            Naam mentor *
                          </Label>
                          <Input
                            id={`mentorName-${classInfo.id}`}
                            value={classInfo.mentorName}
                            onChange={(e) =>
                              handleClassChange(
                                classInfo.id,
                                "mentorName",
                                e.target.value
                              )
                            }
                            placeholder="Volledige naam"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor={`mentorPhone-${classInfo.id}`}>
                            Telefoonnummer mentor *
                          </Label>
                          <Input
                            id={`mentorPhone-${classInfo.id}`}
                            type="tel"
                            value={classInfo.mentorPhone}
                            onChange={(e) =>
                              handleClassChange(
                                classInfo.id,
                                "mentorPhone",
                                e.target.value
                              )
                            }
                            placeholder="06-12345678"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor={`mentorEmail-${classInfo.id}`}>
                            E-mail mentor *
                          </Label>
                          <Input
                            id={`mentorEmail-${classInfo.id}`}
                            type="email"
                            value={classInfo.mentorEmail}
                            onChange={(e) =>
                              handleClassChange(
                                classInfo.id,
                                "mentorEmail",
                                e.target.value
                              )
                            }
                            placeholder="mentor@email.nl"
                            required
                          />
                        </div>
                      </div>
                    )}

                    {classInfo.year !== "1" && classInfo.year !== "anders" && (
                      <>
                        <div>
                          <Label
                            htmlFor={`previousParticipation-${classInfo.id}`}
                          >
                            Vorig jaar ook meegedaan aan de Culturele INTROWEEK?
                            *
                          </Label>
                          <select
                            id={`previousParticipation-${classInfo.id}`}
                            value={classInfo.previousParticipation}
                            onChange={(e) =>
                              handleClassChange(
                                classInfo.id,
                                "previousParticipation",
                                e.target.value
                              )
                            }
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            required
                          >
                            <option value="no">Nee</option>
                            <option value="yes">Ja</option>
                          </select>
                        </div>

                        {classInfo.previousParticipation === "yes" && (
                          <div>
                            <Label htmlFor={`previousVisits-${classInfo.id}`}>
                              Waar zijn de studenten naartoe geweest? (indien
                              bekend)
                            </Label>
                            <Textarea
                              id={`previousVisits-${classInfo.id}`}
                              value={classInfo.previousVisits}
                              onChange={(e) =>
                                handleClassChange(
                                  classInfo.id,
                                  "previousVisits",
                                  e.target.value
                                )
                              }
                              placeholder="Bijv. NEMO, Van Gogh Museum, etc."
                              rows={2}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Dit helpt ons om herhaling te voorkomen
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </Card>
              ))}
            </div>

            {/* Activity Preferences */}
            <div className="space-y-3 sm:space-y-4 pt-4 sm:pt-6 border-t">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                Programma Voorkeuren
              </h2>
              <p className="text-sm text-gray-600">
                Selecteer maximaal 2 dagen waarop u wilt deelnemen.
              </p>

              <div className="grid gap-3">
                {DAYS.map((day) => {
                  const dayData = selectedDays[day.value];
                  const isSelected = dayData?.selected;
                  const selectedCount = getSelectedDaysCount();
                  const isDisabled = !isSelected && selectedCount >= 2;

                  return (
                    <div key={day.value} className="space-y-3">
                      {/* Day Selection Button */}
                      <button
                        type="button"
                        onClick={() => toggleDay(day.value)}
                        disabled={isDisabled}
                        className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                          isSelected
                            ? "border-purple-500 bg-purple-50"
                            : isDisabled
                            ? "border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed"
                            : "border-gray-200 bg-white hover:border-purple-300 hover:bg-purple-50/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                isSelected
                                  ? "border-purple-500 bg-purple-500"
                                  : "border-gray-300"
                              }`}
                            >
                              {isSelected && (
                                <Check className="h-3 w-3 text-white" />
                              )}
                            </div>
                            <span
                              className={`font-medium ${
                                isSelected ? "text-purple-900" : "text-gray-700"
                              }`}
                            >
                              {day.label}
                            </span>
                          </div>
                          {isSelected && (
                            <span className="text-xs text-purple-600 font-medium">
                              Geselecteerd
                            </span>
                          )}
                        </div>
                      </button>

                      {/* Day Options (shown when selected) */}
                      {isSelected && (
                        <div className="ml-8 p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-4">
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <Label
                                htmlFor={`activityCount-${day.value}`}
                                className="text-sm"
                              >
                                Aantal activiteiten{" "}
                                <span className="text-red-500">*</span>
                              </Label>
                              <select
                                id={`activityCount-${day.value}`}
                                value={dayData.activityCount}
                                onChange={(e) =>
                                  updateDayOption(
                                    day.value,
                                    "activityCount",
                                    e.target.value
                                  )
                                }
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1"
                              >
                                <option value="1">1 activiteit</option>
                                <option value="2">2 activiteiten</option>
                              </select>
                            </div>

                            <div>
                              <Label
                                htmlFor={`dayPart-${day.value}`}
                                className="text-sm"
                              >
                                Dagdeel <span className="text-red-500">*</span>
                              </Label>
                              <select
                                id={`dayPart-${day.value}`}
                                value={dayData.dayPart}
                                onChange={(e) =>
                                  updateDayOption(
                                    day.value,
                                    "dayPart",
                                    e.target.value
                                  )
                                }
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1"
                              >
                                <option value="">Selecteer dagdeel</option>
                                <option value="morning">
                                  Ochtend (09:00 - 13:00)
                                </option>
                                <option value="afternoon">
                                  Middag (13:00 - 17:00)
                                </option>
                                <option value="both">
                                  Hele dag (09:00 - 17:00)
                                </option>
                              </select>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {getSelectedDaysCount() === 0 && (
                <p className="text-sm text-amber-600">
                  Selecteer minimaal 1 dag om door te gaan.
                </p>
              )}
              {getSelectedDaysCount() === 2 && (
                <p className="text-sm text-purple-600">
                  Maximum van 2 dagen bereikt.
                </p>
              )}
            </div>

            {/* Submit */}
            <div className="pt-4 sm:pt-6">
              <Button
                type="submit"
                size="lg"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm sm:text-base py-3 sm:py-4"
                disabled={!!emailError || isSubmitting || !isFormValid()}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                    Bezig met aanmelden...
                  </>
                ) : (
                  "Verder"
                )}
              </Button>
              <p className="text-xs sm:text-sm text-gray-500 text-center mt-3">
                Het programma voor uw aangemelde klas(sen) ontvangt u per email
                rond 1 juni 2026.
              </p>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default function DocentenEditPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
        </div>
      }
    >
      <DocentenEditContent />
    </Suspense>
  );
}
